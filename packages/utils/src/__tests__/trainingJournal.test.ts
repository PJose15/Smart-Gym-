import { describe, it, expect } from 'vitest';
import {
  readNotes,
  volume,
  weeklySummary,
  overlaps,
  matchVisit,
  completion,
  reschedule,
  validSlot,
  planVisits,
  shiftDay,
  convertLoad,
} from '../trainingJournal';

const entry = {
  id: 'real',
  name: 'Pull',
  date: '2027-02-05',
  time: '18:00',
  minutes: 45,
  sets: readNotes('Pulldown 3×10 @ 95lb\nRow 3x10 80 lbs\nFace pull 2x12 35 lb').sets,
};
describe('Review and count workouts', () => {
  it('keeps the approved eight-set example and 6090 lb without rounding', () => {
    expect(entry.sets).toHaveLength(8);
    expect(volume(entry.sets, 'lbs')).toBe(6090);
    expect(volume(entry.sets, 'kg')).toBeCloseTo(6090 * 0.45359237);
    expect(convertLoad(convertLoad(20, 'kg', 'lbs'), 'lbs', 'kg')).toBeCloseTo(20);
  });
  it('accepts Spanish units and zero external load', () => {
    const output = readNotes('Remo 50,5 kilos 3x8; Flexiones 2×10 peso corporal');
    expect(output.errors).toEqual([]);
    expect(output.sets).toHaveLength(5);
    expect(volume(output.sets, 'kg')).toBeCloseTo(1212);
  });
  it.each([
    'Curl 2x12 20',
    'Curl 2x100lb',
    'Curl 0x5 20lb',
    'Curl 9999x4 30kg',
    'Curl 2x5 30kg?',
    'Bench 2x6 -10kg',
  ])('holds the entire note when ambiguous: %s', (line) => {
    const output = readNotes('Row 3x10 80lb\n' + line);
    expect(output.errors.length).toBeGreaterThan(0);
    expect(output.sets).toEqual([]);
  });
  it('counts two same-day visits once toward days and no volume for summaries', () => {
    const summary = { ...entry, id: 'quick', sets: [], time: '09:00' };
    expect(
      weeklySummary([entry, summary, { ...entry, date: '2027-01-30' }], '2027-02-06', 'lbs'),
    ).toMatchObject({ sessions: 2, days: 1, sets: 8, volume: 6090 });
  });
  it('flags overlaps without blocking adjacent sessions', () => {
    expect(overlaps(entry, { ...entry, time: '18:44' })).toBe(true);
    expect(overlaps(entry, { ...entry, time: '18:45' })).toBe(false);
  });
});
describe('Personal planning', () => {
  const weekly = planVisits([], entry, entry.date, entry.time, 4, 'r');
  it('keeps local dates over month boundaries and validates the calendar', () => {
    expect(shiftDay('2028-02-28', 1)).toBe('2028-02-29');
    expect(validSlot('2027-02-29', '09:12')).toBe(false);
    expect(validSlot('2027-02-05', '24:00')).toBe(false);
  });
  it('rejects a collision anywhere in the series before saving it', () => {
    expect(() => planVisits(weekly, entry, '2027-02-19', '18:00', 4, 'collision')).toThrow(
      /booked/,
    );
    expect(weekly).toHaveLength(4);
  });
  it('moves future visits while preserving matched visits and the original series', () => {
    const linked = matchVisit(weekly, weekly[0].id, entry);
    const moved = reschedule(linked, weekly[1], '2027-02-13', '06:00', true);
    expect(moved.map((v) => v.date)).toEqual([
      '2027-02-05',
      '2027-02-13',
      '2027-02-20',
      '2027-02-27',
    ]);
    expect(moved[0].match).toBe(entry.id);
    expect(weekly[1].date).toBe('2027-02-12');
  });
  it('distinguishes a partial match and prevents linking a workout twice', () => {
    expect(completion(weekly[0], { ...entry, sets: entry.sets.slice(0, 2) })).toBe(2);
    const two = planVisits(weekly, entry, entry.date, '10:00', 1, 'other');
    const updated = matchVisit(two, 'r-0', entry);
    expect(() => matchVisit(updated, 'other-0', entry)).toThrow();
    expect(() => matchVisit(weekly, 'r-1', entry)).toThrow();
    expect(() => matchVisit(weekly, 'r-0', { ...entry, sets: [] })).toThrow();
  });
});
