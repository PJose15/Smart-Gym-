'use client';

import { useEffect, useRef, useState, CSSProperties } from 'react';
import { supabase } from '@/lib/supabase';
import { useStaffAuth } from '@/lib/useStaffAuth';
import { PageHeader } from '../components/PageHeader';
import { AnimatedPage } from '../components/AnimatedPage';

// â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface DraftRow {
  id: string;
  gym_id: string;
  trainer_profile_id: string;
  member_profile_id: string;
  workout_id: string | null;
  period_start: string | null;
  period_end: string | null;
  draft_title: string;
  draft_body: string;
  confidence: number;
  signals: Record<string, unknown> | null;
  status: string;
  created_at: string;
  updated_at: string;
  member_profile?: { display_name: string } | null;
}

// â”€â”€â”€ Styles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const filterBarStyle: CSSProperties = {
  display: 'flex',
  gap: 12,
  marginBottom: 20,
  alignItems: 'center',
};

const filterSelectStyle: CSSProperties = {
  padding: '6px 12px',
  fontSize: 13,
  border: '1px solid var(--color-border-default)',
  borderRadius: 6,
  outline: 'none',
  backgroundColor: 'var(--color-bg-elevated)',
  color: 'var(--color-text-primary)',
};

const cardGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))',
  gap: 16,
};

const cardStyle: CSSProperties = {
  backgroundColor: 'var(--color-bg-raised)',
  borderRadius: 10,
  padding: '20px',
  border: '1px solid var(--color-border-subtle)',
  cursor: 'pointer',
  transition: 'box-shadow 0.2s',
};

const cardTitleStyle: CSSProperties = {
  fontSize: 16,
  fontWeight: 600,
  color: 'var(--color-text-primary)',
  marginBottom: 6,
};

const memberNameStyle: CSSProperties = {
  fontSize: 13,
  color: 'var(--color-text-secondary)',
  marginBottom: 8,
};

const bodyPreviewStyle: CSSProperties = {
  fontSize: 13,
  color: 'var(--color-text-muted)',
  lineHeight: 1.5,
  marginBottom: 12,
  maxHeight: 60,
  overflow: 'hidden',
};

const chipRowStyle: CSSProperties = {
  display: 'flex',
  gap: 6,
  flexWrap: 'wrap',
  marginBottom: 12,
};

const chipStyle: CSSProperties = {
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 10,
  fontSize: 11,
  fontWeight: 600,
};

const actionsRowStyle: CSSProperties = {
  display: 'flex',
  gap: 8,
  marginTop: 8,
};

const sendBtnStyle: CSSProperties = {
  padding: '6px 16px',
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--color-text-primary)',
  backgroundColor: 'var(--color-blue)',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
};

const discardBtnStyle: CSSProperties = {
  padding: '6px 16px',
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--color-red)',
  backgroundColor: 'transparent',
  border: '1px solid var(--color-red)',
  borderRadius: 6,
  cursor: 'pointer',
};

const modalOverlayStyle: CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.4)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalStyle: CSSProperties = {
  backgroundColor: 'var(--color-bg-elevated)',
  borderRadius: 12,
  padding: 32,
  width: '90%',
  maxWidth: 640,
  maxHeight: '85vh',
  overflowY: 'auto',
};

const textareaStyle: CSSProperties = {
  width: '100%',
  minHeight: 160,
  padding: '10px 12px',
  fontSize: 14,
  border: '1px solid var(--color-border-default)',
  borderRadius: 6,
  fontFamily: 'inherit',
  resize: 'vertical',
  boxSizing: 'border-box',
  backgroundColor: 'var(--color-bg-highest)',
  color: 'var(--color-text-primary)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  fontSize: 14,
  border: '1px solid var(--color-border-default)',
  borderRadius: 6,
  boxSizing: 'border-box',
  marginBottom: 12,
  backgroundColor: 'var(--color-bg-highest)',
  color: 'var(--color-text-primary)',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--color-text-primary)',
  marginBottom: 6,
};

const signalsPanelStyle: CSSProperties = {
  backgroundColor: 'var(--color-bg-highest)',
  borderRadius: 8,
  padding: '14px 16px',
  marginBottom: 16,
  fontSize: 13,
  color: 'var(--color-text-muted)',
};

