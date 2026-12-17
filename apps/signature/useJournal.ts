import { useCallback, useEffect, useRef, useState } from 'react';
import type { Source, Snapshot, Equipment } from './data';
import type { Journal, Workout } from '../../packages/utils/src/trainingJournal';

export function useJournal(source: Source) {
  const [snapshot, setSnapshot] = useState<Snapshot>();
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
  function change(patch: Partial<Journal>) {
    if (!latest.current || lock.current) return;
    const prev = latest.current;
    apply({ ...prev, document: { ...prev.document, ...patch }, dirty: true });
  }
  async function sync() {
    if (lock.current || !latest.current) return;
    lock.current = true;
    setBusy(true);
    report('');
    try {
      const fresh = await source.sync(latest.current);
      if (!fresh) {
        const other = await source.cloud();
        if (!other) throw Error('Refresh and try again.');
        setConflict(other);
        report('Another device saved a newer version. Review both copies before replacing either.');
      } else {
        apply(fresh);
        setConflict(undefined);
        report('Journal up to date.');
      }
    } catch (err) {
      report(err instanceof Error ? err.message : 'Could not sync. Try again.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function resolve(useCloud: boolean) {
    if (!conflict || !latest.current) return;
    apply(useCloud ? conflict : { ...latest.current, revision: conflict.revision, dirty: true });
    setConflict(undefined);
    report(
      useCloud ? 'Loaded cloud copy.' : 'Device copy selected. Sync to replace the cloud copy.',
    );
  }
  return {
    snapshot,
    change,
    machines,
    sessions,
    program,
    failures,
    refresh: () => retry((n) => n + 1),
    message,
    report,
    storageError,
    busy,
    sync,
    conflict,
    resolve,
  };
}
