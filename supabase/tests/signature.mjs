// Run from the workspace root. Uses an ephemeral database, never a remote connection.
// Accept a local PGlite module path so CI can run without changing the app dependency graph.
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const db = new PGlite();
const id = (i) => '00000000-0000-0000-0000-' + String(i).padStart(12, '0');
const sql = readFileSync('supabase/migrations/001_nexera_schema.sql', 'utf8');
const table = (name) =>
  sql
    .slice(sql.indexOf('CREATE TABLE ' + name + ' ('))
    .split('\n);')[0]
    .replace(/REFERENCES [a-z_]+\(id\) ON DELETE (SET NULL|CASCADE)/gi, '') + '\n);';
const read = (n) => readFileSync('supabase/migrations/' + n + '.sql', 'utf8');
await db.exec(`create role anon; create role authenticated;create role service_role bypassrls;create schema auth;
create function auth.uid() returns uuid language sql stable as $$select current_setting('request.subject')::uuid$$;
grant usage on schema auth to anon, authenticated;
create table gyms(id uuid primary key);
create table members(id uuid primary key, gym_id uuid, user_id uuid);
grant select on members to authenticated;
insert into gyms values('${id(1)}'),('${id(2)}');
insert into members values('${id(3)}','${id(1)}','${id(5)}'),('${id(4)}','${id(2)}','${id(6)}');
${table('workout_sessions')}
grant select,insert,update on workout_sessions to service_role;
${read('042_session_atomicity_and_write_lockdown')}
${read('044_signature_journal')}
${read('045_workout_receipts')}`);
const post = (request, load) =>
  db
    .query("select record_set_once($1,$2,$3,$4,'2026-12-09','free',$5,10,7,'note') as r", [
      request,
      id(3),
      id(1),
      id(9),
      load,
    ])
    .then((q) => q.rows[0].r);
await db.exec('set role authenticated');
await assert.rejects(() => post('operation-1', 50), /permission denied/);
await db.exec('reset role;set role service_role');
const a = await post('operation-1', 50);
assert.equal(a.sets_count, 1);
assert.equal((await post('operation-1', 50)).replayed, true);
await assert.rejects(() => post('operation-1', 100), /Request ID/);
const b = await post('operation-2', 70);
assert.equal(b.sets_count, 2);
assert.equal(b.total_volume_lbs, 1200);
const correct = (member) =>
  db
    .query('select correct_machine_set($1,$2,$3,$4,1,80,8) as r', [
      member,
      id(1),
      b.id,
      b.updated_at,
    ])
    .then((q) => q.rows[0].r);
assert.equal(await correct(id(4)), null);
const c = await correct(id(3));
assert.equal(c.sets_count, 2);
assert.equal(c.total_volume_lbs, 1340);
assert.equal(c.best_weight_lbs, 80);
assert.equal(c.best_reps, 8);
assert.equal(c.sets[0].notes, 'note');
await assert.rejects(() => correct(id(3)), /Stale session/);
assert.equal((await post('operation-1', 50)).sets[0].weight_lbs, 80);
console.log(
  'Receipt, correction, stale edit, ownership, permission, totals, metadata and replay passed.',
);
await db.exec('reset role');
await db.exec(`
alter table gyms add column name text, add column logo_url text;
alter table members add column is_active boolean default true, add column smartgym_score integer default 30;
create function auth.jwt() returns jsonb language sql stable as $$select '{"role":"authenticated"}'::jsonb$$;
create function is_gym_member(uuid) returns boolean language sql stable as $$select exists(select 1 from members where user_id=auth.uid() and gym_id=$1)$$;
${table('member_settings')}
${table('gym_settings')}
${table('notification_preferences')}
alter table notification_preferences add column timezone text;
${table('gym_feed_events').replace("'pr_weight',", "'workout_share','pr_weight',")}
${read('004_fix_priority_default')}
create table workout_share_log(member_id uuid,gym_id uuid,event_id uuid references gym_feed_events(id) on delete cascade,shared_at date,status text,unique(member_id,shared_at));
alter table gym_feed_events enable row level security;
create policy test_read on gym_feed_events for select to authenticated using(true);
grant select on gym_feed_events to authenticated;
${read('046_signature_community')}
${read('047_training_digest').split('-- Uses the same')[0]}
insert into member_settings(member_id) values('${id(3)}');
insert into notification_preferences(member_id,training_digest,timezone,digest_hour) values ('${id(3)}','daily','UTC',extract(hour from now() at time zone 'UTC'));
set request.subject='${id(5)}';
set role authenticated;
`);
const q = async (sql) => (await db.query(sql)).rows;
const board = "select * from get_leaderboard('" + id(1) + "')";
assert.equal((await q(board)).length, 0);
await assert.rejects(() => q("select * from get_leaderboard('" + id(2) + "')"));
assert.ok((await q("select club_home('" + id(1) + "') home"))[0].home);
assert.equal((await q("select club_home('" + id(2) + "') home"))[0].home, null);
await assert.rejects(() => q('select * from claim_training_digests()'));
const publish = "select publish_summary('" + id(3) + "','" + id(1) + "','Test')";
await q(publish);
await assert.rejects(() => q(publish));
assert.equal((await q('select id from gym_feed_events')).length, 1);
await db.exec("set request.subject='" + id(6) + "';delete from gym_feed_events;");
assert.equal((await q('select id from gym_feed_events')).length, 1);
await assert.rejects(() => q(publish));
await db.exec("set request.subject='" + id(5) + "';delete from gym_feed_events;reset role;");
assert.equal((await q('select id from gym_feed_events')).length, 0);
const pr =
  "insert into gym_feed_events(gym_id,member_id,display_text,event_type) values('" +
  id(1) +
  "','" +
  id(3) +
  "','PR','pr_weight')";
