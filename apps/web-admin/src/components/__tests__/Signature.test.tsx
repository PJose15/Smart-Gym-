import { StationScanner } from '../StationScanner';
import { Kickoff } from '../../../../signature/Kickoff';
import { Logbook } from '../../../../signature/Logbook';
import React from 'react';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { Training } from '../../../../signature/Training';
import type { Kit } from '../../../../signature/kit';
import { connect, type Source, type Snapshot } from '../../../../signature/data';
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

it('keeps an unsaved exercise when changing language and text size', async () => {
  const { saved } = setup();
  await click('Start free workout');
  enter('Exercise', 'Prensa');
  enter('Load · lbs', '95');
  await click('Español');
  await click('Aa +');
  expect(screen.getByLabelText('Ejercicio')).toHaveValue('Prensa');
  expect(screen.getByLabelText('Peso · lbs')).toHaveValue('95');
  await click('Añadir serie');
  expect(saved().document.draft?.sets[0].load).toBe(95);
  expect(saved().document.largeText).toBe(true);
});
it('requires explicit approval before corrections and shares only the selected fields', async () => {
  const { props, saved } = setup();
  await click('Start free workout');
  enter('Exercise', 'Private lift');
  enter('Load · lbs', '50');
  await click('Add set');
  await click('Review workout');
  await click('Confirm and save');
  await click('Edit 1 · Private lift · 50 lbs × 10');
  enter('Load · lbs', '75');
  await click('Review correction');
  expect(saved().document.history[0].sets[0].load).toBe(50);
  await click('Confirm correction');
  expect(saved().document.history[0].sets[0].load).toBe(75);
  await click('Share summary…');
  expect(props.share).not.toHaveBeenCalled();
  await click('Share or copy');
  expect(props.share).toHaveBeenCalledTimes(1);
  expect(props.share.mock.calls[0][0]).not.toMatch(/750|Private lift|Free workout/);
});
it('shows confirmed and unconfirmed volume in different places', async () => {
  const { props, view } = setup();
  view.rerender(
    <Training
      {...props}
      queued={async () => [{ date: '2026-12-02', load: 95, reps: 10, machine: 'one' }]}
      replay={async () => true}
    />,
  );
  await click('Sync');
  expect(await screen.findByText(/950 lbs awaiting confirmation/)).toBeInTheDocument();
  await click('‹ Train');
  await click('Trends & milestones');
  expect(await screen.findByText('0 lbs')).toBeInTheDocument();
});

it('never accesses the camera on page load and offers manual entry if detection is missing', async () => {
  const station = jest.fn();
  render(<StationScanner allowed={['NE-04']} station={station} es={false} />);
  expect(document.querySelector('video')).toBeNull();
  await click('Scan QR code');
  expect(await screen.findByText(/Use your phone camera/)).toBeInTheDocument();
  expect(station).not.toHaveBeenCalled();
  expect(document.querySelector('video')).toBeNull();
});
it('stops the camera when a printed QR resolves to a gym machine', async () => {
  const station = jest.fn(),
    stop = jest.fn();
  const play = jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  const before = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: jest.fn(async () => ({ getTracks: () => [{ stop }] })) },
  });
  Object.defineProperty(window, 'BarcodeDetector', {
    configurable: true,
    value: class {
      async detect() {
        return [{ rawValue: 'https://club.test/m/NE-04' }];
      }
    },
  });
  try {
    render(<StationScanner allowed={['NE-04']} station={station} es={false} />);
    await click('Scan QR code');
    await waitFor(() => expect(station).toHaveBeenCalledWith('NE-04'));
    expect(stop).toHaveBeenCalled();
  } finally {
    play.mockRestore();
    Reflect.deleteProperty(window, 'BarcodeDetector');
    if (before) Object.defineProperty(navigator, 'mediaDevices', before);
    else Reflect.deleteProperty(navigator, 'mediaDevices');
  }
});
it('only schedules a first week after review, preserving the source template', async () => {
  const save = jest.fn(),
    routine = {
      id: 'row',
      name: 'Pull',
      sets: [{ name: 'Row', reps: 10, load: 40, unit: 'kg' as const }],
    };
  render(
    <Kickoff
      days={[routine]}
      routines={[]}
      kit={kit}
      visits={[]}
      history={[]}
      agenda={jest.fn()}
      save={save}
    />,
  );
  await click('Plan a first week');
  await click('Pull · 1 sets');
  await click('Review week');
  expect(save).not.toHaveBeenCalled();
  await click('Confirm week');
  expect(save).toHaveBeenCalledTimes(1);
  expect(save.mock.calls[0][0][0].id).not.toBe('row');
  expect(routine.sets[0].load).toBe(40);
});
it('a stale machine set requires reload and never becomes a personal entry', async () => {
  const save = jest.fn(),
    reload = jest.fn(),
    send = jest.fn(async () => ({ status: 409, ok: false }) as Response);
  render(
    <Logbook
      kit={kit}
      entry={{
        id: 's',
        date: '2026-12-01',
        time: '09:00',
        name: 'Row',
        sets: [{ name: 'Row', reps: 10, load: 80, unit: 'lbs' }],
        verified: true,
        revision: '2026-12-01T09:00:00Z',
      }}
      member="me"
      unit="lbs"
      save={save}
      reload={reload}
      send={send}
    />,
  );
  await click('Edit 1 · Row · 80 lbs × 10');
  enter('Reps', '12');
  await click('Review correction');
  expect(send).not.toHaveBeenCalled();
  await click('Confirm correction');
  expect(await screen.findByText(/Another device changed/)).toBeInTheDocument();
  expect(save).not.toHaveBeenCalled();
  await click('Reload session');
  expect(reload).toHaveBeenCalledTimes(1);
});

