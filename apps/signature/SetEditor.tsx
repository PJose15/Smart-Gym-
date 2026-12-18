import { dial } from '../../packages/utils/src/trainingInsights';
import React, { useEffect, useRef, useState } from 'react';
import {
  convertLoad,
  validLift,
  readNotes,
  type Lift,
  type Unit,
} from '../../packages/utils/src/trainingJournal';
import { display, prescription, type Kit } from './kit';

type Fields = { exercise: string; load: string; reps: string; measure: Unit; notes: string };
export function SetEditor({
  saved,
  station,
  remember,
  kit,
  sets,
  unit,
  update,
  suggestions = [],
  initialName = '',
  allowNotes = false,
}: {
  kit: Kit;
  saved?: Fields;
  station?: Pick<Lift, 'name' | 'machine' | 'region'>;
  remember?: (fields: Fields) => void;
  sets: Lift[];
  unit: Unit;
  update: (sets: Lift[], consume?: boolean) => void | Promise<boolean>;
  suggestions?: Lift[];
  initialName?: string;
  allowNotes?: boolean;
}) {
  const { Box, Field, T, Button } = kit;
  const [edit, setEdit] = useState<number>();
  const [exercise, setExercise] = useState(
    saved?.exercise ?? (initialName || suggestions[0]?.name || sets.at(-1)?.name || ''),
  );
  const [load, setLoad] = useState(
    saved?.load ??
      (suggestions[0]?.load
        ? String(display(convertLoad(suggestions[0].load, suggestions[0].unit, unit)))
        : ''),
  );
  const [reps, setReps] = useState(
    saved?.reps ?? String(suggestions[0]?.reps || sets.at(-1)?.reps || 10),
  );
  const [measure, setMeasure] = useState(saved?.measure ?? unit);
  const [notes, setNotes] = useState(saved?.notes || '');
  const [showNotes, setShowNotes] = useState(false);
  const [problem, error] = useState('');
  const initial = useRef(true);
  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    if (edit === undefined) remember?.({ exercise, load, reps, measure, notes });
  }, [exercise, load, reps, measure, notes, edit]);
  const [dialOpen, toggleDial] = useState(false);
  const [increment, setStep] = useState('');
  const other = measure === 'kg' ? 'lbs' : 'kg';
  const step = increment === '' ? (other === 'kg' ? 2.5 : 5) : Number(increment.replace(',', '.'));
  const parsed = readNotes(notes);
  const lift = {
    ...(edit !== undefined
      ? sets[edit]?.name === exercise.trim()
        ? sets[edit]
        : {}
      : station?.name === exercise.trim()
        ? station
        : suggestions[0]?.name === exercise.trim()
          ? suggestions[0]
          : {}),
    name: exercise.trim(),
    load: Number(load.replace(',', '.')),
    reps: Number(reps),
    unit: measure,
  };
  function fill(row: Lift, i?: number) {
    setEdit(i);
    setExercise(row.name);
    setLoad(String(row.load));
    setReps(String(row.reps));
    setMeasure(row.unit);
    error('');
  }
  async function submit() {
    if (!load.trim() || !validLift(lift)) {
      error('Enter an exercise, a weight from 0 to 2,000 and whole reps from 1 to 999.');
      return;
    }
    if (edit !== undefined) {
      if ((await update(sets.map((l, i) => (i === edit ? lift : l)))) === false) return;
    } else {
      if ((await update([...sets, lift], suggestions[0]?.name === lift.name)) === false) return;
      if (suggestions[0]?.name === lift.name) {
        if (suggestions[1]) fill(suggestions[1]);
      }
    }
    error('');
    setEdit(undefined);
  }
  return (
    <>
      {allowNotes && (
        <Box kind="row">
          <Button active={!showNotes} onPress={() => setShowNotes(false)}>
            Manual sets
          </Button>
          <Button active={showNotes} onPress={() => setShowNotes(true)}>
            From notes
          </Button>
        </Box>
      )}
      {showNotes ? (
        <Box kind="card">
          <T kind="sub">Shorthand</T>
          <T kind="muted">
            One exercise per line. Use lb, kg or bodyweight. Spanish units and peso corporal work
            too.
          </T>
          <Field
            label="Training notes"
            multi
            value={notes}
            onChange={setNotes}
            placeholder={'Row 3 × 10 @ 80 lb\nSentadilla 2 × 8 40 kg'}
          />
          {notes.trim()
            ? parsed.errors.map((e) => (
                <T key={e} kind="notice">
                  {e}
                </T>
              ))
            : null}
          {!!parsed.sets.length && (
            <>
              <T>{parsed.sets.length} sets ready for review</T>
              <Button
                primary
                onPress={async () => {
                  if ((await update([...sets, ...parsed.sets])) === false) return;
                  setShowNotes(false);
                  setNotes('');
                  setEdit(undefined);
                }}
              >
                Add to draft
              </Button>
            </>
          )}
        </Box>
      ) : (
        <Box kind="card">
          <T kind="label">
            {edit !== undefined
              ? 'Editing set ' + (edit + 1)
              : 'Set ' + String(sets.length + 1).padStart(2, '0')}
          </T>
          <Field
            label="Exercise"
            value={exercise}
            onChange={setExercise}
            placeholder="Exercise or machine"
          />
          <Box kind="row">
            {(['lbs', 'kg'] as const).map((u) => (
              <Button
                key={u}
                active={measure === u}
                onPress={() => {
                  if (load.trim() && Number.isFinite(lift.load))
                    setLoad(String(display(convertLoad(lift.load, measure, u))));
                  setMeasure(u);
                }}
              >
                {u}
              </Button>
            ))}
            <Button active={load === '0'} onPress={() => setLoad('0')}>
              Bodyweight
            </Button>
          </Box>
          <Box kind="row">
            <Field
              numeric
              label={'Load · ' + measure}
              value={load}
              onChange={setLoad}
              placeholder="0"
            />
            <Field numeric label="Reps" value={reps} onChange={setReps} />
          </Box>
          <Box kind="row">
            {[-1, 1].map((n) => (
              <Button
                key={n}
                onPress={() =>
                  setLoad(
                    String(
                      Math.max(0, display((lift.load || 0) + n * (measure === 'kg' ? 2.5 : 5))),
                    ),
                  )
                }
              >
                {(n > 0 ? '+' : '−') + (measure === 'kg' ? '2.5 kg' : '5 lb')}
              </Button>
            ))}
            <Button onPress={() => setReps(String(Math.min(999, (lift.reps || 0) + 1)))}>
              +1 rep
            </Button>
          </Box>
          {lift.load > 0 && Number.isFinite(lift.load) && (
            <>
              <Button active={dialOpen} onPress={() => toggleDial(!dialOpen)}>
                Machine settings · {display(convertLoad(lift.load, measure, other))} {other}
              </Button>
              {dialOpen && (
                <Box>
                  <Field
                    label={'Stack increment · ' + other}
                    numeric
                    value={increment}
                    onChange={setStep}
                    placeholder={other === 'kg' ? '2.5' : '5'}
                  />
                  <T kind="muted">
                    Choose a setting on the machine. Check its starting weight before logging.
                  </T>
                  <Box kind="row">
                    {dial(lift.load, measure, other, step).map((n) => (
                      <Button
                        key={n}
                        onPress={() => {
                          setLoad(String(n));
                          setMeasure(other);
                          setStep('');
                          toggleDial(false);
                        }}
                      >
                        Use {n} {other}
                      </Button>
                    ))}
                  </Box>
                </Box>
              )}
            </>
          )}
          {problem ? <T kind="notice">{problem}</T> : null}
          <Button primary onPress={submit}>
            {edit !== undefined ? 'Save correction' : 'Add set'}
          </Button>
          {edit !== undefined ? (
            <Button onPress={() => setEdit(undefined)}>Cancel edit</Button>
          ) : (
            !!sets.length && (
              <Button
                onPress={() => {
                  const last = sets[sets.length - 1];
                  update([...sets, last], suggestions[0]?.name === last.name);
                }}
              >
                Repeat · {prescription(sets[sets.length - 1])}
              </Button>
            )
          )}
        </Box>
      )}
      {sets.map((s, i) => (
        <Box key={i} kind="card">
          <T>
            {i + 1} · {prescription(s)}
          </T>
          <Box kind="row">
            <Button
              active={edit === i}
              onPress={() => {
                setShowNotes(false);
                fill(s, i);
              }}
            >
              Edit {i + 1}
            </Button>
            <Button
              onPress={async () => {
                if ((await update(sets.filter((_, idx) => idx !== i))) === false) return;
                setEdit(undefined);
              }}
            >
              Remove
            </Button>
            {i > 0 && (
              <Button
                onPress={async () => {
                  const copy = sets.slice();
                  copy.splice(i - 1, 0, ...copy.splice(i, 1));
                  if ((await update(copy)) === false) return;
                  setEdit(undefined);
                }}
              >
                Move up
              </Button>
            )}
          </Box>
        </Box>
      ))}
    </>
  );
}
