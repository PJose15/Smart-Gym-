import React, { useState } from 'react';
import {
  completion,
  localDate,
  matchVisit,
  planVisits,
  reschedule,
  shiftDay,
  validSlot,
  type Visit,
  type Routine,
  type Workout,
} from '../../packages/utils/src/trainingJournal';
import { liftList, uid, type Kit } from './kit';

export function Schedule({
  kit,
  routine,
  visits,
  selected,
  save,
  cancel,
}: {
  kit: Kit;
  routine: Routine;
  visits: Visit[];
  selected?: Visit;
  save: (visits: Visit[]) => void;
  cancel: () => void;
}) {
  const { Box, T, Button, Field } = kit;
  const [date, setDate] = useState(localDate());
  const [time, setTime] = useState(selected?.time || '18:00');
  const [duration, setDuration] = useState(
    String(selected?.minutes || Math.max(15, routine.sets.length * 3)),
  );
  const [repeat, weeks] = useState(1);
  const [following, reflow] = useState(false);
  const [confirm, review] = useState(false);
  const [error, report] = useState('');
  function submit() {
    try {
      if (!validSlot(date, time) || new Date(date + 'T' + time).getTime() < Date.now())
        throw Error('Set a future start time.');
      const result = selected
        ? reschedule(visits, selected, date, time, following, Number(duration))
        : planVisits(visits, routine, date, time, repeat, uid(), Number(duration));
      if (confirm) save(result);
      else {
        report('');
        review(true);
      }
    } catch (e) {
      report((e as Error).message);
    }
  }
  return (
    <Box kind="card">
      <T kind="label">{selected ? 'Move visit' : 'Schedule a routine'}</T>
      <T kind="sub">{routine.name}</T>
      <T kind="muted">
        {routine.sets.length} sets · {liftList(routine.sets)}
      </T>
      {confirm ? (
        <T>{duration} min</T>
      ) : (
        <Field label="Duration · minutes" numeric value={duration} onChange={setDuration} />
      )}
      {!selected && !confirm && (
        <Field
          label="Weeks · 1 to 52"
          numeric
          value={repeat ? String(repeat) : ''}
          onChange={(n) => weeks(Number(n) || 0)}
        />
      )}
      {confirm ? (
        <>
          <T>
            {date} · {time}
          </T>
          <T>
            {following
              ? 'Shift this and all later open visits.'
              : repeat > 1
                ? 'Every week through ' + shiftDay(date, (repeat - 1) * 7)
                : 'This visit only.'}
          </T>
          <Button primary onPress={submit}>
            Confirm schedule
          </Button>
          <Button onPress={() => review(false)}>Edit details</Button>
        </>
      ) : (
        <>
          <Box kind="row">
            {[0, 1, 2, 7].map((n) => (
              <Button
                key={n}
                active={date === shiftDay(localDate(), n)}
                onPress={() => setDate(shiftDay(localDate(), n))}
              >
                {['Today', 'Tomorrow', '+2 days'][n] || 'Next week'}
              </Button>
            ))}
          </Box>
          <Field label="Date · YYYY-MM-DD" value={date} onChange={setDate} />
          <Field label="Start · HH:MM" value={time} onChange={setTime} />
          <Box kind="row">
            {!selected &&
              [1, 4, 8, 12].map((n) => (
                <Button key={n} active={repeat === n} onPress={() => weeks(n)}>
                  {n === 1 ? 'Once' : n + ' weeks'}
                </Button>
              ))}
            {selected?.series && (
              <>
                <Button active={!following} onPress={() => reflow(false)}>
                  Only this visit
                </Button>
                <Button active={following} onPress={() => reflow(true)}>
                  This and following
                </Button>
              </>
            )}
          </Box>
          {error ? <T kind="notice">{error}</T> : null}
          <Button primary onPress={submit}>
            Check schedule
          </Button>
        </>
      )}
      <Button onPress={cancel}>Cancel</Button>
    </Box>
  );
}

export function Match({
  kit,
  visit,
  history,
  visits,
  save,
  add,
}: {
  kit: Kit;
  visit: Visit;
  history: Workout[];
  visits: Visit[];
  save: (visits: Visit[]) => void;
  add: () => void;
}) {
  const { Box, T, Button } = kit;
  const [selected, select] = useState('');
  const candidates = history.filter(
    (w) =>
      w.date === visit.date && !visits.some((v) => v.match === w.id) && completion(visit, w) > 0,
  );
  return (
    <Box kind="card">
      <T kind="sub">{visit.name}</T>
      <T>
        {visit.date} · {liftList(visit.sets)}
      </T>
      <T kind="muted">Link a workout from the same day. History and volume stay unchanged.</T>
      {!candidates.length && <T>No matching exercises in unlinked workouts.</T>}
      {candidates.map((w) => (
        <Box key={w.id}>
          <T>
            {w.name} · {w.time}
          </T>
          <T kind="label">
            {completion(visit, w)} of {visit.sets.length} sets match
          </T>
          <Button
            primary={selected === w.id}
            onPress={() =>
              selected === w.id ? save(matchVisit(visits, visit.id, w)) : select(w.id)
            }
          >
            {selected === w.id ? 'Confirm link' : 'Select workout'}
          </Button>
        </Box>
      ))}
      <Button onPress={add}>Add past workout</Button>
    </Box>
  );
}