it('requires confirmation to remove a local retry without modifying confirmed history', async () => {
  const { props, view } = setup();
  const pending = [{ id: 'set-1', date: '2026-12-02', load: 95, reps: 10, machine: 'one' }];
  const remove = jest.fn(async () => {
    pending.pop();
  });
  view.rerender(
    <Training
      {...props}
      queued={async () => pending.slice()}
      replay={async () => true}
      discardPending={remove}
    />,
  );
  await click('Sync');
  await click('Remove retry');
  await click('Cancel');
  expect(remove).not.toHaveBeenCalled();
  await click('Remove retry');
  await click('Confirm removal');
  expect(remove).toHaveBeenCalledWith('set-1');
  expect(await screen.findByText('No pending machine sets')).toBeInTheDocument();
});

it('does not count a set or start rest until the device accepts it', async () => {
  const { props, saved } = setup();
  await click('Start free workout');
  enter('Exercise', 'Cable row');
  enter('Load · lbs', '55');
  const save = props.source.save;
  props.source.save = jest.fn().mockRejectedValueOnce(Error('disk full')).mockImplementation(save);
  await click('Add set');
  expect(await screen.findByText(/Set not saved/)).toBeInTheDocument();
  expect(screen.getByLabelText('Exercise')).toHaveValue('Cable row');
  expect(screen.getByLabelText('Load · lbs')).toHaveValue('55');
  expect(screen.queryByText('Review workout')).not.toBeInTheDocument();
  expect(saved().document.draft?.sets).toHaveLength(0);
  expect(saved().document.draft?.restUntil).toBeUndefined();
  await click('Add set');
  expect(await screen.findByText('1 set')).toBeInTheDocument();
  expect(saved().document.draft?.sets).toHaveLength(1);
  expect(saved().document.draft?.restUntil).toBeGreaterThan(Date.now());
});

it('does not turn a concurrent cloud read into permission to replace another device', async () => {
  const { props, saved } = setup();
  let release!: (value: Snapshot) => void;
  props.source.sync = jest.fn(
    () =>
      new Promise<Snapshot>((resolve) => {
        release = resolve;
      }),
  );
  await click('Sync');
  await click('Refresh from cloud');
  await click('‹ Train');
  await click('Start free workout');
  await act(async () =>
    release({ document: { ...emptyJournal(), weeklyGoal: 5 }, dirty: false, revision: 4 }),
  );
  expect(await screen.findByText(/Another device saved/)).toBeInTheDocument();
  expect(saved().revision).toBe(0);
  expect(saved().document.draft).toBeDefined();
  await click('Sync pending');
  expect(await screen.findByRole('button', { name: 'Keep cloud copy' })).toBeInTheDocument();
});

it('does not overwrite local work when an old request returns after navigation', async () => {
  const { props, saved, view } = setup();
  let release!: (value: Snapshot) => void;
  props.source.sync = jest.fn(
    () =>
      new Promise<Snapshot>((resolve) => {
        release = resolve;
      }),
  );
  await click('Sync');
  await click('Refresh from cloud');
  view.unmount();
  render(<Training {...props} />);
  await click('Start free workout');
  await act(async () => release({ document: emptyJournal(), dirty: false, revision: 2 }));
  expect(saved().document.draft?.name).toBe('Free workout');
  expect(saved().dirty).toBe(true);
});

it('waits for a previous screen to finish writing before reading the same journal', async () => {
  let release!: () => void;
  let json: string | null = null;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const store = {
    getItem: jest.fn(async () => json),
    setItem: async (_key: string, value: string) => {
      await pending;
      json = value;
    },
  };
  const who = { member: 'test-member', gym: 'test-gym', club: 'Club' };
  const client = {} as Parameters<typeof connect>[0];
  const latest = { revision: 1, document: { ...emptyJournal(), weeklyGoal: 4 }, dirty: true };
  const write = connect(client, who, store).save(latest);
  const read = connect(client, who, store).local();
  await Promise.resolve();
  expect(store.getItem).not.toHaveBeenCalled();
  release();
  await write;
  expect(await read).toEqual(latest);
});
