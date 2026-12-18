-- Staff template access. Membership and role are resolved on the server.
create policy signature_program_read on public.programs for select to authenticated using
  (is_gym_owner(gym_id) or is_gym_trainer(gym_id));
create policy signature_days_read on public.program_days for select to authenticated using
  (exists(select 1 from programs p where p.id=program_id and (is_gym_owner(p.gym_id) or is_gym_trainer(p.gym_id))));
create policy signature_exercise_read on public.program_exercises for select to authenticated using
  (exists(select 1 from program_days d join programs p on p.id=d.program_id where d.id=program_day_id and (is_gym_owner(p.gym_id) or is_gym_trainer(p.gym_id))));

-- Create or edit a template in one transaction. Prior assignments hold their original snapshot.
create function public.save_canvas(p_gym uuid,p_doc jsonb,p_id uuid default null,p_version timestamptz default null)
returns uuid language plpgsql security definer set search_path=public as $$
declare
  day jsonb; ex jsonb; template uuid; station uuid; slot uuid; n int:=0; i int;
  weeks int:=(p_doc->>'weeks')::int; days int:=jsonb_array_length(p_doc->'days');
begin
  if not (is_gym_owner(p_gym) or is_gym_trainer(p_gym)) then raise exception 'Staff only' using errcode='42501'; end if;
  if coalesce(days,0) not between 1 and 7 or coalesce(weeks,0) not between 1 and 52
    or coalesce(length(trim(p_doc->>'name')),0) not between 1 and 150 then raise exception 'Invalid program'; end if;
  if p_id is null then
    insert into programs(gym_id,name,description,goal,duration_weeks,sessions_per_week,created_by)
      values(p_gym,trim(p_doc->>'name'),p_doc->>'description',p_doc->>'goal',weeks,days,auth.uid()) returning id into template;
  else
    update programs set name=trim(p_doc->>'name'),description=p_doc->>'description',goal=p_doc->>'goal',
      duration_weeks=weeks,sessions_per_week=days,updated_at=clock_timestamp()
      where id=p_id and gym_id=p_gym and (created_by=auth.uid() or is_gym_owner(p_gym)) and updated_at=p_version
      returning id into template;
    if template is null then raise exception 'Template unavailable or changed. Refresh before editing.'; end if;
    delete from program_days where program_id=template;
  end if;
  for day in select value from jsonb_array_elements(p_doc->'days') loop
    n:=n+1; i:=0;
    if coalesce(length(trim(day->>'name')),0) not between 1 and 150 or coalesce(jsonb_array_length(day->'exercises'),0) not between 1 and 50 then raise exception 'Check day %',n; end if;
    insert into program_days(program_id,day_number,name) values(template,n,trim(day->>'name')) returning id into slot;
    for ex in select value from jsonb_array_elements(day->'exercises') loop
      station:=(ex->>'machine_id')::uuid;
      if station is not null and not exists(select 1 from machines where id=station and gym_id=p_gym and is_active) then raise exception 'Machine unavailable'; end if;
      if coalesce(length(trim(ex->>'exercise_name')),0) not between 1 and 100
        or coalesce((ex->>'default_sets')::int,0) not between 1 and 30 or coalesce((ex->>'default_reps')::int,0) not between 1 and 100 then raise exception 'Check exercise on day %',n; end if;
      insert into program_exercises(program_day_id,exercise_name,machine_id,default_sets,default_reps,order_index)
        values(slot,trim(ex->>'exercise_name'),station,(ex->>'default_sets')::int,(ex->>'default_reps')::int,i);
      i:=i+1;
    end loop;
  end loop;
  return template;
end $$;
revoke execute on function public.save_canvas(uuid,jsonb,uuid,timestamptz) from public,anon;
grant execute on function public.save_canvas(uuid,jsonb,uuid,timestamptz) to authenticated;

-- Only one reviewer can transition a pending draft. The note and audit trail commit together.
create function public.send_reviewed_note(p_draft uuid,p_version timestamptz,p_title text,p_body text)
returns uuid language plpgsql security definer set search_path=public as $$
declare d coach_note_drafts%rowtype; note uuid;
begin
  select * into d from coach_note_drafts where id=p_draft and trainer_profile_id=auth.uid()
    and status='approved' and updated_at=p_version for update;
  if not found or not(is_gym_owner(d.gym_id) or is_gym_trainer(d.gym_id)) or not exists
    (select 1 from members where user_id=d.member_profile_id and gym_id=d.gym_id and is_active) then
    raise exception 'Draft unavailable or already reviewed';
  end if;
  if d.draft_body is distinct from p_body or d.draft_title is distinct from p_title then raise exception 'Review edits before sending'; end if;
  if exists(select 1 from workout_sessions w join members m on w.member_id=m.id
    where m.user_id=d.member_profile_id and m.gym_id=d.gym_id and w.completed_at>d.updated_at)
    then raise exception 'New activity since approval. Reopen and check the note.'; end if;
  if nullif(trim(p_title),'') is null or nullif(trim(p_body),'') is null then raise exception 'Title and note required'; end if;
  insert into coach_notes(gym_id,trainer_profile_id,member_profile_id,source,status,title,body,meta,sent_at)
    values(d.gym_id,auth.uid(),d.member_profile_id,case when d.workout_id is not null then 'workout' when d.period_start is not null then 'weekly' else 'manual' end,'sent',p_title,p_body,d.signals,now()) returning id into note;
  update coach_note_drafts set status='sent',draft_title=p_title,draft_body=p_body where id=p_draft;
  insert into coach_note_actions(gym_id,draft_id,note_id,actor_profile_id,action)
    values(d.gym_id,d.id,note,auth.uid(),'sent');
  return note;
