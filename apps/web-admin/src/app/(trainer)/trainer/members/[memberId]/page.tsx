'use client';

import { useEffect, useState, CSSProperties } from 'react';
import { useParams } from 'next/navigation';
import { MemberOverviewTab } from '@/components/trainer/MemberOverviewTab';
import { MemberSessionsTab } from '@/components/trainer/MemberSessionsTab';
import { MemberProgramTab } from '@/components/trainer/MemberProgramTab';
import { MemberNotesTab } from '@/components/trainer/MemberNotesTab';
import { MemberMessagesTab } from '@/components/trainer/MemberMessagesTab';

const tabs = ['Overview', 'Sessions', 'Program', 'Notes', 'Messages'] as const;
type Tab = (typeof tabs)[number];

const tabBarStyle: CSSProperties = {
  display: 'flex',
  gap: 'var(--space-1)',
  flexWrap: 'wrap',
  marginBottom: 'var(--space-6)',
  borderBottom: '1px solid var(--color-border-default)',
  paddingBottom: 0,
};

const tabStyle = (active: boolean): CSSProperties => ({
  padding: 'var(--space-3) var(--space-4)',
  fontSize: 'var(--text-sm)',
  fontWeight: active ? 500 : 400,
  color: active ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
  backgroundColor: 'transparent',
  border: 'none',
  borderBottom: active ? '2px solid var(--color-blue)' : '2px solid transparent',
  cursor: 'pointer',
  transition: 'color var(--duration-fast)',
  fontFamily: 'var(--font-sans)',
  minHeight: 'var(--tap-target-min)',
});

export default function TrainerMemberDetailPage() {
  const params = useParams();
  const memberId = params.memberId as string;
  const [record, show] = useState<{ member_name: string; member_id: string }>();
  useEffect(() => {
    let active = true;
    void fetch('/api/trainer/members/' + memberId, { cache: 'no-store' })
      .then(async (r) => {
        if (r.ok) {
          const data = await r.json();
          if (active) show({ member_name: data.member_name, member_id: memberId });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [memberId]);
  const [activeTab, setActiveTab] = useState<Tab>('Overview');

  return (
    <div key={memberId}>
      {record?.member_id === memberId && <h1>{record.member_name}</h1>}
      <div role="tablist" aria-label="Coaching journal" style={tabBarStyle}>
        {tabs.map((tab, i) => (
          <button
            type="button"
            role="tab"
            aria-controls="coach-panel"
            id={'coach-' + tab}
            tabIndex={activeTab === tab ? 0 : -1}
            aria-selected={activeTab === tab}
            onKeyDown={(e) => {
              const n = (
                {
                  ArrowLeft: (i + tabs.length - 1) % tabs.length,
                  ArrowRight: (i + 1) % tabs.length,
                  Home: 0,
                  End: tabs.length - 1,
                } as Record<string, number>
              )[e.key];
              if (n === undefined) return;
              e.preventDefault();
              setActiveTab(tabs[n]);
              document.getElementById('coach-' + tabs[n])?.focus();
            }}
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={tabStyle(activeTab === tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <section role="tabpanel" id="coach-panel" aria-labelledby={'coach-' + activeTab}>
        {activeTab === 'Overview' && <MemberOverviewTab memberId={memberId} />}
        {activeTab === 'Sessions' && <MemberSessionsTab memberId={memberId} />}
        {activeTab === 'Program' && <MemberProgramTab memberId={memberId} />}
        {activeTab === 'Notes' && <MemberNotesTab memberId={memberId} />}
        {activeTab === 'Messages' && <MemberMessagesTab memberId={memberId} />}
      </section>
    </div>
  );
}
