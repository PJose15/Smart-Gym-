import { rhythm } from '../gymHours';
it('counts gym-local starts, comparing to the same local time last week', () => {
  const data = rhythm(
    new Date('2026-12-12T01:00:00Z'),
    [
      '2026-12-12T00:30:00Z',
      '2026-12-11T01:30:00Z',
      '2026-12-05T00:30:00Z',
      '2026-12-05T01:30:00Z',
    ],
    'America/Puerto_Rico',
  );
  expect(data.hour).toBe(21);
  expect(data.today).toMatchObject({ total: 1, before: 1, peak: 20 });
  expect(data.week.total).toBe(2);
});
it('counts both DST fallback starts once', () => {
  const data = rhythm(
    new Date('2026-11-01T07:00:00Z'),
    ['2026-11-01T05:30:00Z', '2026-11-01T06:30:00Z'],
    'America/New_York',
  );
  expect(data.today.hours[1]).toBe(2);
});
