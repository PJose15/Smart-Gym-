import { extractAiProgramDays } from '@nexera/utils';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  emptyJournal,
  type Journal,
  type Workout,
  type Lift,
  validLift,
} from '../../packages/utils/src/trainingJournal';

export type Equipment = {
  id: string;
  name: string;
  qr_slug: string;
  category: string;
  muscle_groups: string[];
  instructions: string | null;
  location_in_gym: string | null;
};
export type Identity = { member: string; gym: string; club: string };
export type Snapshot = { revision: number; document: Journal; dirty: boolean };
export type Store = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, data: string) => Promise<void>;
};
export type Source = ReturnType<typeof connect>;
export function parseJournal(raw: Snapshot): Snapshot {
  const j = raw.document;
  if (
    !Number.isInteger(raw.revision) ||
    raw.revision < 0 ||
    !j ||
    ![j.routines, j.visits, j.history, j.pins, j.targets].every(Array.isArray) ||
    ![...j.routines, ...j.visits, ...j.history, ...(j.draft ? [j.draft] : [])].every(
      (r) => typeof r.name === 'string' && Array.isArray(r.sets) && r.sets.every(validLift),
    ) ||
    !j.targets.every(validLift) ||
    (j.draft && !j.draft.remaining.every(validLift))
  ) {
    throw Error('This journal needs a newer app version. No entries were replaced.');
  }
  return raw;
}
export function connect(db: SupabaseClient, who: Identity, store: Store) {
  const { member, gym } = who;
  const key = 'signature:v1:' + gym + ':' + member;
  let writing = Promise.resolve();
  async function local() {
    const json = await store.getItem(key);
    return json
      ? parseJournal(JSON.parse(json))
      : { revision: 0, document: emptyJournal(), dirty: false };
  }
  function save(next: Snapshot) {
    const json = JSON.stringify(next);
    writing = writing.catch(() => {}).then(() => store.setItem(key, json));
    return writing;
  }
  async function cloud() {
    const { data, error } = await db
      .from('training_journals')
      .select('revision, document')
      .eq('member_id', member)
      .eq('gym_id', gym)
      .maybeSingle();
    if (error) throw Error('Cloud unavailable. Changes stay on this device until you sync.');
    return data
      ? parseJournal({ revision: data.revision, document: data.document, dirty: false })
      : null;
  }
  async function sync(snapshot: Snapshot) {
    if (!snapshot.dirty) return (await cloud()) || snapshot;
    const patch = { revision: snapshot.revision + 1, document: snapshot.document };
    const table = db.from('training_journals');
    const query =
      snapshot.revision === 0
        ? table.insert({ ...patch, member_id: member, gym_id: gym })
        : table
            .update(patch)
            .eq('member_id', member)
            .eq('gym_id', gym)
            .eq('revision', snapshot.revision);
    const { error, data } = await query.select('revision').maybeSingle();
    if (error && error.code !== '23505')
      throw Error('Could not sync. Your device copy is still available.');
    if (!data) return null;
    return { ...patch, dirty: false };
  }
  async function machines() {
    const { data, error } = await db
      .from('machines')
      .select('id,name,qr_slug,category,muscle_groups,instructions,location_in_gym')
      .eq('gym_id', gym)
      .eq('is_active', true)
      .order('name');
    if (error) throw Error('Equipment is unavailable.');
    return data as Equipment[];
  }
  async function sessions() {
    const { data, error } = await db
      .from('workout_sessions')
      .select('id,session_date,created_at,sets,machines(name)')
      .eq('gym_id', gym)
      .eq('member_id', member)
      .not('completed_at', 'is', null)
      .order('session_date', { ascending: false })
      .limit(250);
    if (error) throw Error('Machine history is unavailable.');
    return data.map((row) => {
      const m = Array.isArray(row.machines) ? row.machines[0] : row.machines;
      const name = m?.name || 'Machine session';
      const sets: Lift[] = (row.sets || [])
        .map((s: { weight_lbs: number; reps: number }) => ({
          name,
          load: Number(s.weight_lbs),
          unit: 'lbs',
          reps: s.reps,
        }))
        .filter(validLift);
      return {
        id: row.id,
        date: row.session_date,
        time: new Date(row.created_at).toTimeString().slice(0, 5),
        sets,
        name,
        verified: true,
      } satisfies Workout;
    });
  }
  async function program() {
    const { data, error } = await db
      .from('ai_programs')
      .select(
        'id,title,day_number,week_number,duration_weeks,sessions_total,sessions_completed,program_data,trainer_approved',
      )
      .eq('member_id', member)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw Error('Your program could not load.');
    if (!data) return null;
    const days = extractAiProgramDays<{
      name: string;
      exercises: { exercise_name: string; default_sets: number; default_reps: number }[];
    }>(data.program_data);
    return {
      title: String(data.title),
      week: data.week_number,
      total: data.duration_weeks,
      complete: data.sessions_total > 0 && data.sessions_completed >= data.sessions_total,
      approved: data.trainer_approved,
      current: Math.max(0, data.day_number - 1) % Math.max(1, days.length),
      days: days.map((d, i) => ({
        id: data.id + '-' + i,
        name: d.name || 'Day ' + (i + 1),
        sets: (d.exercises || [])
          .flatMap((ex) =>
            Array.from({ length: Math.min(30, ex.default_sets) }, () => ({
              name: ex.exercise_name,
              load: 0,
              reps: ex.default_reps,
              unit: 'lbs' as const,
            })),
          )
          .filter(validLift),
      })),
    };
  }
  return { who, local, save, cloud, sync, machines, sessions, program };
}
