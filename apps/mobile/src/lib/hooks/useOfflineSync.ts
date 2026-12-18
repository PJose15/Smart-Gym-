/**
 * Flushes the offline queue when connectivity is restored.
 * Mount once (e.g. in root layout) — it subscribes to NetInfo
 * and replays queued inserts via Supabase on reconnect.
 */
import { useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { fetchFeedContext } from '../feedService';
import { flushMemberQueue, getQueueSize, type ReplayResult } from '../offlineQueue';
import { OFFLINE_SET_QUEUE_TABLE, replayQueuedSet } from '../sessionApi';
import { supabase } from '../supabase';

export function useOfflineSync(userId?: string): { isSyncing: boolean } {
  const wasOffline = useRef(true);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    wasOffline.current = true;
    const unsubscribe = NetInfo.addEventListener(async (state) => {
      const online = state.isConnected && state.isInternetReachable !== false;

      if (!online) {
        wasOffline.current = true;
        return;
      }

      // Include the first online event after cold start or account change.
      if (!wasOffline.current) return;
      wasOffline.current = false;

      try {
        const size = await getQueueSize();
        if (size === 0) return;

        const context = await fetchFeedContext();
        if (!active || !context || context === 'signed-out') return;
        setIsSyncing(true);
        const { flushed, remaining, dropped } = await flushMemberQueue(
          context.memberId,
          context.gymId,
          async (table, payload): Promise<ReplayResult> => {
            if (!active) return false;
            // Queued set logs are NOT direct table inserts — they replay
            // through the sessions API (the queue "table" is a pseudo-name).
            if (table === OFFLINE_SET_QUEUE_TABLE) {
              return replayQueuedSet(table, payload);
            }
            const { error } = await supabase.from(table).insert(payload);
            if (!error) return true;
            // Postgres errors (constraint/RLS/schema — have a PG code) will
            // never succeed on retry; network-level failures have no code.
            return error.code ? 'drop' : false;
          },
          true,
        );

        if ((flushed > 0 || dropped > 0) && __DEV__) {
          console.log(
            `[offlineSync] Flushed ${flushed} items, dropped ${dropped}, ${remaining} remaining`,
          );
        }
      } catch (err) {
        if (__DEV__)
          console.warn('[offlineSync] Flush failed:', err instanceof Error ? err.message : err);
      } finally {
        setIsSyncing(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [userId]);

  return { isSyncing };
}
