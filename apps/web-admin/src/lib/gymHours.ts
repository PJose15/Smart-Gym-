import { shiftDay } from '../../../../packages/utils/src/trainingJournal';
export function gymClock(zone?: string) {
  let tz = zone || 'America/Puerto_Rico';
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
  } catch {
    tz = 'America/Puerto_Rico';
  }
  const clock = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    second: '2-digit',
  });
  function local(d: Date) {
    const parts = Object.fromEntries(clock.formatToParts(d).map((p) => [p.type, p.value]));
    return {
      day: parts.year + '-' + parts.month + '-' + parts.day,
      hour: Number(parts.hour),
      time: parts.hour + parts.minute + parts.second,
    };
  }
  return { tz, local };
}
export function rhythm(now: Date, values: string[], zone?: string) {
  const { local, tz } = gymClock(zone);
  const today = local(now);
  const summaries = [1, 7].map((days) => {
    const from = shiftDay(today.day, 1 - days);
    const last = shiftDay(today.day, -7);
    const prior = shiftDay(from, -7);
    const hours = Array<number>(24).fill(0);
    let before = 0;
    for (const stamp of values) {
      const date = new Date(stamp);
      if (date > now) continue;
      const t = local(date);
      if (t.day >= from) hours[t.hour]++;
      if (t.day >= prior && (t.day < last || (t.day === last && t.time <= today.time))) before++;
    }
    return {
      hours,
      before,
      total: hours.reduce((a, b) => a + b, 0),
      peak: hours.indexOf(Math.max(...hours)),
    };
  });
  return { tz, hour: today.hour, today: summaries[0], week: summaries[1] };
}
