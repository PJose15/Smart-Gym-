import React, { useState } from 'react';
import {
  localDate,
  shiftDay,
  planVisits,
  type Routine,
  type Workout,
  type Visit,
} from '../../packages/utils/src/trainingJournal';
import { uid, liftList, type Kit } from './kit';
export function Kickoff({
  kit,
  days,
  routines,
  visits,
  history,
  save,
  agenda,
}: {
  kit: Kit;
  days: Routine[];
  routines: Routine[];
  visits: Visit[];
  history: Workout[];
  save: (items: Visit[]) => void;
  agenda: () => void;
}) {
  const { T, Box, Button, Field } = kit;
  const [open, expand] = useState(false),
    [choice, choose] = useState<string[]>([]),
    [date, start] = useState(shiftDay(localDate(), 1)),
    [time, at] = useState('18:00'),
    [repeat, carry] = useState(false),
    [message, report] = useState(''),
    [review, ask] = useState(false);
  const [added, track] = useState<string[]>([]);
  const options = [...days, ...routines].filter((r) => r.sets.length);
  if (!options.length) return null;
  const selected = choice
    .map((id) => options.find((r) => r.id === id))
    .filter((r): r is Routine => !!r);
  const plan = selected.map((r, i) => ({
    date: shiftDay(date, Math.floor((7 * i) / selected.length)),
    routine: {
      ...r,
      sets: r.sets.map((l) => {
        const last =
          repeat &&
          history
            .flatMap((w) => w.sets)
            .find((s) => (l.machine ? l.machine === s.machine : l.name === s.name));
        return last ? { ...l, load: last.load, unit: last.unit } : l;
      }),
    },
  }));
  function submit() {
    try {
      if (
        !selected.length ||
        date < localDate() ||
        new Date(date + 'T' + time).getTime() <= Date.now()
      )
        throw Error('Choose a future start.');
      let next = visits;
      for (const day of plan) next = planVisits(next, day.routine, day.date, time, 1, uid());
      if (!review) {
        ask(true);
        report('');
        return;
      }
      track(next.filter((v) => !visits.some((old) => old.id === v.id)).map((v) => v.id));
      save(next);
      ask(false);
      report('');
    } catch (e) {
      report((e as Error).message);
      ask(false);
    }
  }
  if (added.length)
    return (
      <Box kind="accent">
        <T>Week scheduled · {added.length} visits</T>
        <Button primary onPress={agenda}>
          View agenda
        </Button>
        <Button
          onPress={() => {
            save(visits.filter((v) => !added.includes(v.id) || v.match));
            track([]);
          }}
        >
          Undo scheduling
        </Button>
      </Box>
    );
  if (!open) return <Button onPress={() => expand(true)}>Plan a first week</Button>;
  return (
    <Box kind="card">
      <T kind="sub">Your next seven days</T>
      <T kind="muted">
        Pick up to seven days in order. These visits stay in your personal calendar.
      </T>
      {!review && (
        <>
          {options.map((d) => (
            <Button
              key={d.id}
              active={choice.includes(d.id)}
              disabled={!choice.includes(d.id) && choice.length >= 7}
              onPress={() =>
                choose(
                  choice.includes(d.id) ? choice.filter((id) => id !== d.id) : [...choice, d.id],
                )
              }
            >
              {d.name} · {d.sets.length} sets
            </Button>
          ))}
          <Box kind="row">
            <Field label="Start · YYYY-MM-DD" value={date} onChange={start} />
            <Field label="Time · HH:MM" value={time} onChange={at} />
          </Box>
          <Button active={repeat} onPress={() => carry(!repeat)}>
            Use last starting weights · {repeat ? 'On' : 'Off'}
          </Button>
        </>
      )}
      {plan.map((p) => (
        <Box key={p.routine.id}>
          <T kind="label">
            {p.date} · {time}
          </T>
          <T>
            {p.routine.name} · {liftList(p.routine.sets)}
          </T>
          {review &&
            p.routine.sets
              .filter((s, i, a) => i === a.findIndex((l) => l.name === s.name))
              .map((s, i) => (
                <T key={i}>
                  {s.name} · {s.load ? s.load + ' ' + s.unit : 'Choose at gym'}
                </T>
              ))}
        </Box>
      ))}
      {message && <T kind="notice">{message}</T>}
      <Button primary disabled={!choice.length} onPress={submit}>
        {review ? 'Confirm week' : 'Review week'}
      </Button>
      <Button onPress={() => (review ? ask(false) : expand(false))}>
        {review ? 'Edit week' : 'Cancel'}
      </Button>
    </Box>
  );
}
