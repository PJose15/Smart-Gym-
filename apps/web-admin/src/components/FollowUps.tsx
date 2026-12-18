'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { localDate } from '../../../../packages/utils/src/trainingJournal';

type Reminder = {
  member_id: string;
  assigned_to: string;
  resolved: boolean;
  due: string;
  members?: { display_name: string; user_id: string };
};
type Inbox = {
  owner: boolean;
  self: string;
  rows: Reminder[];
  people: { user_id: string; users?: { display_name: string } }[];
};
export function FollowUps({ member, name }: { member?: string; name?: string }) {
  const [show, open] = useState(false),
    [data, load] = useState<Inbox>(),
    [due, date] = useState(localDate()),
    [who, assign] = useState(''),
    [message, report] = useState(''),
    [busy, wait] = useState(false),
    [version, reload] = useState(0);
  useEffect(() => {
    let active = true;
    if (show)
      fetch('/api/staff/followups', { cache: 'no-store' })
        .then(async (res) => {
          if (!res.ok) throw Error();
          const box: Inbox = await res.json();
          if (!active) return;
          load(box);
          const item = box.rows.find((r) => r.member_id === member);
          assign(item?.assigned_to || box.self);
          date(item?.due || localDate());
        })
        .catch(() => {
          if (active) report('Unable to load reminders. Close and try again.');
        });
    return () => {
      active = false;
    };
  }, [member, show, version]);
  async function save({ member_id, assigned_to, due, resolved }: Reminder) {
    wait(true);
    report('');
    try {
      const res = await fetch('/api/staff/followups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ member_id, assigned_to, due, resolved }),
      });
      if (!res.ok) throw Error();
      report('Internal reminder saved. No member message sent.');
      reload((n) => n + 1);
    } catch {
      report('Reminder unavailable. Check the assignment and retry.');
    } finally {
      wait(false);
    }
  }
  return (
    <section style={{ padding: '8px 0', overflowWrap: 'anywhere' }}>
      <button
        className="signature-control"
        aria-expanded={show}
        onClick={() => {
          open(!show);
          report('');
        }}
      >
        {member ? 'Follow up with ' + name : 'Staff reminders'}
      </button>
      {show && (
        <>
          {message && <p role="status">{message}</p>}
          {!data && !message && <p>Loading…</p>}
          {data && member && data.owner && (
            <div className="signature-shortcuts">
              <label>
                Assigned to{' '}
                <select value={who} onChange={(e) => assign(e.target.value)}>
                  {data.people.map((p) => (
                    <option key={p.user_id} value={p.user_id}>
                      {p.users?.display_name || 'Staff'}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Due <input type="date" value={due} onChange={(e) => date(e.target.value)} />
              </label>
              <button
                disabled={busy || !due || !who}
                onClick={() =>
                  void save({ member_id: member, due, assigned_to: who, resolved: false })
                }
              >
                Save internal reminder
              </button>
            </div>
          )}
          {data && !data.rows.length && !member && <p>No reminders yet.</p>}
          {data?.rows
            .filter((r) => !member || member === r.member_id)
            .map((r) => (
              <div key={r.member_id} className="signature-shortcuts">
                <strong>
                  {r.members?.display_name} · {r.due} ·{' '}
                  {r.resolved ? 'Done' : r.due < localDate() ? 'Overdue' : 'Open'}
                </strong>
                <span>
                  {data.people.find((p) => p.user_id === r.assigned_to)?.users?.display_name}
                </span>
                {(data.owner ? r.members?.user_id : true) && (
                  <Link
                    href={
                      data.owner
                        ? '/members/' + r.members?.user_id
                        : '/trainer/members/' + r.member_id
                    }
                  >
                    View record
                  </Link>
                )}
                <button disabled={busy} onClick={() => void save({ ...r, resolved: !r.resolved })}>
                  {r.resolved ? 'Reopen' : 'Mark done'}
                </button>
              </div>
            ))}
        </>
      )}
    </section>
  );
}
