'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePushNotifications } from '@/lib/hooks/usePushNotifications';
import { useMember } from '@/lib/contexts/MemberContext';

type Item = { data?:{view?:string};id: string; title: string; body: string; read_at: string | null; created_at: string };
export default function Alerts() {
  const { member } = useMember();
  const { isSupported, isSubscribed, subscribe, unsubscribe } = usePushNotifications();
  const [saving, busy] = useState(false);
  async function togglePush() {
    if (!member) return;
    busy(true);
    report('');
    try {
      const key = 'nexera:push-disabled:' + member.id;
      if (isSubscribed) {
        localStorage.setItem(key, 'yes');
        await unsubscribe(member.id);
      } else {
        await subscribe(member.id, member.gym_id);
        if (Notification.permission === 'granted') localStorage.removeItem(key);
        else report('Notifications are off in your browser settings.');
      }
    } catch {
      report('Could not update browser notifications.');
    } finally {
      busy(false);
    }
  }
  const [items, setItems] = useState<Item[]>([]);
  const [cursor, page] = useState<string | null>(null);
  const [next, more] = useState<string | null>(null);
  const [tab, select] = useState<'New' | 'History'>('New');
  const [loading, wait] = useState(true);
  const [error, report] = useState('');
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!member) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ member_id: member.id });
    if (cursor) params.set('cursor', cursor);
    wait(true);
    report('');
    void fetch('/api/member/notifications?' + params, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const data = await res.json();
        if (controller.signal.aborted) return;
        more(data.next_cursor);
        setItems((previous) =>
          cursor
            ? [
                ...previous,
                ...data.notifications.filter((n: Item) => !previous.some((i) => i.id === n.id)),
              ]
            : data.notifications,
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) report('Could not load notifications.');
      })
      .finally(() => {
        if (!controller.signal.aborted) wait(false);
      });
    return () => controller.abort();
  }, [member, cursor, attempt]);
  async function mark(id: string) {
    try {
      const res = await fetch('/api/member/notifications/' + encodeURIComponent(id) + '/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ member_id: member?.id }),
      });
      if (!res.ok) throw Error();
      setItems((list) =>
        list.map((item) =>
          item.id === id ? { ...item, read_at: new Date().toISOString() } : item,
        ),
      );
      report('');
    } catch {
      report('Could not mark this notification as read.');
    }
  }
  const rows = items.filter((n) => tab === 'History' || !n.read_at);
  return (
    <section style={{ padding: 18 }}>
      <h1 style={{ fontFamily: 'var(--font-serif)' }}>Notifications</h1>
      <div className="signature-shortcuts">
        <button aria-pressed={tab === 'New'} onClick={() => select('New')}>
          New
        </button>
        <button aria-pressed={tab === 'History'} onClick={() => select('History')}>
          History
        </button>
        <Link href="/program/train?view=You">Reminders</Link>
        {isSupported && process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && (
          <button disabled={saving} aria-pressed={isSubscribed} onClick={() => void togglePush()}>
            {isSubscribed ? 'Disable browser alerts' : 'Enable browser alerts'}
          </button>
        )}
      </div>
      {error && (
        <p role="alert">
          {error}{' '}
          <button className="signature-control" onClick={() => retry((v) => v + 1)}>
            Retry
          </button>
        </p>
      )}
      {rows.map((n) => (
        <article
          key={n.id}
          style={{ padding: 16, marginBottom: 12, background: 'var(--bg-card)', borderRadius: 18 }}
        >
          <time dateTime={n.created_at}>{new Date(n.created_at).toLocaleString()}</time>
          <h2>{n.title}</h2>
          <p>{n.body}</p>
          {(n.data?.view==="Week"||n.data?.view==="Agenda")&&<Link href={"/program/train?view="+n.data.view}>{n.data.view}</Link>}
          {!n.read_at && (
            <button className="signature-control" onClick={() => void mark(n.id)}>
              Mark read
            </button>
          )}
        </article>
      ))}
      {loading ? (
        <p role="status">Loading updates…</p>
      ) : (
        !error &&
        !rows.length && <p>{next ? 'No new updates in this group.' : 'You’re caught up.'}</p>
      )}
      {next && !loading && (
        <button className="signature-control" onClick={() => page(next)}>
          Load earlier updates
        </button>
      )}
    </section>
  );
}
