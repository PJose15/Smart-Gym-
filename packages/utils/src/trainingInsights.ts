import { convertLoad, shiftDay, volume, type Unit, type Workout } from './trainingJournal';

export function fold(s: string) {
  return s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function dial(load: number, from: Unit, to: Unit, step: number) {
  if (!Number.isFinite(step) || step <= 0 || !Number.isFinite(load) || load < 0) return [];
  const ratio = convertLoad(load, from, to) / step;
  return [
    ...new Set(
      [Math.floor(ratio + 1e-9), Math.ceil(ratio - 1e-9)].map((n) => Number((step * n).toFixed(3))),
    ),
  ].filter((n) => n > 0 && n <= 2000);
}

export function insights(
  history: Workout[],
  end: string,
  weeks: number,
  unit: Unit,
  query = '',
  verified = false,
) {
  const start = shiftDay(end, 1 - 7 * weeks);
  const previous = shiftDay(start, -7 * weeks);
  const rows = history
    .filter((w) => w.date <= end && (!verified || w.verified))
    .map((w) =>
      !fold(query)
        ? w
        : {
            ...w,
            sets: w.sets.filter((l) => fold(l.name + ' ' + (l.region || '')).includes(fold(query))),
          },
    )
    .filter((w) => !fold(query) || w.sets.length)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const summarize = (from: string, to: string) => {
    const selected = rows.filter((w) => w.date >= from && w.date <= to);
    const sets = selected.flatMap((w) => w.sets);
    return {
      start: from,
      end: to,
      days: new Set(selected.map((w) => w.date)).size,
      entries: selected.length,
      sets: sets.length,
      volume: volume(sets, unit),
    };
  };
  const records = new Map<string, { weight: number; date: string }>();
  const milestones: {
    name: string;
    reps: number;
    weight: number;
    date: string;
    before?: { weight: number; date: string };
    id: string;
  }[] = [];
  for (const w of rows) {
    // Compare each visit's best set with earlier visits, never with an earlier set from the same visit.
    const best = new Map<string, { name: string; weight: number; reps: number }>();
    for (const l of w.sets) {
      if (!l.load) continue;
      const key = JSON.stringify([!!w.verified, l.machine || fold(l.name), l.reps]);
      const weight = convertLoad(l.load, l.unit, unit);
      if ((best.get(key)?.weight || 0) < weight)
        best.set(key, { name: l.name, reps: l.reps, weight });
    }
    for (const [key, item] of best) {
      const before = records.get(key);
      if (before && item.weight - before.weight < 0.00001) continue;
      if (w.date >= start) milestones.push({ ...item, before, date: w.date, id: w.id });
      records.set(key, { weight: item.weight, date: w.date });
    }
  }
  return {
    current: summarize(start, end),
    prior: summarize(previous, shiftDay(start, -1)),
    milestones: milestones.reverse(),
    rows: rows.filter((w) => w.date >= start).reverse(),
    series: Array.from({ length: weeks }, (_, i) =>
      summarize(shiftDay(start, i * 7), shiftDay(start, i * 7 + 6)),
    ),
  };
}
