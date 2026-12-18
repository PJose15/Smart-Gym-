'use client';

import { useEffect, useState, CSSProperties } from 'react';
import Link from 'next/link';
import type { TrainerMemberListItem } from '@nexera/types';
import { MemberAvatar } from '@/components/ui/MemberAvatar';
import { TrainerMemberSkeleton } from '@/components/skeletons';

const searchStyle: CSSProperties = {
  width: '100%',
  maxWidth: 360,
  padding: 'var(--space-3) var(--space-4)',
  backgroundColor: 'var(--color-bg-elevated)',
  border: '1px solid var(--color-border-default)',
  borderRadius: 'var(--radius-md)',
  color: 'var(--color-text-primary)',
  fontSize: 'var(--text-sm)',
  outline: 'none',
  marginBottom: 'var(--space-5)',
  fontFamily: 'var(--font-sans)',
};

const cardStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-4)',
  backgroundColor: 'var(--color-bg-raised)',
  borderRadius: 'var(--radius-lg)',
  padding: 'var(--space-4) var(--space-5)',
  textDecoration: 'none',
  color: 'var(--color-text-primary)',
  transition: 'background-color var(--duration-fast)',
  border: '1px solid var(--color-border-subtle)',
};

const statusColors: Record<string, string> = {
  active: 'var(--color-green)',
  at_risk: 'var(--color-red)',
  inactive: 'var(--color-text-muted)',
};

export default function TrainerMembersPage() {
  const [members, setMembers] = useState<TrainerMemberListItem[]>([]);
  const [search, setSearch] = useState('');
  const [status, filter] = useState('');
  const [preview, select] = useState('');
  const [order,sort]=useState('name');
  const [ready,restore]=useState(false);
  useEffect(()=>{
    try{const q=new URLSearchParams(window.location.hash.slice(1));setSearch(q.get('q')||'');filter(q.get('status')||'');select(q.get('client')||'');sort(q.get('sort')||'name')}finally{restore(true)}
  },[]);
  useEffect(()=>{if(ready)window.history.replaceState(window.history.state,'','#'+new URLSearchParams({q:search,status,client:preview,sort:order}).toString())},[ready,search,status,preview,order]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/trainer/members')
      .then((r) => {
        if (!r.ok) throw new Error('Failed');
        return r.json();
      })
      .then((d) => { setMembers(d); setLoading(false); })
      .catch(() => { setError('Failed to load members.'); setLoading(false); });
  }, []);

  const filtered = members.filter((m) =>
    (!status || m.status===status) && m.member_name.toLowerCase().includes(search.toLowerCase())
  ).sort((a,b)=>order==='name'?a.member_name.localeCompare(b.member_name):order==='sessions'?b.total_sessions-a.total_sessions:(a.last_session_date||'').localeCompare(b.last_session_date||''));

  const client = filtered.find(m=>m.member_id===preview) || filtered[0];
  if (loading) return <TrainerMemberSkeleton />;
  if (error) return <p style={{ color: 'var(--color-red-light)' }}>{error}</p>;

  return (
    <div>
      <h1 style={{ margin: '0 0 var(--space-5)', fontSize: 'var(--text-xl)', fontWeight: 500, fontFamily: 'var(--font-sans)', letterSpacing: 'var(--tracking-tight)' }}>Client portfolio ({filtered.length})</h1>

      <input
        type="text"
        aria-label="Search clients"
        placeholder="Search clients..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={searchStyle}
      />

      <label>Sort by <select value={order} onChange={e=>sort(e.target.value)}><option value="name">Name</option><option value="oldest">Longest since visit</option><option value="sessions">Session count</option></select></label>
      <div className="signature-shortcuts">
        {['','active','at_risk','inactive'].map(value=><button key={value} aria-pressed={value===status} onClick={()=>filter(value)}>{value.replace('_',' ')||'All clients'}</button>)}
      </div>
      <div className="signature-split">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {filtered.map((m) => (
          <button type="button" key={m.member_id} aria-pressed={client?.member_id===m.member_id} onClick={()=>select(m.member_id)} style={{...cardStyle,cursor:'pointer',textAlign:'left',borderColor:client?.member_id===m.member_id?'#ff627a':'var(--border-default)'}}>
            <MemberAvatar
              src={m.avatar_url}
              name={m.member_name}
              size="medium"
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 500, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>{m.member_name}</div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}>
                {m.total_sessions} sessions · {m.current_streak}d streak
                {m.has_program && ' · Has program'}
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <span style={{
                display: 'inline-block',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                fontSize: 'var(--text-xs)',
                fontWeight: 500,
                backgroundColor: 'var(--bg-card)',
                color: statusColors[m.status],
              }}>
                {m.status.replace('_', ' ')}
              </span>
              {m.last_session_date && (
                <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)', marginTop: 'var(--space-1)' }}>
                  Last: {new Date(m.last_session_date).toLocaleDateString()}
                </div>
              )}
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>No members found.</p>
        )}
      </div>
      {client && <section aria-live="polite" className="signature-record">
        <MemberAvatar src={client.avatar_url} name={client.member_name} size="medium"/>
        <h2>{client.member_name}</h2>
        <p>{client.total_sessions} sessions · {client.current_streak} day streak</p>
        <p>{client.has_program?'Active program':'No program assigned'}</p>
        {client.last_session_date && <p>Last session · {client.last_session_date}</p>}
        <div className="signature-shortcuts">
          <Link href={'/trainer/members/'+client.member_id}>Open coaching journal</Link>
          <Link href={'/trainer/messages/'+client.member_id}>Message</Link>
        </div>
      </section>}
      </div>
    </div>
  );
}
