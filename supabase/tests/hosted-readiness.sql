-- Run read-only from an operator session after 049. Returns labels and booleans only.
-- Missing cron.job or vault.decrypted_secrets means the corresponding extension
-- or operator access must be checked. No member records or HTTP jobs are touched.
with
  required(table_name) as (values
    ('training_journals'), ('workout_set_receipts'), ('staff_followups'),
    ('member_settings'), ('notification_preferences'), ('training_digest_receipts')
  ),
  expected_jobs(job_name) as (values
    ('nexera-agent-daily'), ('nexera-agent-weekly'), ('nexera-training-digest'),
    ('nexera-compute-weekly-dna'), ('nexera-checkin-generate'),
    ('nexera-checkin-deadline'), ('nexera-receipt-poll')
  ),
  checks(label,passed) as (
    select 'RLS on ' || r.table_name, coalesce(c.relrowsecurity, false)
      from required r left join pg_class c on c.oid = to_regclass('public.' || r.table_name)
    union all
    select 'Job ' || j.job_name,
           (select count(*) = 1 and bool_and(active and command like '%nexera_private.dispatch_job(%')
            from cron.job where jobname = j.job_name)
      from expected_jobs j
    union all
    select 'Scheduler private to the database operator',
      not exists(select from (values ('anon'),('authenticated'),('service_role')) roles(role_name)
        where has_schema_privilege(role_name, 'nexera_private', 'usage'))
    union all
    select 'Digest restricted to service role',
      has_function_privilege('service_role','public.claim_training_digests()','execute')
      and not has_function_privilege('anon','public.claim_training_digests()','execute')
      and not has_function_privilege('authenticated','public.claim_training_digests()','execute')
    union all
    select 'pg_net and pg_cron installed',
      (select count(*)=2 from pg_extension where extname in ('pg_net','pg_cron'))
    union all
    select 'Vault HTTPS origin',
      exists(select from vault.decrypted_secrets where name='nexera_base_url'
        and decrypted_secret ~ '^https://[a-zA-Z0-9.-]+(:[0-9]+)?/?$')
    union all
    select 'Vault internal key configured',
      exists(select from vault.decrypted_secrets where name='nexera_internal_webhook_key'
        and length(decrypted_secret)>=32)
  )
select label,coalesce(passed,false) as passed from checks order by passed, label;
