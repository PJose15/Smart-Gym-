-- Keep existing members' choices. New profiles start private.
alter table public.member_settings
  alter column show_on_leaderboard set default false,
  alter column share_achievements set default false,
  alter column share_prs_to_feed set default false,
  alter column show_streak_publicly set default false;

create or replace function public.get_leaderboard(
  p_gym_id uuid,p_since timestamptz default null,p_limit int default 50
) returns table(profile_id uuid,total_points bigint)
language plpgsql security definer stable set search_path=public as $$
begin
  if (auth.jwt()->>'role') is distinct from 'service_role' and not coalesce(is_gym_member(p_gym_id),false) then
    raise exception 'Gym access required' using errcode='42501';
  end if;
  return query
    select m.user_id, case when p_since is null then m.smartgym_score::bigint
      else coalesce(sum(ws.total_volume_lbs),0)::bigint end as score
    from members m
    join member_settings s on s.member_id=m.id and s.show_on_leaderboard
    left join gym_settings g on g.gym_id=m.gym_id
    left join workout_sessions ws on p_since is not null and ws.member_id=m.id
      and ws.gym_id=m.gym_id and ws.completed_at is not null and ws.session_date>=p_since::date
    where m.gym_id=p_gym_id and m.is_active and m.user_id is not null and coalesce(g.show_leaderboards,true)
    group by m.id,m.user_id,m.smartgym_score
    having case when p_since is null then m.smartgym_score else sum(ws.total_volume_lbs) end>0
    order by score desc,m.user_id limit greatest(0,least(500,p_limit));
end $$;
revoke execute on function public.get_leaderboard(uuid,timestamptz,int) from public,anon;
grant execute on function public.get_leaderboard(uuid,timestamptz,int) to authenticated,service_role;

-- The same checks apply to server events, native writes and delayed background jobs.
create function public.respect_feed_settings() returns trigger
language plpgsql security definer set search_path=public as $$
declare prefs member_settings%rowtype;
begin
  if new.member_id is null then return new; end if;
  if exists(select 1 from gym_settings where gym_id=new.gym_id and not show_gym_feed) then return null; end if;
  if new.event_type in ('pr_weight','pr_volume','streak_milestone','achievement_earned','session_milestone','program_complete','level_up','goal_reached') then
    select * into prefs from member_settings where member_id=new.member_id;
    if not found then return null; end if;
    if new.event_type in ('pr_weight','pr_volume') then
      if not prefs.share_prs_to_feed then return null; end if;
    elsif new.event_type='streak_milestone' then
      if not prefs.show_streak_publicly then return null; end if;
    elsif not prefs.share_achievements then return null; end if;
  end if;
  return new;
end $$;
create trigger check_feed_privacy before insert or update of display_text,context_data on public.gym_feed_events
for each row execute function public.respect_feed_settings();

-- Atomic event and daily receipt. The reviewed text is the entire public payload.
create function public.publish_summary(p_member uuid,p_gym uuid,p_summary text)
returns uuid language plpgsql security definer set search_path=public as $$
declare event uuid;
begin
  if not exists(select 1 from members where id=p_member and gym_id=p_gym and is_active and user_id=auth.uid()) then
    raise exception 'Member access required' using errcode='42501';
  end if;
  if nullif(trim(p_summary),'') is null or length(p_summary)>500 then raise exception 'Invalid summary'; end if;
  insert into gym_feed_events(gym_id,member_id,event_type,display_text,priority)
    values(p_gym,p_member,'workout_share',trim(p_summary),'low') returning id into event;
  if event is null then raise exception 'Feed disabled'; end if;
  insert into workout_share_log(member_id,gym_id,event_id,shared_at,status)
    values(p_member,p_gym,event,(now() at time zone 'UTC')::date,'completed');
  return event;
end $$;
revoke execute on function public.publish_summary(uuid,uuid,text) from public,anon;
grant execute on function public.publish_summary(uuid,uuid,text) to authenticated;

create policy remove_own_summary on public.gym_feed_events for delete to authenticated using (
  event_type='workout_share' and exists(select 1 from members m where m.id=gym_feed_events.member_id
    and m.gym_id=gym_feed_events.gym_id and m.user_id=auth.uid())
);
grant delete on public.gym_feed_events to authenticated;

-- Only expose member-facing settings and activity windows, never the person at a station.
create function public.club_home(p_gym uuid) returns jsonb
language sql stable security definer set search_path=public as $$
  select jsonb_build_object('color',s.primary_color,'background',s.secondary_color,
    'name',g.name,'logo',g.logo_url,'headline',case when s.show_public_profile then left(s.public_profile_headline,200) end,
    'clubOnly',s.hide_smartgym_branding,'feed',coalesce(s.show_gym_feed,true),
    'league',coalesce(s.show_leaderboards,true),'opens',s.gym_open_time,'closes',s.gym_close_time,
    'recent',array(select distinct machine_id from workout_sessions where gym_id=g.id and
      completed_at is null and updated_at>=now()-interval '10 minutes'))
  from gyms g left join gym_settings s on s.gym_id=g.id
  where g.id=p_gym and exists(select 1 from members m where m.gym_id=g.id and m.user_id=auth.uid() and m.is_active)
$$;
revoke execute on function public.club_home(uuid) from public,anon;
grant execute on function public.club_home(uuid) to authenticated;
