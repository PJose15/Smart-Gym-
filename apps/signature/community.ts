import type { SupabaseClient } from '@supabase/supabase-js';
import type { Identity } from './data';

export const toggles = {
  show_on_leaderboard: 'Join leaderboard',
  share_prs_to_feed: 'Post personal bests',
  share_achievements: 'Post achievements',
  show_streak_publicly: 'Post streaks',
  share_workout_with_trainer: 'Share workouts with trainer',
  share_weight_with_trainer: 'Share weight with trainer',
};
export type Flag = keyof typeof toggles;
export type Digest = {
  training_digest: 'off' | 'daily' | 'weekly';
  digest_hour: number;
  timezone: string;
  quiet_hours_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
};
export type Club = {
  name: string;
  color: string;
  background: string;
  clubOnly: boolean;
  headline?: string;
  opens?: string;
  closes?: string;
  feed: boolean;
  league: boolean;
  recent: string[];
  logo?: string;
};
export function ink(color: string) {
  const rgb = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.179 ? '#000000' : '#ffffff';
}
export function community(db: SupabaseClient, { gym, member }: Identity) {
  const prefs = async () => {
    const { data, error } = await db
      .from('member_settings')
      .select(
        'show_on_leaderboard,share_prs_to_feed,share_achievements,show_streak_publicly,share_workout_with_trainer,share_weight_with_trainer',
      )
      .eq('member_id', member)
      .maybeSingle();
    if (error) throw error;
    return (
      data || {
        show_on_leaderboard: false,
        share_prs_to_feed: false,
        share_achievements: false,
        show_streak_publicly: false,
        share_workout_with_trainer: true,
        share_weight_with_trainer: false,
      }
    );
  };
  return {
    prefs,
    async change(key: Flag, value: boolean) {
      const { error } = await db
        .from('member_settings')
        .upsert({ member_id: member, [key]: value }, { onConflict: 'member_id' })
        .select('member_id')
        .single();
      if (error) throw error;
    },
    async club() {
      const { data, error } = await db.rpc('club_home', { p_gym: gym });
      if (error || !data) return;
      const result = data as Club;
      return {
        ...result,
        color: /^#[a-f0-9]{6}$/i.test(result.color) ? result.color : '#ee2746',
        background: /^#[a-f0-9]{6}$/i.test(result.background) ? result.background : '#19161b',
      };
    },
    async digest() {
      const { data, error } = await db
        .from('notification_preferences')
        .select(
          'training_digest,digest_hour,timezone,quiet_hours_enabled,quiet_hours_start,quiet_hours_end',
        )
        .eq('member_id', member)
        .maybeSingle();
      if (error) throw error;
      return {
        training_digest: data?.training_digest || 'off',
        digest_hour: data?.digest_hour ?? 8,
        timezone: data?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        quiet_hours_enabled: data?.quiet_hours_enabled || false,
        quiet_hours_start: data?.quiet_hours_start?.slice(0, 5) || '22:00',
        quiet_hours_end: data?.quiet_hours_end?.slice(0, 5) || '07:00',
      } as Digest;
    },
    async saveDigest(d: Digest) {
      const { error } = await db
        .from('notification_preferences')
        .upsert({ member_id: member, ...d }, { onConflict: 'member_id' })
        .select('member_id')
        .single();
      if (error) throw error;
    },
    async publish(text: string) {
      const { data, error } = await db.rpc('publish_summary', {
        p_member: member,
        p_gym: gym,
        p_summary: text,
      });
      if (error?.code === '23505')
        throw Error('You already shared today. Check your posts in You.');
      if (error || !data) throw Error('Post unconfirmed. Check your posts in You before retrying.');
    },
    async posts() {
      const { data, error } = await db
        .from('gym_feed_events')
        .select('id,display_text,created_at')
        .eq('member_id', member)
        .eq('gym_id', gym)
        .eq('event_type', 'workout_share')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    async remove(id: string) {
      const { error } = await db
        .from('gym_feed_events')
        .delete()
        .eq('id', id)
        .eq('gym_id', gym)
        .eq('member_id', member)
        .eq('event_type', 'workout_share')
        .select('id')
        .single();
      if (error) throw error;
    },
  };
}
export type Community = ReturnType<typeof community>;
