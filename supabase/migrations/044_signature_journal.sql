-- Member-only personal planning. No triggers into workout_sessions, rankings or points.
create table public.training_journals (
  member_id uuid primary key references public.members(id) on delete cascade,
  gym_id uuid not null references public.gyms(id) on delete cascade,
  revision integer not null check (revision > 0),
  document jsonb not null check (jsonb_typeof(document) = 'object' and octet_length(document::text) <= 2097152)
);

alter table public.training_journals enable row level security;
revoke all on public.training_journals from anon, authenticated, public;
grant select, insert on public.training_journals to authenticated;
grant update (document, revision) on public.training_journals to authenticated;

create policy journal_owner on public.training_journals for all to authenticated
using (exists (select 1 from public.members m where m.id = training_journals.member_id
  and m.gym_id = training_journals.gym_id and m.user_id = (select auth.uid())))
with check (exists (select 1 from public.members m where m.id = training_journals.member_id
  and m.gym_id = training_journals.gym_id and m.user_id = (select auth.uid())));
