import { community, type Community } from './community';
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
export type Source = Omit<ReturnType<typeof connect>, 'social'> & { social?: Community };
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
// Navigating away can create a new adapter before AsyncStorage finishes writing.
// Reopening the same member's journal waits for that write, including across mounts.
const writes = new Map<string, Promise<void>>();
export function connect(db: SupabaseClient, who: Identity, store: Store) {
  const { member, gym } = who;
  const key = 'signature:v1:' + gym + ':' + member;
  async function local() {
    await writes.get(key);
    const json = await store.getItem(key);
    return json
      ? parseJournal(JSON.parse(json))
      : { revision: 0, document: emptyJournal(), dirty: false };
  }
  function save(next: Snapshot) {
    const json = JSON.stringify(next);
    const writing = (writes.get(key) ?? Promise.resolve())
      .catch(() => {})
      .then(() => store.setItem(key, json));
    writes.set(key, writing);
    const finish = () => {
      if (writes.get(key) === writing) writes.delete(key);
    };
    void writing.then(finish, finish);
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
    const items: Workout[] = [];
    for (let start = 0; ; start += 200) {
      const { data, error } = await db
        .from('workout_sessions')
        .select(
          'id,session_date,created_at,updated_at,machine_id,sets,machines(name,muscle_groups)',
        )
        .eq('gym_id', gym)
        .eq('member_id', member)
        .not('completed_at', 'is', null)
        .order('session_date', { ascending: false })
        .order('id')
        .range(start, start + 199);
      if (error) throw Error('Machine history is unavailable.');
      items.push(
        ...data.map((row) => {
          const m = Array.isArray(row.machines) ? row.machines[0] : row.machines;
          const name = m?.name || 'Machine session';
          const sets: Lift[] = (row.sets || [])
            .map((s: { weight_lbs: number; reps: number }) => ({
              name,
              machine: row.machine_id,
              region: m?.muscle_groups?.[0],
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
            revision: row.updated_at,
          } satisfies Workout;
        }),
      );
      if (data.length < 200) return items;
    }
  }
  async function program() {
    const { data: assignment, error: assignError } = await db
      .from('member_program_assignments')
      .select('assigned_at,program_id,ai_program_id')
      .eq('member_id', member)
      .eq('status', 'active')
      .order('assigned_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (assignError) throw Error('Your assignment could not load.');
    if (assignment?.program_id && !assignment.ai_program_id) {
      const { data: template, error: problem } = await db
        .from('programs')
        .select(
          'id,name,duration_weeks,sessions_per_week,program_days(id,name,day_number,program_exercises(machine_id,exercise_name,order_index,default_sets,default_reps))',
        )
        .eq('gym_id', gym)
        .eq('id', assignment.program_id)
        .maybeSingle();
      if (problem || !template) throw Error('Your trainer plan is unavailable.');
      const elapsed = Math.max(
        0,
        Math.floor((Date.now() - Date.parse(assignment.assigned_at)) / 86400000),
      );
      const days = template.program_days
        .sort((a, b) => a.day_number - b.day_number)
        .map((d) => ({
          id: d.id,
          name: d.name,
          sets: d.program_exercises
            .sort((a, b) => a.order_index - b.order_index)
            .flatMap((ex) =>
              Array.from({ length: Math.min(30, ex.default_sets) }, () => ({
                name: ex.exercise_name,
                machine: ex.machine_id || undefined,
                load: 0,
                reps: ex.default_reps,
                unit: 'lbs' as const,
              })),
            )
            .filter(validLift),
        }));
      const { count, error: countError } = await db
        .from('workout_sessions')
        .select('id', { head: true, count: 'exact' })
        .eq('gym_id', gym)
        .eq('member_id', member)
        .gte('session_date', assignment.assigned_at.slice(0, 10))
        .not('completed_at', 'is', null);
      if (countError) throw Error('Training totals unavailable.');
      return {
        title: template.name,
        total: template.duration_weeks,
        week: Math.min(template.duration_weeks, Math.floor(elapsed / 7) + 1),
        current: elapsed % Math.max(1, days.length),
        complete: (count || 0) >= template.duration_weeks * template.sessions_per_week,
        approved: true,
        days,
        finished: count || 0,
        planned: template.duration_weeks * template.sessions_per_week,
      };
    }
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
      exercises: {
        exercise_name: string;
        default_sets: number;
        default_reps: number;
        machine_id?: string;
      }[];
    }>(data.program_data);
    return {
      title: String(data.title),
      finished: data.sessions_completed,
      planned: data.sessions_total,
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
              machine: ex.machine_id,
              load: 0,
              reps: ex.default_reps,
              unit: 'lbs' as const,
            })),
          )
          .filter(validLift),
      })),
    };
  }
  return {
    social: community(db, who) as Community,
    who,
    local,
    save,
    cloud,
    sync,
    machines,
    sessions,
    program,
  };
}
