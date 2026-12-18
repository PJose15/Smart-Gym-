/**
 * Offline queue backed by AsyncStorage.
 * Queues failed event/feedback inserts for later replay when online.
 *
 * Poison-pill protection:
 * - Identified sets survive expiry. Legacy events expire after 48 hours.
 * - Replay handlers may return 'drop' (permanent failure, e.g. HTTP 4xx /
 *   Postgres constraint errors) to discard an item instead of retrying it
 *   forever. `false` means "transient failure — keep queued".
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const QUEUE_KEY = '@nexera/offline_queue';

/** Drop queued items older than this (48 hours). */
export const QUEUE_TTL_MS = 48 * 60 * 60 * 1000;

export interface QueuedItem {
  table: string;
  payload: Record<string, unknown>;
  queuedAt: string;
}

/**
 * Replay handler result:
 * - `true`   — replayed successfully, remove from queue
 * - `false`  — transient failure (network/5xx), keep queued
 * - `'drop'` — permanent failure (4xx/constraint), remove without replaying
 */
export type ReplayResult = boolean | 'drop';

async function readQueue(): Promise<QueuedItem[]> {
  // Never treat an unreadable store as an empty queue. That would overwrite pending work.
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (raw === null) return [];
  const items = JSON.parse(raw);
  if (!Array.isArray(items)) throw Error('Invalid queue');
  return items;
}

async function writeQueue(items: QueuedItem[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(items));
}

/** True when the item is past its replay TTL. */
function isExpired(item: QueuedItem, now: number): boolean {
  const queuedAt = new Date(item.queuedAt).getTime();
  if (Number.isNaN(queuedAt)) return true; // corrupt timestamp — drop
  return now - queuedAt > QUEUE_TTL_MS;
}

// Serialize storage mutations so a slow replay cannot overwrite a newly logged set.
let writes = Promise.resolve();
function runExclusive<T>(action: () => Promise<T>): Promise<T> {
  const result = writes.then(action);
  writes = result.then(
    () => {},
    () => {},
  );
  return result;
}
/** Add a failed insert to the offline queue. */
export async function enqueueEvent(table: string, payload: Record<string, unknown>): Promise<void> {
  return runExclusive(async () => {
    const queue = await readQueue();
    if (
      payload.request_id &&
      queue.some(
        (q) =>
          q.table === table &&
          q.payload.request_id === payload.request_id &&
          q.payload.member_id === payload.member_id &&
          q.payload.gym_id === payload.gym_id,
      )
    )
      return;
    queue.push({ table, payload, queuedAt: new Date().toISOString() });
    await writeQueue(queue);
  });
}

/**
 * Flush the offline queue by replaying inserts.
 * Requires a function that performs the actual replay (see ReplayResult).
 * Successfully replayed and permanently-failed items are removed; transient
 * failures stay queued. Only unreceipted legacy events expire.
 */
export async function flushQueue(
  insertFn: (table: string, payload: Record<string, unknown>) => Promise<ReplayResult>,
): Promise<{ flushed: number; remaining: number; dropped: number }> {
  return runExclusive(async () => {
    const queue = await readQueue();
    if (queue.length === 0) return { flushed: 0, remaining: 0, dropped: 0 };

    const now = Date.now();
    const failed: QueuedItem[] = [];
    let flushed = 0;
    let dropped = 0;

    for (const item of queue) {
      if (isExpired(item, now) && !(item.table === 'api:log-set' && item.payload.request_id)) {
        dropped++;
        continue;
      }
      try {
        const result = await insertFn(item.table, item.payload);
        if (result === true) {
          flushed++;
        } else if (
          result === 'drop' &&
          !(item.table === 'api:log-set' && item.payload.request_id)
        ) {
          dropped++;
        } else {
          failed.push(item);
        }
      } catch {
        failed.push(item);
      }
    }

    await writeQueue(failed);
    return { flushed, remaining: failed.length, dropped };
  });
}

/** The only replay path for a signed-in member. Unknown sets must stay on this device. */
export function flushMemberQueue(
  member: string,
  gym: string,
  insert: (table: string, payload: Record<string, unknown>) => Promise<ReplayResult>,
  includeEvents = false,
) {
  return flushQueue(async (table, payload) => {
    if (table === 'api:log-set') {
      if (member !== payload.member_id || gym !== payload.gym_id) return false;
    } else if (!includeEvents) return false;
    return insert(table, payload);
  });
}

export async function removePendingSet(member: string, gym: string, id: string) {
  if (!id) throw Error('Missing set identifier');
  await runExclusive(async () => {
    const items = await readQueue();
    const index = items.findIndex(
      (q) =>
        q.table === 'api:log-set' &&
        q.payload.request_id === id &&
        q.payload.member_id === member &&
        q.payload.gym_id === gym,
    );
    if (index < 0) throw Error('Set already processed');
    items.splice(index, 1);
    await writeQueue(items);
  });
}

/** Preserve retry receipts across sign-out. Generic events have no reliable owner. */
export async function clearUnscopedEvents() {
  await runExclusive(async () => {
    const items = await readQueue();
    await writeQueue(
      items.filter(
        (q) =>
          q.table === 'api:log-set' &&
          q.payload.request_id &&
          q.payload.member_id &&
          q.payload.gym_id,
      ),
    );
  });
}

/** Get the number of queued items. */
export async function getQueueSize(): Promise<number> {
  const queue = await readQueue();
  return queue.length;
}

/** Clear the entire queue. */
export async function clearQueue(): Promise<void> {
  await runExclusive(() => AsyncStorage.removeItem(QUEUE_KEY));
}

/** Check pending machine sets before a matching personal visit is backfilled. */
export async function hasPendingWorkout(
  member: string,
  gym: string,
  date: string,
): Promise<boolean> {
  const queue = await readQueue();
  return queue.some(
    (item) =>
      item.table === 'api:log-set' &&
      (!isExpired(item, Date.now()) || !!item.payload.request_id) &&
      item.payload.member_id === member &&
      item.payload.gym_id === gym &&
      item.payload.session_date === date,
  );
}
export async function pendingTrainingSets(member: string, gym: string) {
  const queue = await readQueue();
  return queue
    .filter(
      (q) =>
        q.table === 'api:log-set' && q.payload.member_id === member && q.payload.gym_id === gym,
    )
    .map(({ payload: p }) => ({
      id: typeof p.request_id === 'string' ? p.request_id : undefined,
      date: String(p.session_date),
      machine: String(p.machine_id),
      load: Number((p.set as { weight_lbs: number }).weight_lbs),
      reps: Number((p.set as { reps: number }).reps),
    }));
}
