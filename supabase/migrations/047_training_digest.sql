-- Member opt-in. Reuse the inbox, push delivery and device quiet hours.
alter table public.notification_preferences
  add column training_digest text not null default 'off' check(training_digest in ('off','daily','weekly')),
  add column digest_hour integer not null default 8 check(digest_hour between 0 and 23);
create table public.training_digest_receipts (
  member_id uuid references public.members(id) on delete cascade,
  local_day date not null, primary key(member_id,local_day)
);
alter table public.training_digest_receipts enable row level security;
revoke all on public.training_digest_receipts from public,anon,authenticated;

create function public.claim_training_digests()
returns table(recipient uuid,club uuid,cadence text,planned integer,days integer,locale text)
language sql security definer set search_path=public as $$
with eligible as (
  select p.member_id,m.gym_id,p.training_digest,
    (now() at time zone coalesce(z.name,'UTC')) as clock_time,
    p.digest_hour,p.quiet_hours_enabled,p.quiet_hours_start,p.quiet_hours_end
  from notification_preferences p join members m on p.member_id=m.id and m.is_active
  left join pg_timezone_names z on z.name=p.timezone
  where p.training_digest<>'off' and m.user_id is not null
), due as (
  select e.*,j.document from eligible e
  left join training_journals j on j.member_id=e.member_id and j.gym_id=e.gym_id
  where extract(hour from clock_time)=digest_hour
    and (training_digest='daily' or extract(isodow from clock_time)=1)
    and not (quiet_hours_enabled and case when quiet_hours_start<quiet_hours_end
      then clock_time::time>=quiet_hours_start and clock_time::time<quiet_hours_end
      when quiet_hours_start>quiet_hours_end then clock_time::time>=quiet_hours_start or clock_time::time<quiet_hours_end
      else false end)
    and not exists (select 1 from training_digest_receipts r where r.member_id=e.member_id and r.local_day=clock_time::date)
  order by member_id limit 100
), claimed as (
  insert into training_digest_receipts(member_id,local_day)
  select member_id,clock_time::date from due on conflict do nothing returning member_id
)
select d.member_id,d.gym_id,d.training_digest,
  (select count(*)::int from jsonb_array_elements(case when jsonb_typeof(document->'visits')='array' then document->'visits' else '[]'::jsonb end) v
   where v->>'date'=to_char(clock_time,'YYYY-MM-DD') and v->>'match' is null),
  (select count(distinct w.session_date)::int from workout_sessions w where w.member_id=d.member_id and w.gym_id=d.gym_id
    and w.completed_at is not null and w.session_date>=clock_time::date-7 and w.session_date<clock_time::date),
  case when document->>'locale'='es' then 'es' else 'en' end
from due d join claimed c on d.member_id=c.member_id
$$;
revoke all on function public.claim_training_digests() from public,anon,authenticated;
grant execute on function public.claim_training_digests() to service_role;

-- Uses the same pg_cron, pg_net and protected settings as migration 040.
select cron.schedule('nexera-training-digest','*/5 * * * *',$cron$
  select net.http_post(
    url:=current_setting('app.settings.base_url',true)||'/api/cron/training-digest',
    headers:=jsonb_build_object('x-smartgym-internal-key',current_setting('app.settings.internal_webhook_key',true),
      'Content-Type','application/json'),body:='{}'::jsonb
  ) where nullif(current_setting('app.settings.base_url',true),'') is not null
    and nullif(current_setting('app.settings.internal_webhook_key',true),'') is not null
$cron$);
