'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getPendingSets } from '@/lib/stores/offlineQueueStore';
import { useMember } from '@/lib/contexts/MemberContext';
import { createClient } from '@/lib/supabase/client';
import { Training } from '../../../signature/Training';
import { connect } from '../../../signature/data';
import { sections, type Kit, type Destination } from '../../../signature/kit';
import styles from './TrainingWorkspace.module.css';

const kit: Kit = {
  Box: ({ kind = 'stack', children }) => <div className={styles[kind]}>{children}</div>,
  T: ({ kind = 'body', children }) => {
    const Tag = kind === 'title' ? 'h2' : kind === 'sub' ? 'h3' : 'p';
    return (
      <Tag role={kind === 'notice' ? 'status' : undefined} className={styles[kind]}>
        {children}
      </Tag>
    );
  },
  Button: ({ onPress, children, primary, active, disabled }) => (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onPress}
      className={primary ? styles.primary : active ? styles.active : styles.button}
    >
      {children}
    </button>
  ),
  Field: ({ label, value, onChange, placeholder, numeric, multi }) => (
    <label className={styles.field}>
      {label}
      {multi ? (
        <textarea
          rows={4}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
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
