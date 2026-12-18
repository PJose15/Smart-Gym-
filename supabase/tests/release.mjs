// Run every migration on a fresh in-memory database. The hosted auth, storage and
// scheduler interfaces are stubs. No connections, emails or outbound jobs are made.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
const db = new PGlite();
await db.exec(`create role anon; create role authenticated;create role service_role bypassrls;
create schema auth;create schema cron;create schema storage;create schema extensions;
create publication supabase_realtime;
create table auth.users(id uuid primary key,email text,phone text,raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$select current_setting('request.subject',true)::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('role',current_user)$$;
create function auth.role() returns text language sql stable as $$select current_user::text$$;
grant usage on schema auth to anon, authenticated,service_role;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
create table storage.objects(id uuid primary key,bucket_id text,name text);
create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;
create table cron.job(jobid serial primary key,jobname text unique,schedule text, command text);
create function cron.schedule(text,text,text) returns integer language sql as $$insert into cron.job(jobname,schedule,command) values($1,$2,$3) on conflict(jobname) do update set schedule=excluded.schedule,command=excluded.command returning jobid$$;
create function cron.unschedule(text) returns void language sql as $$delete from cron.job where jobname=$1$$;
create function cron.unschedule(int) returns void language sql as $$delete from cron.job where jobid=$1$$;`);
for (const file of readdirSync('supabase/migrations').sort()) {
  const sql = readFileSync('supabase/migrations/' + file, 'utf8');
  try {
    await db.exec(sql);
  } catch (err) {
    console.log(
      file,
      err.message,
      err.position,
      err.hint,
      sql.slice(Math.max(0, Number(err.position) - 70), Number(err.position) + 80),
    );
    process.exit(1);
  }
}
console.log(
  'All migrations accepted. Scheduled jobs registered in the in-memory cron stub:',
  (await db.query('select count(*) from cron.job')).rows,
);
await import('./scheduler.mjs').then(({ verifyScheduler }) => verifyScheduler(db));
const id = (i) => '00000000-0000-4000-8000-' + String(i).padStart(12, '0');
const subject = async (i) =>
  db.exec("reset role;set request.subject='" + id(i) + "';set role authenticated;");
const q = async (sql) => (await db.query(sql)).rows;
const check = async (sql) => {
  const a = await q(sql);
  if (!a.length) throw Error('Missing rows: ' + sql);
};
try {
  await db.exec(`
insert into auth.users(id) values ('${id(1)}'),('${id(2)}'),('${id(3)}');
insert into users(id,display_name) values('${id(1)}','One'),('${id(2)}','Two'),('${id(3)}','Three') on conflict do nothing;
insert into gyms(id,name,slug) values ('${id(4)}','Gym','studio');
insert into gym_memberships(user_id,gym_id,role) values('${id(1)}','${id(4)}','member'),('${id(2)}','${id(4)}','trainer');
insert into members(id,gym_id,user_id,display_name) values('${id(5)}','${id(4)}','${id(1)}','One');
insert into machines(id,gym_id,qr_slug,name) values('${id(6)}','${id(4)}','NE-04','Row');
set role service_role;
select record_set_once('test-one','${id(5)}','${id(4)}','${id(6)}',now()::date,'free',50,10,null,null);
`);
  await subject(1);
  await db.exec(`
select upsert_own_profile('Kai', null);
insert into user_training_profiles(gym_id,profile_id,goal,experience)
  values('${id(4)}','${id(1)}','strength','beginner')
  on conflict(gym_id,profile_id) do update set experience=excluded.experience;
select set_own_onboarding_status('${id(4)}','active');
insert into device_tokens(profile_id,expo_push_token,platform)
  values('${id(1)}','ExpoToken[synthetic]','ios')
  on conflict(profile_id,expo_push_token) do update set active=true;
`);
  await check("select id from members where onboarding_status='active'");
  await check("select id from user_training_profiles where goal='strength'");
  await check('select id from device_tokens where active');
  await check('select * from workout_sessions');
  await check('select * from machines');
  await check("select club_home('" + id(4) + "')");
  await db.exec(
    "insert into training_journals(member_id,gym_id,revision,document) values('" +
      id(5) +
      "','" +
      id(4) +
      "',1,'{}'); insert into member_settings(member_id,show_on_leaderboard) values('" +
      id(5) +
      "',true) on conflict(member_id) do update set show_on_leaderboard=true;",
  );
  await check("select publish_summary('" + id(5) + "','" + id(4) + "','Test summary')");
  await check("select * from gym_feed_events where event_type='workout_share'");
  await check("delete from gym_feed_events where event_type='workout_share' returning id");
  await subject(3);
  for (const table of ['device_tokens', 'user_training_profiles']) {
    if ((await q('select * from ' + table)).length) throw Error('cross-account access to ' + table);
  }
  if ((await q('select * from training_journals')).length) throw Error('wrong tenant');
  await subject(2);
  await db.query('select save_canvas($1,$2)', [
    id(4),
    JSON.stringify({
      name: 'Test',
      weeks: 4,
      days: [
        {
          name: 'Test day',
          exercises: [
            { machine_id: id(6), exercise_name: 'Row', default_sets: 3, default_reps: 8 },
          ],
        },
      ],
    }),
  ]);
  await check('select * from programs');
  await check('select * from program_days');
  await check('select * from program_exercises');
  await db.exec(
    "insert into coach_note_drafts(gym_id,trainer_profile_id,member_profile_id,draft_title,draft_body) values('" +
      id(4) +
      "','" +
      id(2) +
      "','" +
      id(1) +
      "','Test','draft')",
  );
  await q("select review_note(id,updated_at,'approved','Test','new') from coach_note_drafts");
  await q("select send_reviewed_note(id,updated_at,'Test','new') from coach_note_drafts");
  await subject(1);
  await check("select * from coach_notes where body='new' and status='sent'");
  console.log(
    'Passed full-schema smoke for physical sets, private journal, post removal, role isolation, canvas, approval, delivery.',
  );
} catch (e) {
  console.log(e.message, e.hint, e.where, e.detail);
  process.exitCode = 1;
}
await db.close();