await db.exec(pr);
assert.equal((await q('select id from gym_feed_events')).length, 0);
await db.exec('update member_settings set share_prs_to_feed=true, show_on_leaderboard=true;' + pr);
assert.equal((await q('select id from gym_feed_events')).length, 1);
assert.equal((await q(board)).length, 1);
await db.exec('set role service_role');
assert.equal((await q('select * from claim_training_digests()')).length, 1);
assert.equal((await q('select * from claim_training_digests()')).length, 0);
await db.exec('reset role');
console.log(
  'Private defaults, tenant checks, community, post rollback, withdrawal and digest deduplication passed.',
);

const schema = (file, table) =>
  read(file)
    .split('CREATE TABLE ')
    .find((s) => s.startsWith(table + ' (') || s.startsWith('IF NOT EXISTS ' + table + ' ('))
    .split('\n);')[0]
    .replace(/REFERENCES [a-z_]+\(id\) ON DELETE (SET NULL|CASCADE)/gi, '') + '\n);';
await db.exec(`
create table users(id uuid primary key);insert into users values('${id(6)}');create table machines(id uuid primary key,gym_id uuid,is_active boolean);
create function is_gym_owner(uuid) returns boolean language sql stable as $$select false$$;
create function is_gym_trainer(uuid) returns boolean language sql stable as $$select auth.uid()='${id(6)}' and $1='${id(1)}'$$;
${['programs', 'program_days', 'program_exercises'].map((n) => 'create table ' + schema('017_trainer_program_tables', n)).join('\n')}
${['coach_notes', 'coach_note_drafts', 'coach_note_actions'].map((n) => 'create table ' + schema('021_schema_alignment', n)).join('\n')}
${read('048_signature_staff')}
insert into coach_note_drafts (gym_id,trainer_profile_id,member_profile_id,draft_title,draft_body) values('${id(1)}','${id(6)}','${id(5)}','Title','Body');
`);
const draft = (await q('select id,updated_at::text as ver from coach_note_drafts'))[0];
const deliver = () =>
  db.query("select send_reviewed_note($1,$2,'Title','Updated')", [draft.id, draft.ver]);
const save = (machine_id = null, template = null, version = null) =>
  db.query('select save_canvas($1,$2,$3,$4) id', [
    id(1),
    JSON.stringify({
      name: 'Push',
      weeks: 4,
      days: [
        {
          name: 'Monday',
          exercises: [{ machine_id, exercise_name: 'Press', default_sets: 3, default_reps: 8 }],
        },
      ],
    }),
    template,
    version,
  ]);
await db.exec('set role authenticated');
await assert.rejects(() => save());
await assert.rejects(deliver);
await db.exec("set request.subject='" + id(6) + "'");
await assert.rejects(() => save(id(8)));
const template = (await save()).rows[0].id;
await assert.rejects(deliver);
await db.query("select review_note($1,$2,'approved','Title','Updated')", [draft.id, draft.ver]);
await db.exec('reset role');
draft.ver = (await q('select updated_at::text as ver from coach_note_drafts'))[0].ver;
await db.exec('set role authenticated');
await deliver();
await assert.rejects(deliver);
await db.exec('reset role');
assert.equal((await q('select * from coach_notes')).length, 1);
assert.equal((await q('select * from coach_note_actions')).length, 3);
const templates = await q('select updated_at::text as ver from programs');
assert.equal(templates.length, 1);
await db.exec('set role authenticated');
await db.query('select edit_template($1,$2,$3)', [
  template,
  templates[0].ver,
  '{"name":"Revised"}',
]);
await assert.rejects(() => save(null, template, templates[0].ver));
await db.exec('reset role');
console.log(
  'Staff authorization, invalid machine rollback, inline edit, stale replacement and atomic reviewed note passed.',
);
await db.close();
