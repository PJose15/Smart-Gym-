'use client';

import {
  moveProposal,
  formatProposal,
  type Unit,
} from '../../../../../packages/utils/src/trainingJournal';
import { useState, FormEvent, CSSProperties } from 'react';

const formStyle: CSSProperties = {
  display: 'flex',
  gap: 10,
  padding: '12px 0',
  borderTop: '1px solid var(--color-border-default)',
};

const inputStyle: CSSProperties = {
  flex: 1,
  padding: '10px 14px',
  backgroundColor: 'var(--color-bg-base)',
  border: '1px solid var(--color-border-default)',
  borderRadius: 8,
  color: 'var(--color-text-primary)',
  fontSize: 14,
  outline: 'none',
};

const sendStyle: CSSProperties = {
  padding: '10px 20px',
  backgroundColor: 'var(--color-blue)',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};

interface Props {
  onSend: (text: string) => Promise<void>;
}

export function MessageInput({ onSend }: Props) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const [move, offer] = useState(false),
    [from, when] = useState(''),
    [to, suggest] = useState('');
  const proposal = moveProposal(from, to);
  const [proposing, setProposing] = useState(false);
  const [name, exercise] = useState('');
  const [weight, load] = useState('');
  const [unit, measure] = useState<Unit>('lbs');
  const [reps, count] = useState('');
  const [error, report] = useState('');
  const target =
    weight.trim() && formatProposal({ name, unit, load: Number(weight), reps: Number(reps) });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    report('');
    try {
      await onSend(trimmed);
      setText('');
    } catch {
      report('Delivery unconfirmed. Check the thread before retrying.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        className="signature-control"
        aria-expanded={proposing}
        onClick={() => setProposing(!proposing)}
      >
        Propose target
      </button>
      <button
        type="button"
        className="signature-control"
        aria-expanded={move}
        onClick={() => offer(!move)}
      >
        Propose time
      </button>
      {move && (
        <div className="signature-filter">
          <label>
            Member’s current slot
            <input type="datetime-local" value={from} onChange={(e) => when(e.target.value)} />
          </label>
          <label>
            Proposed slot
            <input type="datetime-local" value={to} onChange={(e) => suggest(e.target.value)} />
          </label>
          <button
            type="button"
            disabled={!proposal || !!text.trim() || sending}
            onClick={() => {
              setText(proposal);
              offer(false);
            }}
          >
            Preview time change
          </button>
          <p>Use the member’s local time. Their calendar stays unchanged until they accept.</p>
        </div>
      )}
      {proposing && (
        <div className="signature-filter">
          <input
            aria-label="Exercise"
            value={name}
            placeholder="Exercise"
            onChange={(e) => exercise(e.target.value)}
          />
          <input
            aria-label="Next weight"
            type="number"
            min="0"
            value={weight}
            placeholder="Load"
            onChange={(e) => load(e.target.value)}
          />
          <select aria-label="Unit" value={unit} onChange={(e) => measure(e.target.value as Unit)}>
            <option>lbs</option>
            <option>kg</option>
          </select>
          <input
            aria-label="Reps"
            type="number"
            min="1"
            max="100"
            value={reps}
            placeholder="Reps"
            onChange={(e) => count(e.target.value)}
          />
          <button
            type="button"
            className="signature-control"
            disabled={!target || sending || !!text.trim()}
            onClick={() => {
              setText(target);
              setProposing(false);
            }}
          >
            Preview in message
          </button>
          {text.trim() && <span>Finish or clear your draft first.</span>}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      <form onSubmit={handleSubmit} style={formStyle}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={sending}
          maxLength={1000}
          aria-label="Message"
          placeholder="Type a message..."
          style={inputStyle}
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          style={{ ...sendStyle, opacity: sending ? 0.6 : 1 }}
        >
          Send
        </button>
      </form>
    </div>
  );
}
