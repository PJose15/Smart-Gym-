import { parseQrCode } from '../index';
import { it, expect } from 'vitest';
import { dial, fold, insights } from '../trainingInsights';
import { moveProposal, parseMove, planVisits, reschedule, type Workout } from '../trainingJournal';
function workout(date: string, load: number, reps = 10, verified = false): Workout {
  return {
    id: date + load,
    name: 'Row',
    date,
    time: '10:15',
    verified,
    sets: [{ name: 'Row', load, reps, unit: 'lbs' }],
  };
}
it('keeps dates inclusive and uses an equal length prior period', () => {
  const rows = [
    workout('2026-11-13', 20),
    workout('2026-11-14', 25),
    workout('2026-12-11', 35),
    workout('2026-12-12', 50),
  ];
  const stats = insights(rows, '2026-12-11', 4, 'lbs');
  expect(stats.current).toMatchObject({ start: '2026-11-14', days: 2, volume: 600 });
  expect(stats.prior.volume).toBe(200);
  expect(stats.series.map((b) => b.volume)).toEqual([250, 0, 0, 350]);
  expect(stats.milestones[1].before?.weight).toBe(20);
});
it('counts first results separately from improvements and keeps equal-rep, same-source records', () => {
  const rows = [
    workout('2026-12-01', 95),
    workout('2026-12-02', 90),
    workout('2026-12-03', 100, 5),
    workout('2026-12-04', 105, 10, true),
    workout('2026-12-05', 110),
  ];
  const { milestones } = insights(rows, '2026-12-08', 4, 'lbs', 'ROW');
  expect(milestones.filter((s) => s.before)).toHaveLength(1);
  expect(milestones[0].before?.date).toBe('2026-12-01');
  expect(insights(rows, '2026-12-08', 4, 'lbs', '', true).current.volume).toBe(1050);
});
it('matches accents, counts visits without inventing sets and preserves exact mixed-unit totals', () => {
  const w = workout('2026-12-01', 95);
  w.sets.push({ name: 'Extensión', load: 42.5, reps: 10, unit: 'kg' });
  const history = [w, { ...w, id: 'visit', sets: [] }];
  expect(fold('EXTENSIÓN')).toBe('extension');
  expect(insights(history, w.date, 4, 'kg').current).toMatchObject({
    days: 1,
    entries: 2,
    sets: 2,
  });
  expect(insights(history, w.date, 4, 'kg').current.volume).toBeCloseTo(855.91, 1);
  expect(insights(history, w.date, 4, 'kg', 'extension').current.volume).toBe(425);
});
it('offers both increments and no silent clamping', () => {
  expect(dial(95, 'lbs', 'kg', 2.5)).toEqual([42.5, 45]);
  expect(dial(100, 'lbs', 'lbs', 5)).toEqual([100]);
  expect(dial(100, 'lbs', 'kg', 0)).toEqual([]);
  expect(dial(1500, 'kg', 'lbs', 5)).toEqual([]);
});
it('rejects overlapping visits across midnight and accepts adjoining visits', () => {
  const w = workout('2026-12-01', 90);
  const first = planVisits([], w, w.date, '23:30', 1, 'a', 60);
  expect(() => planVisits(first, w, '2026-12-02', '00:15', 1, 'b', 15)).toThrow(/Already booked/);
  const pair = planVisits(first, w, '2026-12-02', '00:30', 1, 'c', 60);
  expect(() => reschedule(pair, pair[1], '2026-12-02', '00:00', false)).toThrow();
  expect(first).toHaveLength(1);
});

it('accepts printed station URLs and app codes without forwarding arbitrary paths', () => {
  expect(parseQrCode('https://gym.example/m/NE-04?src=print')).toBe('NE-04');
  expect(parseQrCode('nexera://machine/NE-04')).toBe('NE-04');
  expect(parseQrCode(' NE-04 ')).toBe('NE-04');
  expect(parseQrCode('nexera://machine/../staff/login')).toBeNull();
  expect(parseQrCode('https://gym.example/admin')).toBeNull();
});

it('recognizes only well-formed coach schedule proposals', () => {
  const from = '2027-02-13T08:00',
    to = '2027-02-14T09:15';
  const text = moveProposal(from, to);
  expect(parseMove('trainer', text)).toEqual({ from, to });
  expect(parseMove('member', text)).toBeUndefined();
  expect(moveProposal(from, '2027-02-29T09:15')).toBe('');
  expect(parseMove('trainer', text + ' extra')).toBeUndefined();
});