end $$;
revoke execute on function public.send_reviewed_note(uuid,timestamptz,text,text) from public,anon;
grant execute on function public.send_reviewed_note(uuid,timestamptz,text,text) to authenticated;

-- Quick edits on the detail page share the same ownership and revision guard.
create function public.edit_template(p_id uuid,p_version timestamptz,p_change jsonb)
returns uuid language plpgsql security definer set search_path=public as $$
declare p programs%rowtype; slot uuid; station uuid; n int;
begin
 select * into p from programs where id=p_id and updated_at=p_version and
   (is_gym_owner(gym_id) or (is_gym_trainer(gym_id) and created_by=auth.uid())) for update;
 if not found then raise exception 'Program unavailable or changed. Refresh before editing.'; end if;
 if p_change ? 'name' and coalesce(length(trim(p_change->>'name')),0) between 1 and 150 then
   update programs set name=trim(p_change->>'name') where id=p_id;
 elsif p_change ? 'description' then
   update programs set description=p_change->>'description' where id=p_id;
 elsif p_change ? 'day' and coalesce(length(trim(p_change->>'day')),0) between 1 and 150 then
   select coalesce(max(day_number),0)+1 into n from program_days where program_id=p_id;
   if n>7 then raise exception 'Maximum seven days'; end if;
   insert into program_days(program_id,day_number,name) values(p_id,n,trim(p_change->>'day')) returning id into slot;
   update programs set sessions_per_week=n where id=p_id;
 elsif p_change ? 'slot' and coalesce(length(trim(p_change->>'exercise')),0) between 1 and 100 then
   slot:=(p_change->>'slot')::uuid;
   station:=(p_change->>'machine')::uuid;
   if not exists(select 1 from program_days where id=slot and program_id=p_id) or
     (station is not null and not exists(select 1 from machines where id=station and is_active and gym_id=p.gym_id)) or
     coalesce((p_change->>'sets')::int,0) not between 1 and 30 or coalesce((p_change->>'reps')::int,0) not between 1 and 100 then raise exception 'Check exercise'; end if;
   select coalesce(max(order_index),-1)+1 into n from program_exercises where program_day_id=slot;
   if n>=50 then raise exception 'Maximum 50 exercises per day'; end if;
   insert into program_exercises(program_day_id,exercise_name,machine_id,default_sets,default_reps,order_index)
     values(slot,trim(p_change->>'exercise'),station,(p_change->>'sets')::int,(p_change->>'reps')::int,n);
 else raise exception 'Invalid edit'; end if;
 update programs set updated_at=clock_timestamp() where id=p_id;
 return slot;
end $$;
revoke execute on function public.edit_template(uuid,timestamptz,jsonb) from public,anon;
grant execute on function public.edit_template(uuid,timestamptz,jsonb) to authenticated;

create function public.review_note(p_draft uuid,p_version timestamptz,p_next text,p_title text,p_body text)
returns void language plpgsql security definer set search_path=public as $$
declare d coach_note_drafts%rowtype;
begin
 select * into d from coach_note_drafts where id=p_draft and trainer_profile_id=auth.uid()
   and status in ('pending','approved','discarded') and updated_at=p_version for update;
 if not found or not(is_gym_owner(d.gym_id) or is_gym_trainer(d.gym_id)) or
   not ((d.status='pending' and p_next in ('approved','discarded')) or
        (d.status in ('discarded','approved') and p_next='pending')) then raise exception 'Refresh before reviewing'; end if;
 if nullif(trim(p_title),'') is null or nullif(trim(p_body),'') is null then raise exception 'Title and note required'; end if;
 update coach_note_drafts set status=p_next,draft_title=trim(p_title),draft_body=trim(p_body),updated_at=clock_timestamp()
   where id=p_draft;
 if d.draft_title<>trim(p_title) or d.draft_body<>trim(p_body) or p_next='pending' then
   insert into coach_note_actions(gym_id,draft_id,actor_profile_id,action)
     values(d.gym_id,d.id,auth.uid(),'edited');
 end if;
 if p_next<>'pending' then
   insert into coach_note_actions(gym_id,draft_id,actor_profile_id,action)
     values(d.gym_id,d.id,auth.uid(),p_next);
 end if;
end $$;
revoke execute on function public.review_note(uuid,timestamptz,text,text,text) from public,anon;
grant execute on function public.review_note(uuid,timestamptz,text,text,text) to authenticated;

-- One internal follow-up per gym membership. A reminder never sends a member message.
create table public.staff_followups(
 member_id uuid primary key references public.members(id) on delete cascade,
 gym_id uuid not null references public.gyms(id) on delete cascade,
 assigned_to uuid not null references public.users(id) on delete cascade,
 due date not null,
 resolved boolean not null default false,
 updated_at timestamptz not null default now()
);
alter table public.staff_followups enable row level security;
revoke all on public.staff_followups from public,anon,authenticated;
grant select,insert,update on public.staff_followups to service_role;
