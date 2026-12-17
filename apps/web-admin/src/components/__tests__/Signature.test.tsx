import React from 'react';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { Training } from '../../../../signature/Training';
import type { Kit } from '../../../../signature/kit';
import type { Source, Snapshot } from '../../../../signature/data';
import { emptyJournal } from '../../../../../packages/utils/src/trainingJournal';
import { useSessionManager } from '@/lib/hooks/useSessionManager';
import { enqueueSet } from '@/lib/stores/offlineQueueStore';

jest.mock('@/lib/stores/scanFlowStore', () => ({
  useScanFlowStore: () => ({
    machine: { id: 'station', gym_id: 'gym', muscle_groups: [] },
    member: { id: 'user' },
    setSessionId: jest.fn(),
  }),
}));
jest.mock('@/lib/stores/offlineQueueStore', () => ({ enqueueSet: jest.fn() }));
const kit: Kit = {
  Box: ({ children }) => <div>{children}</div>,
  T: ({ children }) => <p>{children}</p>,
  Button: ({ children, onPress, disabled }) => (
    <button disabled={disabled} onClick={onPress}>
      {children}
    </button>
  ),
  Field: ({ label, value, onChange }) => (
    <input aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} />
  ),
};
function setup() {
  let saved: Snapshot = { revision: 0, dirty: false, document: emptyJournal() };
  const source: Source = {
    who: { member: 'u', gym: 'g', club: 'Club' },
    local: async () => saved,
    save: async (snap) => {
      saved = snap;
    },
    cloud: async () => null,
    sync: async (s) => ({ ...s, dirty: false, revision: s.revision + 1 }),
    sessions: async () => [],
    machines: async () => [],
    program: async () => null,
  };
  const props = {
    kit,
    source,
    unit: 'lbs' as const,
    initial: 'Train' as const,
    open: jest.fn(),
    station: jest.fn(),
    scroll: jest.fn(),
    share: jest.fn(),
  };
  const view = render(<Training {...props} />);
  return { props, view, saved: () => saved };
}
async function click(name: string) {
  const button = await screen.findByRole('button', { name });
  await act(async () => {
    fireEvent.click(button);
  });
}
function enter(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
it('saves a summary once, restores the draft on undo, and syncs on request', async () => {
  const { saved } = setup();
  await click('Log past workout');
  await click('Review summary');
  await click('Confirm and save');
  expect(saved().document.history).toHaveLength(1);
  expect(saved().document.history[0].sets).toHaveLength(0);
  await click('Undo and edit');
  expect(saved().document.history).toHaveLength(0);
  await click('Review summary');
  await click('Confirm and save');
  await click('Sync pending');
  await click('Sync changes');
  await waitFor(() => expect(saved().dirty).toBe(false));
  expect(saved().revision).toBe(1);
});
it('restores the last confirmed set, repeats and corrects it, then snapshots a routine', async () => {
  const { view, props, saved } = setup();
  await click('Start free workout');
  enter('Exercise', 'Row');
  enter('Load · lbs', '80');
  await click('Add set');
  view.unmount();
  render(<Training {...props} />);
  await click('Resume workout');
  await click('Repeat · Row · 80 lbs × 10');
  await click('Edit 2');
  enter('Reps', '8');
  await click('Save correction');
  await click('Review workout');
  await click('Confirm and save');
  await click('Save as routine');
  await click('Save routine');
  expect(saved().document.routines[0].sets.map((s) => s.reps)).toEqual([10, 8]);
  expect(saved().document.history).toHaveLength(1);
});
it('treats a durably queued set as captured exactly once', async () => {
  const previous = global.fetch;
  global.fetch = jest.fn().mockRejectedValue(new TypeError('offline'));
  (enqueueSet as jest.Mock).mockResolvedValue('queued-id');
  try {
    const { result } = renderHook(() => useSessionManager());
    await act(async () => {
      expect(await result.current.logSet({ weight_lbs: 60, reps: 12 })).toEqual({ queued: true });
    });
    expect(enqueueSet).toHaveBeenCalledTimes(1);
    expect(result.current.setsCount).toBe(1);
    expect(result.current.totalVolumeLbs).toBe(720);
  } finally {
    global.fetch = previous;
  }
});

it('blocks backfill when machine sets are still pending for that day', async () => {
  const { view, props, saved } = setup();
  view.rerender(<Training {...props} pending={async () => true} />);
  await click('Log past workout');
  await click('Review summary');
  await click('Confirm and save');
  expect(await screen.findByText(/Machine sets from this date/)).toBeInTheDocument();
  expect(saved().document.history).toHaveLength(0);
  expect(saved().document.draft).toBeDefined();
});
it('preserves a dirty journal when the cloud revision changes', async () => {
  const { props, saved } = setup();
  props.source.sync = async () => null;
  props.source.cloud = async () => ({ revision: 7, dirty: false, document: emptyJournal() });
  await click('Start free workout');
  await click('Sync pending');
  await click('Sync changes');
  expect(await screen.findByText(/Another device saved/)).toBeInTheDocument();
  expect(saved().document.draft?.name).toBe('Free workout');
  await click('Keep device copy');
  await click('Confirm replacement');
  expect(saved().dirty).toBe(true);
  expect(saved().revision).toBe(7);
});

it('compares trainer proposals and requires acceptance without sending a message', async () => {
  const { view, props, saved } = setup();
  const base = { text: 'Next target · Row · 90 lbs × 10', at: '2026-12-12T12:00:00Z' };
  const conversation = jest.fn(
    async () =>
      ({
        ok: true,
        json: async () => [
          {
            name: 'Coach',
            trainer: 't',
            messages: [
              { id: 'a', from: 'trainer', ...base },
              { id: 'b', from: 'member', ...base },
            ],
          },
        ],
      }) as Response,
  );
  view.rerender(<Training {...props} conversation={conversation} />);
  await click('Coach');
  await click('View messages');
  await click('Compare proposal');
  expect(saved().document.targets).toHaveLength(0);
  await click('Use next time');
  expect(saved().document.targets).toEqual([{ name: 'Row', load: 90, unit: 'lbs', reps: 10 }]);
  expect(conversation).toHaveBeenCalledTimes(1);
  expect(conversation).toHaveBeenCalledWith('/api/member/u/conversation');
});
