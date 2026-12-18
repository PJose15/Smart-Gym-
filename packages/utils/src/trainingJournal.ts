/** Private training journal. Machine sessions are read-only references, never re-awarded. */
export type Unit = 'lbs' | 'kg';
export type Lift = {
  machine?: string;
  region?: string;
  name: string;
  load: number;
  unit: Unit;
  reps: number;
};
export type Routine = { id: string; name: string; sets: Lift[] };
export type Visit = Routine & {
  minutes?: number;
  date: string;
  time: string;
  series?: string;
  match?: string;
};
export type Workout = Routine & {
  date: string;
  time: string;
  revision?: string;
  minutes?: number;
  effort?: string;
  verified?: boolean;
};
export type Draft = Workout & {
  station?: Pick<Lift, 'machine' | 'name' | 'region'>;
  restUntil?: number;
  fields?: Record<
    string,
    { exercise: string; load: string; reps: string; measure: Unit; notes: string }
  >;
  remaining: Lift[];
  visit?: string;
  kind: 'live' | 'past';
};
export type Journal = {
  routines: Routine[];
  visits: Visit[];
  history: Workout[];
  draft?: Draft;
  pins: string[];
  weeklyGoal: number;
  targets: Lift[];
  reminders: boolean;
  locale?: 'en' | 'es';
  largeText?: boolean;
  displayUnit?: Unit;
  automatic?: boolean;
  restSeconds?: number;
  hiddenVisits?: string[];
  goalSets?: number;
};
export const emptyJournal = (): Journal => ({
  routines: [],
  visits: [],
  history: [],
  pins: [],
  weeklyGoal: 3,
  targets: [],
  reminders: true,
});
export const localDate = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
export function shiftDay(day: string, n: number) {
  const d = new Date(day + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return localDate(d);
}
export function validSlot(date: string, time: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    localDate(new Date(date + 'T12:00:00')) === date &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  );
}
export function convertLoad(load: number, from: Unit, to: Unit) {
  return from === to ? load : from === 'lbs' ? load * 0.45359237 : load / 0.45359237;
}
export function volume(sets: Lift[], unit: Unit) {
  return sets.reduce((total, s) => total + convertLoad(s.load, s.unit, unit) * s.reps, 0);
}
export function validLift(l: Lift) {
  return (
    !!l.name.trim() &&
    l.name.length <= 100 &&
    Number.isFinite(l.load) &&
    l.load >= 0 &&
    l.load <= 2000 &&
    (l.unit === 'kg' || l.unit === 'lbs') &&
    Number.isInteger(l.reps) &&
    l.reps >= 1 &&
    l.reps <= 999
  );
}
// One exercise per line. Reject ambiguous entries as a group, including missing units.
export function readNotes(input: string): { sets: Lift[]; errors: string[] } {
  const sets: Lift[] = [],
    errors: string[] = [];
  input.split(/\n|;/).forEach((raw, i) => {
    if (!raw.trim()) return;
    if (raw.length > 300) {
      errors.push('Line ' + (i + 1) + ' is too long.');
      return;
    }
    const line = raw
      .trim()
      .toLowerCase()
      .replace(/,/g, '.')
      .replace(/(?:body\s*weight|bw|peso corporal|sin peso)/g, '0 lb')
      .replace(/\b(?:series|sets|de|at|con|a|repeticiones|reps)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const a = line.match(
      /^(.+?)\s+(\d+)\s*[x×]\s*(\d+)(?:\s+|\s*[@x×]\s*)(\d+(?:\.\d+)?)\s*(kg|kgs|lbs?|libras?|kilos?)$/,
    );
    const b = line.match(
      /^(.+?)\s+(\d+(?:\.\d+)?)\s*(kg|kgs|lbs?|libras?|kilos?)\s*(?:@|x|×)?\s*(\d+)\s*[x×]\s*(\d+)$/,
    );
    if (!a && !b) {
      errors.push('Line ' + (i + 1) + ' · Use name, sets × reps and lb, kg or bodyweight.');
      return;
    }
    const [, name, count, reps, load, unit] = a || ['', b![1], b![4], b![5], b![2], b![3]];
    const lift: Lift = {
      name: name.trim(),
      load: Number(load),
      unit: unit.startsWith('k') ? 'kg' : 'lbs',
      reps: Number(reps),
    };
    if (
      !validLift(lift) ||
      Number(count) < 1 ||
      Number(count) > 30 ||
      sets.length + Number(count) > 150 ||
      /\d\s*[×x]\s*\d/.test(name)
    ) {
      errors.push('Check line ' + (i + 1) + ' and its set count.');
      return;
    }
    for (let n = 0; n < Number(count); n++) sets.push({ ...lift });
  });
  if (!sets.length && !errors.length) errors.push('Enter at least one exercise.');
  return { sets: errors.length ? [] : sets, errors };
}

export function planVisits(
  current: Visit[],
  routine: Routine,
  date: string,
  time: string,
  weeks: number,
  id: string,
  minutes = Math.max(15, routine.sets.length * 3),
) {
  if (!validSlot(date, time) || !Number.isInteger(weeks) || weeks < 1 || weeks > 52)
    throw Error('Check the date, time and number of weeks.');
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440)
    throw Error('Enter a duration from 1 to 1440 minutes.');
  const next: Visit[] = Array.from({ length: weeks }, (_, i) => ({
    ...routine,
    minutes,
    id: id + '-' + i,
    date: shiftDay(date, 7 * i),
    time,
    series: weeks > 1 ? id : undefined,
  }));
  return mergeVisits(current, next);
}
function mergeVisits(current: Visit[], next: Visit[]) {
  const occupied = current.slice();
  for (const v of next) {
    const clash = occupied.find((o) =>
      overlaps(
        { ...v, minutes: v.minutes || Math.max(15, v.sets.length * 3) },
        { ...o, minutes: o.minutes || Math.max(15, o.sets.length * 3) },
      ),
    );
    if (clash)
      throw Error(
        'Already booked · ' +
          clash.name +
          ' on ' +
          clash.date +
          ' at ' +
          clash.time +
          '. Choose another time.',
      );
    occupied.push(v);
  }
  return [...current, ...next].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
export function reschedule(
  current: Visit[],
  selected: Visit,
  date: string,
  time: string,
  following: boolean,
  minutes?: number,
) {
  if (!validSlot(date, time) || selected.match)
    throw Error('Choose an open visit and a valid date and time.');
  if (minutes !== undefined && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440))
    throw Error('Check visit duration.');
  const delta = (Date.parse(date) - Date.parse(selected.date)) / 86400000;
  const moves = (v: Visit) =>
    v.id === selected.id ||
    !!(
      following &&
      selected.series &&
      v.series === selected.series &&
      !v.match &&
      v.date >= selected.date
    );
  return mergeVisits(
    current.filter((v) => !moves(v)),
    current
      .filter(moves)
      .map((v) => ({ ...v, minutes: minutes ?? v.minutes, date: shiftDay(v.date, delta), time })),
  );
}
export function completion(visit: Visit, workout: Workout) {
  const counts = new Map<string, number>();
  for (const s of workout.sets) {
    const key = s.name.trim().toLowerCase();
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  let done = 0;
  for (const s of visit.sets) {
    const key = s.name.trim().toLowerCase();
    const left = counts.get(key) || 0;
    if (left) {
      counts.set(key, left - 1);
      done++;
    }
  }
  return done;
}
export function matchVisit(visits: Visit[], id: string, w: Workout) {
  const visit = visits.find((v) => v.id === id);
  if (
    !visit ||
    visit.match ||
    visits.some((v) => v.match === w.id) ||
    visit.date !== w.date ||
    !completion(visit, w)
  )
    throw Error('Choose an unlinked entry with matching exercises on the scheduled day.');
  return visits.map((v) => (v === visit ? { ...v, match: w.id } : v));
}
export function weeklySummary(history: Workout[], today: string, unit: Unit) {
  const start = shiftDay(today, -((new Date(today + 'T12:00:00').getDay() + 6) % 7));
  const week = history.filter((h) => h.date >= start && h.date <= today);
  const sets = week.flatMap((h) => h.sets);
  return {
    days: new Set(week.map((h) => h.date)).size,
    sessions: week.length,
    sets: sets.length,
    volume: volume(sets, unit),
    start,
  };
}
export function overlaps(a: Workout, b: Workout) {
  const start = (w: Workout) => Date.parse(w.date + 'T' + w.time + ':00Z') / 60000;
  return start(a) < start(b) + (b.minutes || 1) && start(b) < start(a) + (a.minutes || 1);
}

// Readable in existing message clients. Only trainer-authored messages are eligible.
export function formatProposal(lift: Lift) {
  if (!validLift(lift) || lift.reps > 100 || /[\r\n·]/.test(lift.name)) return '';
  return (
    'Next target · ' + lift.name.trim() + ' · ' + lift.load + ' ' + lift.unit + ' × ' + lift.reps
  );
}
export function parseProposal(sender: string, text: string): Lift | undefined {
  if (sender !== 'trainer') return;
  const parts = /^Next target · ([^·\r\n]+) · (\d+(?:\.\d+)?) (kg|lbs) × (\d+)$/.exec(text);
  if (!parts) return;
  const lift = {
    name: parts[1],
    load: Number(parts[2]),
    unit: parts[3] as Unit,
    reps: Number(parts[4]),
  };
  if (formatProposal(lift) === text) return lift;
}

// Coach messages carry a proposal. Only the owner of the matching visit can apply it.
export function moveProposal(from: string, to: string) {
  const valid = (value: string) =>
    value.length === 16 && value[10] === 'T' && validSlot(value.slice(0, 10), value.slice(11));
  if (!valid(from) || !valid(to) || from === to) return '';
  return 'Move visit · ' + from.replace('T', ' ') + ' → ' + to.replace('T', ' ');
}
export function parseMove(sender: string, text: string) {
  if (sender !== 'trainer') return;
  const match = /^Move visit · (.{16}) → (.{16})$/.exec(text);
  if (!match) return;
  const from = match[1].replace(' ', 'T'),
    to = match[2].replace(' ', 'T');
  if (moveProposal(from, to) !== text) return;
  return { from, to };
}
