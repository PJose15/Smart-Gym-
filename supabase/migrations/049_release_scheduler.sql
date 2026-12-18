-- Keep internal HTTP jobs on the same origin and credential as the web API.
-- Run as the scheduler owner. No member or client role may resolve the key.
create schema if not exists nexera_private;
revoke all on schema nexera_private from public, anon, authenticated, service_role;

create function nexera_private.dispatch_job(endpoint text, payload jsonb default '{}'::jsonb)
returns bigint language plpgsql security invoker set search_path = pg_catalog as $$
declare
  origin text;
  secret text;
  request_id bigint;
begin
  if endpoint is null or endpoint not in (
    '/api/cron/agent-daily','/api/cron/agent-weekly','/api/cron/receipt-poll',
    '/api/cron/dna-recompute','/api/agents/checkin-generate',
    '/api/cron/checkin-deadline','/api/cron/training-digest'
  ) then raise exception 'Unknown scheduled endpoint'; end if;

  -- Prefer the Vault pair. Never combine an incomplete pair with another environment.
  if to_regclass('vault.decrypted_secrets') is not null then
    select max(decrypted_secret) filter (where name='nexera_base_url'),
           max(decrypted_secret) filter (where name='nexera_internal_webhook_key')
      into origin,secret from vault.decrypted_secrets
      where name in ('nexera_base_url','nexera_internal_webhook_key');
  end if;
  if origin is null and secret is null then
    origin := current_setting('app.settings.base_url',true);
    secret := current_setting('app.settings.internal_webhook_key',true);
  end if;
  if nullif(origin,'') is null and nullif(secret,'') is null then return null; end if;
  if origin is null or origin !~ '^https://[a-zA-Z0-9.-]+(:[0-9]+)?/?$' or nullif(secret,'') is null then
    raise exception 'Incomplete scheduled service configuration';
  end if;

  select net.http_post(
    url := rtrim(origin,'/') || endpoint,
    headers := jsonb_build_object('x-smartgym-internal-key',secret,'Content-Type','application/json'),
    body := payload,
    timeout_milliseconds := 30000
  ) into request_id;
  return request_id;
end $$;
revoke all on function nexera_private.dispatch_job(text,jsonb) from public, anon, authenticated, service_role;

-- Replace only the original HTTP jobs. Keep unrelated schedules and all SQL cleanup jobs.
-- 006's precompute endpoint was never shipped. Readiness is computed on demand and
-- invalidated on session completion. Preserve externally configured legacy Edge jobs.
do $$
declare job record;
begin
  for job in select jobid,jobname,command from cron.job where
    (jobname='nexera-nightly-readiness-recompute' and command like '%/api/cron/readiness-recompute%')
    or (nullif(current_setting('app.supabase_url',true),'') is null and (
      (jobname='smartgym-daily-jobs' and command like '%/functions/v1/scheduled-daily%')
      or (jobname='smartgym-weekly-jobs' and command like '%/functions/v1/scheduled-weekly%')
    ))
  loop
    perform cron.unschedule(job.jobid);
  end loop;
end $$;

-- pg_cron replaces the command for an existing named schedule.
select cron.schedule('nexera-agent-daily','0 6 * * *',
  $job$select nexera_private.dispatch_job('/api/cron/agent-daily')$job$);
select cron.schedule('nexera-agent-weekly','0 5 * * 0',
  $job$select nexera_private.dispatch_job('/api/cron/agent-weekly')$job$);
select cron.schedule('nexera-receipt-poll','*/15 * * * *',
  $job$select nexera_private.dispatch_job('/api/cron/receipt-poll')$job$);
select cron.schedule('nexera-compute-weekly-dna','30 4 * * 0',
  $job$select nexera_private.dispatch_job('/api/cron/dna-recompute')$job$);
select cron.schedule('nexera-checkin-generate','0 14 * * 0',
  $job$select nexera_private.dispatch_job('/api/agents/checkin-generate',jsonb_build_object('gym_id',g.id))
       from public.gyms g where g.is_active$job$);
select cron.schedule('nexera-checkin-deadline','0 22 * * *',
  $job$select nexera_private.dispatch_job('/api/cron/checkin-deadline')$job$);
select cron.schedule('nexera-training-digest','*/5 * * * *',
  $job$select nexera_private.dispatch_job('/api/cron/training-digest')$job$);
