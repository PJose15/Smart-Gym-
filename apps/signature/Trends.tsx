import React, { useMemo, useState } from 'react';
import { insights } from '../../packages/utils/src/trainingInsights';
import { localDate, type Unit, type Workout } from '../../packages/utils/src/trainingJournal';
import { display, type Kit } from './kit';
export function Trends({
  history,
  unit,
  kit,
  detail,
  recovery,
  week,
}: {
  history: Workout[];
  unit: Unit;
  kit: Kit;
  detail: (id: string) => void;
  recovery: () => void;
  week: () => void;
}) {
  const { Box, T, Button, Field, Meter } = kit;
  const [weeks, range] = useState(4),
    [verified, source] = useState(false),
    [query, search] = useState('');
  const [metric, measure] = useState<'volume' | 'sets' | 'days'>('volume');
  const [tab, show] = useState('Trends');
  const end = localDate();
  const { series, rows, current, prior, milestones } = useMemo(
    () => insights(history, end, weeks, unit, query, verified),
    [history, end, weeks, unit, query, verified],
  );
  const max = Math.max(...series.map((x) => x[metric]), 1);
  const format = (n: number) =>
    display(n).toLocaleString() + ' ' + (metric === 'volume' ? unit : metric);
  const diff = current[metric] - prior[metric];
  return (
    <>
      <Box kind="row">
        {['Trends', 'Milestones', 'Sessions'].map((t) => (
          <Button key={t} active={tab === t} onPress={() => show(t)}>
            {t}
          </Button>
        ))}
        <Button onPress={recovery}>Recovery</Button>
      </Box>
      <Box kind="card">
        <Box kind="row">
          {[4, 8, 12].map((n) => (
            <Button key={n} active={weeks === n} onPress={() => range(n)}>
              {n} weeks
            </Button>
          ))}
        </Box>
        <Box kind="row">
          <Button active={!verified} onPress={() => source(false)}>
            All training
          </Button>
          <Button active={verified} onPress={() => source(true)}>
            Machine only
          </Button>
        </Box>
        <Field label="Exercise or muscle" value={query} onChange={search} />
      </Box>
      <Box kind="accent">
        <T kind="label">
          {current.start} — {current.end}
        </T>
        <T kind="stat">{format(current[metric])}</T>
        <T>
          {prior.entries
            ? (diff > 0 ? '+' : '') + format(diff) + ' vs previous ' + weeks + ' weeks'
            : 'No previous period to compare'}
        </T>
        <T>
          {current.days} days · {current.entries} entries · {current.sets} sets
        </T>
        <Box kind="row">
          {(['volume', 'sets', 'days'] as const).map((k) => (
            <Button active={k === metric} key={k} onPress={() => measure(k)}>
              {k}
            </Button>
          ))}
        </Box>
      </Box>
      {!rows.length ? (
        <T>No training in this range. Try a different exercise or period.</T>
      ) : tab === 'Trends' ? (
        <Box kind="card">
          <T kind="sub">Weekly totals</T>
          {series.map((b) => (
            <Box key={b.start}>
              <T>
                {b.start} · {format(b[metric])}
              </T>
              {Meter && <Meter fraction={b[metric] / max} />}
            </Box>
          ))}
          <Button onPress={week}>Weekly goals</Button>
        </Box>
      ) : tab === 'Milestones' ? (
        <>
          <T kind="muted">
            Compare equal reps on the same exercise. Machine and personal records stay separate.
            Your first result is a baseline.
          </T>
          {!milestones.length && <T>No new records this period.</T>}
          {milestones.map((m, i) => (
            <Box key={i} kind="card">
              <T kind="label">
                {m.before ? 'Personal best' : 'Baseline'} · {m.date}
              </T>
              <T kind="sub">
                {m.name} · {display(m.weight)} {unit} × {m.reps}
              </T>
              {m.before && (
                <T>
                  +{display(m.weight - m.before.weight)} {unit} · {display(m.before.weight)} {unit}{' '}
                  on {m.before.date}
                </T>
              )}
              {m.reps <= 10 && (
                <T kind="muted">
                  Estimated 1RM · {display(m.reps === 1 ? m.weight : m.weight * (1 + m.reps / 30))}{' '}
                  {unit}
                </T>
              )}
              <Button onPress={() => detail(m.id)}>View evidence</Button>
            </Box>
          ))}
        </>
      ) : (
        rows.map((w) => (
          <Button key={w.id} onPress={() => detail(w.id)}>
            {w.date} · {w.name} · {w.sets.length} sets
          </Button>
        ))
      )}
    </>
  );
}