const confidenceBadgeStyle = (confidence: number): CSSProperties => ({
  ...chipStyle,
  backgroundColor: confidence >= 0.7 ? 'var(--color-green-subtle)' : confidence >= 0.5 ? 'var(--color-gold-subtle)' : 'var(--color-red-subtle)',
  color: confidence >= 0.7 ? 'var(--color-green)' : confidence >= 0.5 ? 'var(--color-gold)' : 'var(--color-red)',
});

const emptyStyle: CSSProperties = {
  padding: 40,
  textAlign: 'center',
  color: 'var(--color-text-muted)',
  fontSize: 15,
};

const loadingStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  padding: '60px 0',
};

const errorStyle: CSSProperties = {
  backgroundColor: 'var(--color-red-subtle)',
  color: 'var(--color-red)',
  padding: '14px 18px',
  borderRadius: 8,
  fontSize: 14,
  marginBottom: 16,
};

const statsStripStyle: CSSProperties = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
  marginBottom: 16,
};

const statsChipStyle: CSSProperties = {
  display: 'inline-block',
  padding: '4px 12px',
  borderRadius: 14,
  fontSize: 12,
  fontWeight: 600,
  backgroundColor: 'var(--color-bg-highest)',
  color: 'var(--color-text-muted)',
};

// â”€â”€â”€ Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export default function CopilotInboxPage() {
  const { authed } = useStaffAuth();
  const [drafts, setDrafts] = useState<DraftRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('pending');
  const [selectedDraft, setSelectedDraft] = useState<DraftRow | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [opening,style]=useState('');
  const [closing,sign]=useState('');
  const [voiceMessage,notice]=useState('');
  const [preview,showPreview]=useState(false);
  const voiceKey=(draft:DraftRow)=>'coach:voice:'+draft.gym_id+':'+draft.trainer_profile_id;
  const [sending, setSending] = useState(false);
  const [featureEnabled, setFeatureEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    if (authed) checkFeatureFlag();
  }, [authed]);

  // Monotonic fetch id â€” guards against a slow earlier response for a
  // previous filter overwriting the results of a newer one.
  const fetchSeqRef = useRef(0);

  useEffect(() => {
    if (featureEnabled) fetchDrafts();
  }, [featureEnabled, filterStatus]);

  async function checkFeatureFlag() {
    const { data } = await supabase
      .from('feature_flags')
      .select('is_enabled')
      .eq('flag_key', 'ai_trainer_copilot')
      .maybeSingle();
    setFeatureEnabled(data?.is_enabled ?? false);
    setLoading(false);
  }

  async function fetchDrafts() {
    const seq = ++fetchSeqRef.current;
    setLoading(true);
    try {
      let query = supabase
        .from('coach_note_drafts')
        .select('*, member_profile:member_profile_id(display_name)')
        .order('created_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data, error: fetchError } = await query;
      if (seq !== fetchSeqRef.current) return; // stale response â€” a newer fetch is in flight
      if (fetchError) { setError(fetchError.message); return; }
      setDrafts((data as unknown as DraftRow[]) ?? []);
    } catch (err: unknown) {
      if (seq !== fetchSeqRef.current) return;
      setError(err instanceof Error ? err.message : 'Failed to load drafts');
    } finally {
      if (seq === fetchSeqRef.current) setLoading(false);
    }
  }

  function openDraft(draft: DraftRow) {
    notice('');showPreview(false);style('');sign('');
    try{const saved=JSON.parse(localStorage.getItem(voiceKey(draft))||'{}');style(saved.opening||'');sign(saved.closing||'')}catch{notice('Voice presets unavailable on this device.')}
    setSelectedDraft(draft);
    setEditTitle(draft.draft_title);
    setEditBody(draft.draft_body);
  }

  function closeDraft() {
    setSelectedDraft(null);
    setEditTitle('');
    setEditBody('');
  }

  async function handleApproveAndSend() {
    if (selectedDraft?.status!=='approved'||sending) return;

    // Validation â€” never send an empty note
    const title = editTitle.trim();
    const body = editBody.trim();
    if (!title || !body) {
      setError('Title and body are required before sending.');
      return;
    }

    if (!window.confirm(`Send this coach note to ${selectedDraft.member_profile?.display_name ?? 'the member'}?`)) {
      return;
    }

    setSending(true);
    setError(null);

    try {
      const {error:sendErr}=await supabase.rpc('send_reviewed_note',{p_draft:selectedDraft.id,p_version:selectedDraft.updated_at,p_title:title,p_body:body});
      if(sendErr){setError(sendErr.message);notice(sendErr.message+' Refresh or reopen before retrying.');return}
      closeDraft();
      fetchDrafts();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send note');
    } finally {
      setSending(false);
    }
  }

  async function review(draft:DraftRow,next:'approved'|'pending'|'discarded'){
    if(sending)return;
    const p_title=selectedDraft?.id===draft.id?editTitle.trim():draft.draft_title;
    const p_body=selectedDraft?.id===draft.id?editBody.trim():draft.draft_body;
    if(!p_title||!p_body){notice('Complete both fields before review.');return}
    if(next==='discarded'&&!window.confirm('Skip this draft? No message will be sent.'))return;
    setSending(true);
    try{
      const {error:problem}=await supabase.rpc('review_note',{p_draft:draft.id,p_version:draft.updated_at,p_next:next,p_title,p_body});
      if(problem){notice(problem.message);setError(problem.message);return}
      closeDraft();setFilterStatus(next);if(next===filterStatus)void fetchDrafts();
    }finally{setSending(false)}
  }

  // Feature flag gate
  if (featureEnabled === false) {
    return (
      <div style={{ padding: 24 }}>
        <PageHeader title="Co-Pilot" description="Trainer Co-Pilot is not enabled for your gym." />
        <p style={emptyStyle}>Contact your gym owner to enable the <strong>ai_trainer_copilot</strong> feature flag.</p>
      </div>
    );
  }

  if (loading && featureEnabled === null) {
    return (
      <div style={{ padding: 24 }}>
        <PageHeader title="Co-Pilot" description="AI-assisted coach note drafts" />
        <div style={loadingStyle}><div className="spinner-enhanced" /></div>
      </div>
    );
  }

  const signalsDisplay = (signals: Record<string, unknown> | null) => {
    if (!signals) return null;
    const items: string[] = [];
    if (signals.total_sets) items.push(`${signals.total_sets} sets`);
    if (signals.total_volume_lbs) items.push(`${Math.round(signals.total_volume_lbs as number)} lbs vol`);
    else if (signals.total_volume_kg) items.push(`${Math.round(signals.total_volume_kg as number)} kg vol`); // legacy drafts
    if (signals.workouts_in_period) items.push(`${signals.workouts_in_period} workouts`);
    if (Array.isArray(signals.prs) && signals.prs.length > 0) items.push(`${signals.prs.length} PR${signals.prs.length > 1 ? 's' : ''}`);
    if (Array.isArray(signals.guardrails) && signals.guardrails.length > 0) items.push(`${signals.guardrails.length} guardrail${signals.guardrails.length > 1 ? 's' : ''}`);
    return items;
  };

  return (
    <AnimatedPage>
      <div style={{ padding: 24 }}>
        <PageHeader title="Co-Pilot Inbox" description="Review, edit, and send AI-generated coach note drafts to your members." />

        {error && <div style={errorStyle}>{error}</div>}

        {/* Stats strip */}
        {!loading && drafts.length > 0 && (() => {
          const pendingCount = drafts.filter((d) => d.status === 'pending').length;
          const sentCount = drafts.filter((d) => d.status === 'sent').length;
          const discardedCount = drafts.filter((d) => d.status === 'discarded').length;
          const avgConfidence = drafts.length > 0
            ? Math.round(drafts.reduce((s, d) => s + d.confidence, 0) / drafts.length * 100)
            : 0;
          const uniqueMembers = new Set(drafts.map((d) => d.member_profile_id)).size;
          return (
            <div style={statsStripStyle}>
              <span style={statsChipStyle}>{drafts.length} draft{drafts.length !== 1 ? 's' : ''}</span>
              {pendingCount > 0 && <span style={{ ...statsChipStyle, backgroundColor: 'var(--color-gold-subtle)', color: 'var(--color-gold)' }}>{pendingCount} pending</span>}
              {sentCount > 0 && <span style={{ ...statsChipStyle, backgroundColor: 'var(--color-green-subtle)', color: 'var(--color-green)' }}>{sentCount} sent</span>}
              {discardedCount > 0 && <span style={statsChipStyle}>{discardedCount} discarded</span>}
              <span style={statsChipStyle}>{avgConfidence}% avg confidence</span>
              <span style={statsChipStyle}>{uniqueMembers} member{uniqueMembers !== 1 ? 's' : ''}</span>
            </div>
          );
        })()}

        <div style={filterBarStyle}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-muted)' }}>Status:</label>
          <select
            style={filterSelectStyle}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="pending">Pending</option><option value="approved">Outbox · approved</option>
            <option value="sent">Sent</option>
            <option value="discarded">Discarded</option>
            <option value="all">All</option>
          </select>
        </div>

        {loading ? (
          <div style={loadingStyle}><div className="spinner-enhanced" /></div>
        ) : drafts.length === 0 ? (
          <p style={emptyStyle}>No drafts found. Drafts are generated when members complete workouts.</p>
        ) : (
          <div style={cardGridStyle}>
            {drafts.map((draft) => {
              const chips = signalsDisplay(draft.signals);
              return (
                <div
                  key={draft.id}
                  style={cardStyle}
                  className="section-glow"
                  role="button"
                  tabIndex={0}
                  aria-label={`Open draft: ${draft.draft_title}`}
                  onClick={() => openDraft(draft)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDraft(draft); }
                  }}
                >
                  <div style={cardTitleStyle}>{draft.draft_title}</div>
                  <div style={memberNameStyle}>
                    {draft.member_profile?.display_name ?? 'Member'}
                    {' Â· '}
                    {new Date(draft.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div style={bodyPreviewStyle}>{draft.draft_body}</div>
                  <div style={chipRowStyle}>
                    <span style={confidenceBadgeStyle(draft.confidence)}>
                      {Math.round(draft.confidence * 100)}% confidence
                    </span>
                    {chips?.map((c, i) => (
                      <span key={i} style={{ ...chipStyle, backgroundColor: 'var(--color-blue-subtle)', color: 'var(--color-blue)' }}>{c}</span>
                    ))}
                  </div>
                  {draft.status === 'pending' && (
                    <div style={actionsRowStyle}>
                      <button
                        style={sendBtnStyle}
                        className="btn-primary"
                        onClick={(e) => { e.stopPropagation(); openDraft(draft); }}
                      >
                        Review draft
                      </button>
                      <button
                        style={discardBtnStyle}
                        className="btn-danger"
                        onClick={(e) => { e.stopPropagation(); void review(draft,'discarded'); }}
                      >
                        Discard
                      </button>
                    </div>
                  )}
                  {draft.status !== 'pending' && (
                    <span style={{
                      ...chipStyle,
                      backgroundColor: draft.status === 'sent' ? 'var(--color-green-subtle)' : 'var(--color-bg-highest)',
                      color: draft.status === 'sent' ? 'var(--color-green)' : 'var(--color-text-muted)',
                    }}>
                      {draft.status}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* â”€â”€ Draft Editor Modal â”€â”€ */}
        {selectedDraft && (
          <div
            style={modalOverlayStyle}
            onClick={closeDraft}
            onKeyDown={(e) => { if (e.key === 'Escape') closeDraft(); }}
          >
            <div
              style={modalStyle}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="copilot-draft-modal-title"
            >
              <h2 id="copilot-draft-modal-title" style={{ fontSize: 20, fontWeight: 600, marginTop: 0, marginBottom: 16, color: 'var(--color-text-primary)' }}>
                Edit Draft
              </h2>

              {/* Signals panel */}
              <div style={signalsPanelStyle}>
                <strong>Signals used:</strong>
                <div style={{ marginTop: 6 }}>
                  {selectedDraft.signals && Object.entries(selectedDraft.signals).map(([key, val]) => {
                    if (val === null || val === undefined || (Array.isArray(val) && val.length === 0)) return null;
                    const display = Array.isArray(val) ? JSON.stringify(val) : String(val);
                    return (
                      <div key={key} style={{ marginBottom: 2 }}>
                        <strong>{key}:</strong> {display}
                      </div>
                    );
                  })}
                </div>
              </div>

              <label style={labelStyle} htmlFor="copilot-draft-title">Title</label>
              <input
                readOnly={selectedDraft.status!=='pending'} id="copilot-draft-title"
                style={inputStyle}
                value={editTitle}
                autoFocus
                onChange={(e) => setEditTitle(e.target.value)}
              />

              <p>To {selectedDraft.member_profile?.display_name||'Member'} · {selectedDraft.status}</p>
              {selectedDraft.status==='pending'&&<details style={{marginBottom:16}}>
                <summary style={{cursor:'pointer',padding:'12px 0'}}>Personalize the draft</summary>
                <p>Choose an opening and sign-off. Use {'{name}'} for the member’s first name.</p>
                <div className="signature-shortcuts">
                  {['Hi {name},','Great work, {name}.','How did training feel, {name}?','Hola {name},'].map(v=><button type="button" key={v} onClick={()=>style(v)}>{v}</button>)}
                </div>
                <label>Opening<input style={inputStyle} maxLength={140} value={opening} onChange={e=>style(e.target.value)}/></label>
                <label>Sign-off<input style={inputStyle} maxLength={140} value={closing} onChange={e=>sign(e.target.value)}/></label>
                <div className="signature-shortcuts">
                 <button onClick={()=>{try{localStorage.setItem(voiceKey(selectedDraft),JSON.stringify({opening,closing}));notice('Voice saved on this device.')}catch{notice('Could not save your preset.')}}}>Save voice</button>
                 <button onClick={()=>showPreview(true)}>Compare with draft</button>
                 <button onClick={()=>{setEditBody(selectedDraft.draft_body);showPreview(false)}}>Restore original</button>
                </div>
                {preview&&(()=>{
                  const name=selectedDraft.member_profile?.display_name?.trim().split(/\s+/)[0]||'there';
                  const phrase=(s:string)=>s.replaceAll('{name}',name);
                  const next=[phrase(opening),editBody,phrase(closing)].filter(Boolean).join('\n\n');
                  return <><p style={{whiteSpace:'pre-wrap'}}>{next}</p><button type="button" className="signature-control" onClick={()=>{setEditBody(next);showPreview(false)}}>Use in editor</button></>;
                })()}
              </details>}
              {voiceMessage&&<p role="status">{voiceMessage}</p>}
              <label style={labelStyle} htmlFor="copilot-draft-body">Body</label>
              <textarea
                readOnly={selectedDraft.status!=='pending'} id="copilot-draft-body"
                style={textareaStyle}
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
              />

              <div style={{ ...actionsRowStyle, marginTop: 16, justifyContent: 'flex-end' }}>
                <button style={{ ...discardBtnStyle, color: 'var(--color-text-secondary)', borderColor: 'var(--color-border-default)' }} onClick={closeDraft}>
                  Cancel
                </button>
                {selectedDraft.status==='approved'&&<button className="btn-primary" disabled={sending} onClick={handleApproveAndSend}>Send approved note</button>}
                {(selectedDraft.status==='discarded'||selectedDraft.status==='approved')&&<button className="signature-control" disabled={sending} onClick={()=>void review(selectedDraft,'pending')}>{selectedDraft.status==='approved'?'Withdraw approval and edit':'Reopen draft'}</button>}
                {selectedDraft.status === 'pending' && (
                  <>
                    <button
                      style={{ ...discardBtnStyle }}
                      onClick={() => void review(selectedDraft,'discarded')}
                    >
                      Discard
                    </button>
                    <button
                      style={sendBtnStyle}
                      className="btn-primary"
                      disabled={sending}
                      onClick={()=>void review(selectedDraft,'approved')}
                    >
                      {sending ? 'Saving...' : 'Approve for outbox'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
