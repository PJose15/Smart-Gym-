'use client';

import { StationScanner } from './StationScanner';
import { ink } from '../../../signature/community';
import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOfflineSync } from '@/lib/hooks/useOfflineSync';
import { discardPendingSet, getPendingSets } from '@/lib/stores/offlineQueueStore';
import { useMember } from '@/lib/contexts/MemberContext';
import { createClient } from '@/lib/supabase/client';
import { Training } from '../../../signature/Training';
import { connect } from '../../../signature/data';
import { sections, type Kit, type Destination } from '../../../signature/kit';
import styles from './TrainingWorkspace.module.css';

const kit: Kit = {
  Scanner: StationScanner,
  Brand: ({ club: c, full }) => (
    <div
      style={{
        borderLeft: '5px solid ' + c.color,
        borderRadius: 10,
        background: c.background,
        padding: full ? 20 : 10,
        color: ink(c.background),
        overflowWrap: 'anywhere',
      }}
    >
      {full && c.logo?.startsWith('https://') && (
        <img
          src={c.logo}
          width={60}
          height={60}
          alt=""
          referrerPolicy="no-referrer"
          style={{ objectFit: 'contain' }}
        />
      )}
      <div style={{ fontWeight: 700, fontSize: full ? 26 : 14 }}>
        {c.name}
        {c.clubOnly ? '' : ' × Nexera'}
      </div>
      {full && (
        <>
          {c.headline && <p>{c.headline}</p>}
          {c.opens && c.closes && (
            <small>
              {c.opens.slice(0, 5)} — {c.closes.slice(0, 5)}
            </small>
          )}
        </>
      )}
    </div>
  ),
  Meter: ({ fraction }) => (
    <div style={{ background: '#332731', height: 8, borderRadius: 5 }}>
      <div
        style={{ background: '#ff7189', height: 8, borderRadius: 5, width: fraction * 100 + '%' }}
      />
    </div>
  ),
  Box: ({ kind = 'stack', children }) => <div className={styles[kind]}>{children}</div>,
  T: ({ kind = 'body', children, large }) => {
    const Tag = kind === 'title' ? 'h2' : kind === 'sub' ? 'h3' : 'p';
    return (
      <Tag
        style={
          large
            ? {
                fontSize: kind === 'title' ? 48 : kind === 'stat' ? 34 : kind === 'sub' ? 26 : 20,
                lineHeight: 1.45,
              }
            : undefined
        }
        role={kind === 'notice' ? 'status' : undefined}
        className={styles[kind]}
      >
        {children}
      </Tag>
    );
  },
  Button: ({ onPress, children, primary, active, disabled, large }) => (
    <button
      type="button"
      style={large ? { fontSize: 19 } : undefined}
      aria-pressed={active}
      disabled={disabled}
      onClick={onPress}
      className={primary ? styles.primary : active ? styles.active : styles.button}
    >
      {children}
    </button>
  ),
  Field: ({ label, value, onChange, placeholder, numeric, multi, large }) => (
    <label className={styles.field} style={large ? { fontSize: 19 } : undefined}>
      {label}
      {multi ? (
        <textarea
          style={large ? { fontSize: 21 } : undefined}
          rows={4}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          style={large ? { fontSize: 21 } : undefined}
          inputMode={numeric ? 'decimal' : undefined}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  ),
};
const routes: Record<Destination, string> = {
  program: '/program',
  coaching: '/check-ins',
  community: '/feed',
  challenges: '/gym/challenges',
  league: '/gym/leaderboard',
  progress: '/progress',
  recovery: '/readiness',
  profile: '/profile',
  settings: '/profile/settings',
  scan: '/program/equipment',
  alerts: '/check-ins/alerts',
  gym: '/gym',
};
const storage = {
  getItem: async (key: string) => window.localStorage.getItem(key),
  setItem: async (key: string, value: string) => window.localStorage.setItem(key, value),
};
export function TrainingWorkspace({ view }: { view?: string }) {
  const { member, gym, weightUnit } = useMember();
  const router = useRouter();
  const { syncPending } = useOfflineSync(member?.id, member?.gym_id);
  const [notice, status] = useState('');
  const source = useMemo(
    () =>
      member
        ? connect(
            createClient(),
            { member: member.id, gym: member.gym_id, club: gym?.name || 'Nexera' },
            storage,
          )
        : null,
    [member, gym],
  );
  const initial =
    sections.find((s) => s.toLowerCase() === view?.toLowerCase()) ||
    (view === 'program' ? 'Program' : 'Train');
  async function share(text: string) {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        status('Summary copied to clipboard.');
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') status('Sharing is unavailable in this browser.');
    }
  }
  if (!source) return null;
  return (
    <div className={styles.workspace}>
      {notice && <p role="status">{notice}</p>}
      <Training
        key={source.who.member + source.who.gym}
        kit={kit}
        source={source}
        conversation={(url, body) =>
          fetch(
            url,
            body
              ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }
              : { cache: 'no-store' },
          )
        }
        queued={async () =>
          (await getPendingSets())
            .filter((q) => q.member_id === source.who.member && q.gym_id === source.who.gym)
            .map((q) => ({
              id: q.id,
              machine: q.machine_id,
              date: q.session_date,
              load: q.set.weight_lbs,
              reps: q.set.reps,
            }))
        }
        replay={syncPending}
        discardPending={(id) => discardPendingSet(id, source.who.member, source.who.gym)}
        pending={async (date) =>
          (await getPendingSets()).some(
            (q) =>
              q.member_id === source.who.member &&
              q.gym_id === source.who.gym &&
              q.session_date === date,
          )
        }
        initial={initial}
        unit={weightUnit}
        scroll={() => window.scrollTo(0, 0)}
        open={(to) => router.push(routes[to])}
        station={(slug) => router.push('/m/' + encodeURIComponent(slug))}
        share={(text) => void share(text)}
      />
    </div>
  );
}
