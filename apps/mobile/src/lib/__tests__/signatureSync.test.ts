import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiFetch } from '../api';
import { logSet, replayQueuedSet, type LogSetInput } from '../sessionApi';
import {
  enqueueEvent,
  clearQueue,
  pendingTrainingSets,
  flushQueue,
  getQueueSize,
} from '../offlineQueue';
jest.mock('../api', () => ({ apiFetch: jest.fn() }));
const api = apiFetch as jest.Mock;
const set: LogSetInput = {
  member_id: 'm',
  gym_id: 'g',
  machine_id: 's',
  session_date: '2026-12-04',
  workout_mode: 'free',
  set: { weight_lbs: 95, reps: 10, notes: 'ok' },
};
beforeEach(async () => {
  await clearQueue();
  api.mockReset();
});
it('retries an ambiguous server response using the exact initial receipt and notes', async () => {
  api
    .mockResolvedValueOnce({ status: 503, ok: false })
    .mockResolvedValueOnce({ status: 200, ok: true });
  expect(await logSet(set)).toBe('queued');
  const original = JSON.parse(api.mock.calls[0][1].body);
  expect(original.request_id).toBeTruthy();
  expect(await pendingTrainingSets('someone', 'g')).toEqual([]);
  expect(await pendingTrainingSets('m', 'g')).toHaveLength(1);
  expect((await flushQueue(replayQueuedSet)).flushed).toBe(1);
  expect(JSON.parse(api.mock.calls[1][1].body)).toEqual(original);
});
it('retains identified sets after expiry and a refused retry', async () => {
  await AsyncStorage.setItem(
    '@nexera/offline_queue',
    JSON.stringify([
      {
        table: 'api:log-set',
        payload: { ...set, request_id: 'keep-this' },
        queuedAt: '2020-01-01T00:00:00Z',
      },
    ]),
  );
  api.mockResolvedValue({ ok: false, status: 409 });
  expect(await flushQueue(replayQueuedSet)).toEqual({ flushed: 0, dropped: 0, remaining: 1 });
});
it('serializes replay with new entries and coalesces duplicate ids', async () => {
  const queue = (id: string) => enqueueEvent('api:log-set', { ...set, request_id: id });
  await Promise.all([queue('a'), queue('a'), queue('b')]);
  expect(await getQueueSize()).toBe(2);
  await Promise.all([flushQueue(async () => true), queue('c')]);
  expect(await getQueueSize()).toBe(1);
});

it('does not overwrite a queue that could not be decoded', async () => {
  await AsyncStorage.setItem('@nexera/offline_queue', 'invalid');
  await expect(enqueueEvent('api:log-set', { ...set })).rejects.toThrow();
  expect(await AsyncStorage.getItem('@nexera/offline_queue')).toBe('invalid');
});
