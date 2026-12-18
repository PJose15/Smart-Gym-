import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

export async function verifyScheduler(db) {
  const rows = async (sql) => (await db.query(sql)).rows;
  const jobs = await rows("select command from cron.job where command like '%dispatch_job%'");
  assert.equal(jobs.length, 7);
  assert.deepEqual(await rows("select jobname from cron.job where command like '%http_post%'"), []);
  await db.exec(`begin;
    create schema net;
    create table net.requests(url text, headers jsonb, body jsonb);
    create function net.http_post(url text, headers jsonb, body jsonb, timeout_milliseconds int)
      returns bigint language sql as $$insert into net.requests values ($1,$2,$3) returning 1::bigint$$;
    insert into gyms(id,name,slug) values('00000000-0000-4000-8000-000000000099','Gym','scheduled');
    insert into gyms(id,name,slug,is_active) values('00000000-0000-4000-8000-000000000098','Closed','closed',false);
  `);
  for (const { command } of jobs) await db.exec(command);
  assert.equal((await rows('select * from net.requests')).length, 0);
  await db.exec(`create schema vault;
    create table vault.decrypted_secrets(name text, decrypted_secret text);
    insert into vault.decrypted_secrets values
      ('nexera_base_url','https://staging.example/'),('nexera_internal_webhook_key','test-only');
    set local app.settings.internal_webhook_key='wrong';
    set local app.settings.base_url='https://other.example';
  `);
  for (const { command } of jobs) await db.exec(command);
  await db.exec('alter table cron.job add column active boolean default true');
  const readiness = readFileSync('supabase/tests/hosted-readiness.sql', 'utf8');
  // Only hosted extensions and our deliberately short synthetic key should fail.
  const failures = (await rows(readiness)).filter((row) => !row.passed).map((row) => row.label);
  assert.deepEqual(failures.sort(), [
    'Vault internal key configured',
    'pg_net and pg_cron installed',
  ]);
  const requests = await rows('select * from net.requests');
  assert.equal(new Set(requests.map(({ url }) => url)).size, 7);
  assert.equal(requests.length, 7);
  for (const { url, headers, body } of requests) {
    assert.equal(new URL(url).origin, 'https://staging.example');
    assert.ok(existsSync('apps/web-admin/src/app' + new URL(url).pathname + '/route.ts'), url);
    assert.equal(headers['x-smartgym-internal-key'], 'test-only');
    assert.equal(headers.Authorization, undefined);
    if (url.endsWith('checkin-generate'))
      assert.equal(body.gym_id, '00000000-0000-4000-8000-000000000099');
  }
  for (const role of ['authenticated', 'anon', 'service_role']) {
    const result = await rows(
      "select has_schema_privilege('" + role + "', 'nexera_private', 'usage') as allowed",
    );
    assert.equal(result[0].allowed, false);
  }
  await db.exec("delete from vault.decrypted_secrets where name='nexera_internal_webhook_key'");
  await assert.rejects(db.exec(jobs[0].command), /Incomplete scheduled service/);
  await db.exec('rollback');
  console.log(
    'Verified seven scheduler requests, active-gym scope, permissions and incomplete Vault configuration.',
  );
}
