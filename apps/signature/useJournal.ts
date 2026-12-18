import { useCallback, useEffect, useRef, useState } from 'react';
import type { Source, Snapshot, Equipment } from './data';
import type { Journal, Workout } from '../../packages/utils/src/trainingJournal';

export function useJournal(source: Source) {
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [club, brand] = useState<import('./community').Club>();
  const [machines, setMachines] = useState<Equipment[]>([]);
  const [sessions, setSessions] = useState<Workout[]>([]);
  const [program, setProgram] = useState<Awaited<ReturnType<Source['program']>>>();
  const [failures, setFailures] = useState<string[]>([]);
  const [message, report] = useState('');
  const [storageError, setStorageError] = useState('');
  const [conflict, setConflict] = useState<Snapshot>();
  const [busy, setBusy] = useState(false);
  const [attempt, retry] = useState(0);
  const latest = useRef<Snapshot>();
  const lock = useRef(false);
  const [inFlight, setFlight] = useState(false);
  const [retryAfter, queueRetry] = useState(0);
  const apply = useCallback(
    (value: Snapshot) => {
      latest.current = value;
      setSnapshot(value);
      setStorageError('');
      void source.save(value).catch(() => {
        if (latest.current === value)
          setStorageError('Device storage is full or unavailable. Sync before closing.');
      });
    },
    [source],
  );
  useEffect(() => {
    let cancelled = false;
    setFailures([]);
    const failed = (err: Error) => {
      if (!cancelled) setFailures((prev) => [...prev, err.message]);
    };
    void source.social
      ?.club()
      .then((c) => {
        if (!cancelled) brand(c);
      })
      .catch(() => {});
    source
      .machines()
      .then((list) => {
        if (!cancelled) setMachines(list);
      })
      .catch(failed);
    source
      .sessions()
      .then((list) => {
        if (!cancelled) setSessions(list);
      })
      .catch(failed);
    source
      .program()
      .then((p) => {
        if (!cancelled) setProgram(p);
      })
      .catch(failed);
    void (async () => {
      if (latest.current) return;
      const local = await source.local();
      if (cancelled) return;
      latest.current = local;
      setSnapshot(local);
      if (!local.dirty) {
        const cloud = await source.cloud();
        if (!cancelled && cloud && latest.current === local && cloud.revision >= local.revision)
          apply(cloud);
      }
    })().catch(failed);
    return () => {
      cancelled = true;
    };
  }, [source, attempt, apply]);
  function editDraft(id: string, changes: Partial<NonNullable<Journal['draft']>>) {
    const draft = latest.current?.document.draft;
    if (draft?.id === id) change({ draft: { ...draft, ...changes } });
  }
  function change(patch: Partial<Journal>) {
    if (!latest.current) return;
    const prev = latest.current;
    apply({ ...prev, document: { ...prev.document, ...patch }, dirty: true });
  }
  useEffect(() => {
    if (!snapshot?.dirty || snapshot.document.automatic === false || conflict || inFlight) return;
    const id = setTimeout(() => void sync(true), retryAfter ? 20000 : 2200);
    return () => clearTimeout(id);
  }, [snapshot, conflict, inFlight, retryAfter]);
  async function sync(background = false) {
    if (lock.current || !latest.current) return;
    lock.current = true;
    setFlight(true);
    const sent = latest.current;
    if (!background) {
      setBusy(true);
      report('');
    }
    try {
      const fresh = await source.sync(sent);
      if (!fresh) {
        const other = await source.cloud();
        if (!other) throw Error('Refresh and try again.');
        setConflict(other);
        report('Another device saved a newer version. Review both copies before replacing either.');
      } else {
        // A user can keep editing as a background request completes. Only advance the revision.
        apply(
          latest.current === sent
            ? fresh
            : { ...latest.current, revision: fresh.revision, dirty: true },
        );
        queueRetry(0);
        setConflict(undefined);
        if (!background) report('Journal up to date.');
      }
    } catch (err) {
      queueRetry((n) => n + 1);
      if (!background) report(err instanceof Error ? err.message : 'Could not sync. Try again.');
    } finally {
      lock.current = false;
      setFlight(false);
      setBusy(false);
    }
  }
  function resolve(useCloud: boolean) {
    if (!conflict || !latest.current) return;
    apply(
      useCloud
        ? conflict
        : {
            ...latest.current,
            document: { ...latest.current.document, automatic: false },
            revision: conflict.revision,
            dirty: true,
          },
    );
    setConflict(undefined);
    report(
      useCloud ? 'Loaded cloud copy.' : 'Device copy selected. Sync to replace the cloud copy.',
    );
  }
  return {
    snapshot,
    change,
    editDraft,
    machines,
    club,
    sessions,
    program,
    failures,
    refresh: () => retry((n) => n + 1),
    message,
    report,
    storageError,
    busy,
    inFlight,
    sync,
    conflict,
    resolve,
  };
}
