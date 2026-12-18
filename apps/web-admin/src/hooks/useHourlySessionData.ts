import type { rhythm } from '@/lib/gymHours';
import { useEffect, useRef, useState } from 'react';

/** Fetches hourly session counts for today, polls every 30 s. */
export function useHourlySessionData() {
  const [summary, setData] = useState<ReturnType<typeof rhythm>>();
  const [error, fail] = useState(false);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const controller = new AbortController();

    async function fetchHourly() {
      try {
        const res = await fetch('/api/owner/hourly-sessions?compare=1', {
          signal: controller.signal,
        });
        if (!res.ok) throw Error();
        const next = await res.json();
        if (!controller.signal.aborted) {
          setData(next);
          fail(false);
        }
      } catch {
        if (!controller.signal.aborted) fail(true);
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    }

    fetchHourly();
    const interval = setInterval(fetchHourly, 30_000);

    return () => {
      mountedRef.current = false;
      controller.abort();
      clearInterval(interval);
    };
  }, []);

  return { summary, loading, error };
}
