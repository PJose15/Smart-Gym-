-- One receipt per member action, independent of transport or reconnect count.
create table public.workout_set_receipts (
  member_id uuid not null references public.members on delete cascade,
  request_id text not null check (length(request_id) between 8 and 120),
  session_id uuid not null references public.workout_sessions on delete cascade,
  set_number integer not null,
  payload jsonb not null,
  primary key(member_id,request_id)
);
alter table public.workout_set_receipts enable row level security;
revoke all on public.workout_set_receipts from public, anon, authenticated;
grant select, insert on public.workout_set_receipts to service_role;

create function public.record_set_once(
 p_request_id text, p_member_id uuid, p_gym_id uuid, p_machine_id uuid, p_session_date date,
 p_workout_mode text, p_weight_lbs numeric, p_reps integer, p_rpe numeric, p_notes text
) returns jsonb language plpgsql set search_path = public as $$
declare
  receipt workout_set_receipts;
  saved workout_sessions;
  payload_data jsonb := jsonb_build_array(p_gym_id,p_machine_id,p_session_date,p_workout_mode,p_weight_lbs,p_reps,p_rpe,p_notes);
begin
  perform pg_advisory_xact_lock(hashtextextended(p_member_id::text || p_request_id, 0));
  select * into receipt from workout_set_receipts where member_id=p_member_id and request_id=p_request_id;
  if found then
    if receipt.payload <> payload_data then raise exception 'Request ID in use' using errcode='P0001'; end if;
    select * into strict saved from workout_sessions where id=receipt.session_id and member_id=p_member_id and gym_id=p_gym_id;
    return to_jsonb(saved)||jsonb_build_object('replayed',true,'receipt_number',receipt.set_number);
  end if;
  select * into saved from append_session_set(p_member_id,p_gym_id,p_machine_id,p_session_date,p_workout_mode,p_weight_lbs,p_reps,p_rpe,p_notes);
  insert into workout_set_receipts values (p_member_id,p_request_id,saved.id,saved.sets_count,payload_data);
  return to_jsonb(saved)||jsonb_build_object('replayed',false,'receipt_number',saved.sets_count);
end $$;
revoke all on function public.record_set_once(text,uuid,uuid,uuid,date,text,numeric,integer,numeric,text) from public, anon, authenticated;
grant execute on function public.record_set_once(text,uuid,uuid,uuid,date,text,numeric,integer,numeric,text) to service_role;

-- Optimistic check under a lock. Preserve timestamps, feedback and set identity.
-- No completion, reward or publication side effects.
create function public.correct_machine_set(p_member uuid,p_gym uuid,p_session uuid,p_updated timestamptz,p_number integer,p_load numeric,p_reps integer)
returns jsonb language plpgsql set search_path = public as $$
declare
 s workout_sessions;
 previously numeric; prior_volume numeric;
begin
 select * into s from workout_sessions where id=p_session and member_id=p_member and gym_id=p_gym for update;
 if not found then return null; end if;
 if s.updated_at is distinct from p_updated then raise exception 'Stale session' using errcode='P0001'; end if;
 if p_number is null or p_number<1 or p_number>jsonb_array_length(s.sets) or p_load is null or p_load not between 0 and 2000 or p_reps is null or p_reps not between 1 and 100 then raise exception 'Invalid set' using errcode='22023'; end if;
 s.sets := jsonb_set(s.sets,array[(p_number-1)::text],(s.sets->(p_number-1))||jsonb_build_object('weight_lbs',p_load,'reps',p_reps));
 select sum((v->>'weight_lbs')::numeric*(v->>'reps')::integer) into s.total_volume_lbs from jsonb_array_elements(s.sets) v;
 select (v->>'weight_lbs')::numeric,(v->>'reps')::int into s.best_weight_lbs,s.best_reps from jsonb_array_elements(s.sets) v order by 1 desc,2 desc limit 1;
 select max(best_weight_lbs), max(total_volume_lbs) into previously,prior_volume from workout_sessions where member_id=p_member and gym_id=p_gym and machine_id=s.machine_id and session_date<s.session_date;
 s.personal_best_type:=case when previously is null then 'first_session' when s.best_weight_lbs>previously then 'weight' when s.total_volume_lbs>prior_volume then 'volume' else null end;
 update workout_sessions set sets=s.sets,total_volume_lbs=s.total_volume_lbs,best_weight_lbs=s.best_weight_lbs,best_reps=s.best_reps,
   is_personal_best=s.personal_best_type is not null, personal_best_type=s.personal_best_type,previous_best_lbs=previously,
   pr_improvement_lbs=case when s.personal_best_type='weight' then s.best_weight_lbs-previously end,
   pr_improvement_pct=case when s.personal_best_type='weight' then round(100*(s.best_weight_lbs-previously)/nullif(previously,0),2) end,
   updated_at=clock_timestamp() where id=p_session returning * into s;
 return to_jsonb(s);
end $$;
revoke all on function public.correct_machine_set(uuid,uuid,uuid,timestamptz,int,numeric,int) from public,anon,authenticated;
grant execute on function public.correct_machine_set(uuid,uuid,uuid,timestamptz,int,numeric,int) to service_role;
