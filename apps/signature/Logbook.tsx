import { useLanguage } from './Language';
import React, { useState, useEffect } from 'react';
import { convertLoad, type Workout, type Unit } from '../../packages/utils/src/trainingJournal';
import { display, prescription, type Kit, type ConversationRequest } from './kit';

export function Logbook({
  entry,
  kit,
  unit,
  member,
  send,
  save,
  reload,
}: {
  entry: Workout;
  kit: Kit;
  unit: Unit;
  member: string;
  send?: ConversationRequest;
  save: (w: Workout) => void;
  reload: () => void;
}) {
  const { T, Box, Button, Field } = kit;
  const [row, edit] = useState<number>();
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [error, report] = useState('');
  const [review, ask] = useState(false);
  const [busy, wait] = useState(false);
  const old = row === undefined ? undefined : entry.sets[row];
  const draft = old
    ? {
        ...old,
        load: weight === String(display(old.load)) ? old.load : Number(weight.replace(',', '.')),
        reps: Number(reps),
      }
    : undefined;
  async function submit() {
    if (!draft || busy || row === undefined) return;
    if (
      !weight.trim() ||
      !Number.isFinite(draft.load) ||
      draft.load < 0 ||
      draft.load > 2000 ||
      !Number.isInteger(draft.reps) ||
      draft.reps < 1 ||
      draft.reps > (entry.verified ? 100 : 999)
    ) {
      report('Check weight and whole reps. Machine sets allow 1–100 reps.');
      return;
    }
    report('');
    if (!review) {
      ask(true);
      return;
    }
    wait(true);
    try {
      let revision = entry.revision;
      if (entry.verified) {
        if (!send || !revision) throw Error();
        const response = await send(
          '/api/sessions/correction',
          JSON.stringify({
            member_id: member,
            session_id: entry.id,
            set_number: row + 1,
            weight_lbs: draft.load,
            reps: draft.reps,
            updated_at: revision,
          }),
        );
        if (response?.status === 409) {
          report('Another device changed this session. Reload and check the current set.');
          return;
        }
        if (!response?.ok) throw Error();
        revision = (await response.json()).updated_at;
      }
      save({ ...entry, revision, sets: entry.sets.map((s, i) => (i === row ? draft : s)) });
      edit(undefined);
      ask(false);
    } catch {
      report('Correction unconfirmed. Check your connection and reload before retrying.');
    } finally {
      wait(false);
    }
  }
  return (
    <Box>
      {entry.sets.map((s, i) => (
        <Button
          key={i}
          disabled={busy}
          active={row === i}
          onPress={() => {
            edit(i);
            setWeight(String(display(s.load)));
            setReps(String(s.reps));
            ask(false);
            report('');
          }}
        >
          Edit {i + 1} · {prescription(s)}
          {s.unit !== unit ? ' ≈ ' + display(convertLoad(s.load, s.unit, unit)) + ' ' + unit : ''}
        </Button>
      ))}
      {old && draft && (
        <Box kind="card">
          <T kind="label">Correct set {Number(row) + 1}</T>
          {review ? (
            <>
              <T>Before · {prescription(old)}</T>
              <T>After · {prescription(draft)}</T>
              <T kind="muted">
                This replaces the set. Shared copies and awarded points stay unchanged.
              </T>
            </>
          ) : (
            <Box kind="row">
              <Field numeric label={'Load · ' + old.unit} value={weight} onChange={setWeight} />
              <Field numeric label="Reps" value={reps} onChange={setReps} />
            </Box>
          )}
          {error ? (
            <>
              <T kind="notice">{error}</T>
              <Button onPress={reload}>Reload session</Button>
            </>
          ) : null}
          <Button primary disabled={busy} onPress={() => void submit()}>
            {review ? 'Confirm correction' : 'Review correction'}
          </Button>
          <Button
            disabled={busy}
            onPress={() => {
              edit(undefined);
              ask(false);
            }}
          >
            Cancel
          </Button>
        </Box>
      )}
    </Box>
  );
}
export function RestClock({
  kit,
  until,
  set,
}: {
  kit: Kit;
  until: number;
  set: (t: number) => void;
}) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    if (until <= Date.now()) return;
    const id = setInterval(() => {
      tick(Date.now());
      if (until <= Date.now()) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [until]);
  const { T, Box, Button } = kit;
  const remaining = Math.max(0, Math.ceil((until - now) / 1000));
  return (
    <Box kind="accent">
      <T kind="stat">
        {remaining
          ? 'Rest · ' + Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0')
          : 'Ready for the next set'}
      </T>
      <Box kind="row">
        {[30, 60, 90, 120].map((n) => (
          <Button key={n} onPress={() => set(Date.now() + n * 1000)}>
            {n}s
          </Button>
        ))}
        <Button onPress={() => set(0)}>Skip</Button>
      </Box>
    </Box>
  );
}
export type Pending = { id?: string; date: string; machine: string; load: number; reps: number };
export function Queue({
  kit,
  read,
  retry,
  discard,
  unit,
  machines,
}: {
  kit: Kit;
  read: () => Promise<Pending[]>;
  retry: () => Promise<unknown>;
  discard?: (id: string) => Promise<void>;
  unit: Unit;
  machines: { id: string; name: string }[];
}) {
  const [list, show] = useState<Pending[]>();
  const [error, report] = useState('');
  const [working, wait] = useState(false);
  const [confirm, ask] = useState('');
  const { es } = useLanguage();
  const { Box, T, Button } = kit;
  useEffect(() => {
    let active = true;
    read()
      .then((l) => {
        if (active) show(l);
      })
      .catch(() => {
        if (active) report(es ? 'Cola no disponible.' : 'Queue unavailable.');
      });
    return () => {
      active = false;
    };
  }, [read, es]);
  async function run(action: () => Promise<unknown>) {
    wait(true);
    report('');
    ask('');
    try {
      await action();
      show(await read());
    } catch {
      report(
        es
          ? 'No se pudo confirmar el cambio. Actualiza la lista.'
          : 'Could not confirm this change. Refresh the queue.',
      );
      await read()
        .then(show)
        .catch(() => {});
    } finally {
      wait(false);
    }
  }
  const formatted = (load: number) => display(convertLoad(load, 'lbs', unit)) + ' ' + unit;
  return (
    <Box kind="card">
      <T kind="sub">{es ? 'Series pendientes' : 'Machine queue'}</T>
      {error ? <T kind="notice">{error}</T> : null}
      {list && (
        <T>
          {list.length
            ? list.length +
              (es ? ' pendientes · ' : ' pending · ') +
              formatted(list.reduce((n, v) => n + v.load * v.reps, 0)) +
              (es ? ' por confirmar' : ' awaiting confirmation')
            : es
              ? 'No hay series pendientes'
              : 'No pending machine sets'}
        </T>
      )}
      {list?.map((q, i) => {
        const id = q.id;
        const name = machines.find((m) => m.id === q.machine)?.name;
        return (
          <Box key={id || i}>
            {name && <T literal>{name}</T>}
            <T>
              {q.date} · {formatted(q.load)} × {q.reps}
            </T>
            {!!id &&
              discard &&
              (confirm === id ? (
                <>
                  <T kind="notice">
                    {es
                      ? 'Se eliminará el reintento de este dispositivo. Una serie ya enviada seguirá en tu historial.'
                      : 'Remove this retry from this device? A set already received by the gym stays in History.'}
                  </T>
                  <Button disabled={working} onPress={() => void run(() => discard(id))}>
                    {es ? 'Confirmar eliminación' : 'Confirm removal'}
                  </Button>
                  <Button disabled={working} onPress={() => ask('')}>
                    Cancel
                  </Button>
                </>
              ) : (
                <Button disabled={working} onPress={() => ask(id)}>
                  {es ? 'Quitar reintento' : 'Remove retry'}
                </Button>
              ))}
          </Box>
        );
      })}
      <Button disabled={working} onPress={() => void run(retry)}>
        {es ? 'Reintentar series pendientes' : 'Retry pending sets'}
      </Button>
    </Box>
  );
}
