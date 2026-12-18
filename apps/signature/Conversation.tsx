import React, { useState, useRef } from 'react';
import {
  parseMove,
  reschedule,
  type Visit,
  parseProposal,
  type Lift,
} from '../../packages/utils/src/trainingJournal';
import { prescription, type Kit, type ConversationRequest } from './kit';

type Thread = {
  trainer: string;
  name: string;
  messages: { id: string; from: string; text: string; at: string }[];
};
export function Conversation({
  kit,
  request,
  member,
  targets,
  visits,
  save,
  last,
  accept,
}: {
  kit: Kit;
  request: ConversationRequest;
  member: string;
  targets: Lift[];
  visits: Visit[];
  save: (visits: Visit[]) => void;
  last: Lift[];
  accept: (l: Lift) => void;
}) {
  const { T, Box, Button, Field } = kit;
  const [threads, list] = useState<Thread[]>();
  const [trainer, pick] = useState('');
  const [drafts, write] = useState<Record<string, string>>({});
  const [review, check] = useState('');
  const [notice, report] = useState('');
  const [busy, wait] = useState(false);
  const lock = useRef(false);
  const url = '/api/member/' + encodeURIComponent(member) + '/conversation';
  const selected = threads?.find((t) => t.trainer === trainer) || threads?.[0];
  const draft = selected ? drafts[selected.trainer] || '' : '';
  async function retrieve(send = false) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    report('');
    let sent = false;
    try {
      if (send && selected) {
        const response = await request(
          url,
          JSON.stringify({ trainer: selected.trainer, text: draft.trim() }),
        );
        if (!response?.ok) throw Error();
        sent = true;
        write({ ...drafts, [selected.trainer]: '' });
        report('Reply sent.');
      }
      const res = await request(url);
      if (!res?.ok) throw Error();
      list(await res.json());
      check('');
    } catch {
      report(
        sent
          ? 'Reply sent. Refresh to see the latest messages.'
          : send
            ? 'Delivery unconfirmed. Refresh before retrying.'
            : 'Could not load messages. Try again.',
      );
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return (
    <Box kind="card">
      <T kind="sub">Conversation</T>
      <Button disabled={busy} onPress={() => void retrieve()}>
        {busy ? 'Connecting…' : threads ? 'Refresh messages' : 'View messages'}
      </Button>
      {notice ? <T kind="notice">{notice}</T> : null}
      {threads?.length === 0 && (
        <T kind="muted">When your trainer starts a conversation, you can reply here.</T>
      )}
      {threads && threads.length > 1 && (
        <Box kind="row">
          {threads.map((t) => (
            <Button
              key={t.trainer}
              disabled={busy}
              active={selected?.trainer === t.trainer}
              onPress={() => {
                pick(t.trainer);
                check('');
                report('');
              }}
            >
              {t.name}
            </Button>
          ))}
        </Box>
      )}
      {selected && (
        <>
          <Field
            label={'Reply to ' + selected.name}
            multi
            value={draft}
            onChange={(text) => {
              if (!busy) write({ ...drafts, [selected.trainer]: text });
            }}
          />
          <Button
            primary
            disabled={busy || !draft.trim() || draft.length > 1000}
            onPress={() => void retrieve(true)}
          >
            Send reply
          </Button>
          <T kind="muted">Newest first · up to 100 recent messages</T>
          {selected.messages.map((m) => {
            const target = parseProposal(m.from, m.text);
            const move = parseMove(m.from, m.text);
            const current =
              move && visits.find((v) => !v.match && v.date + 'T' + v.time === move.from);
            const same = (l: Lift) =>
              l.name.trim().toLowerCase() === target?.name.trim().toLowerCase();
            const prior = last.find(same);
            const approved = targets.find(same);
            const adopted =
              target &&
              approved &&
              target.load === approved.load &&
              target.unit === approved.unit &&
              target.reps === approved.reps;
            return (
              <Box key={m.id} kind={m.from === 'trainer' ? 'accent' : 'stack'}>
                <T kind="label">
                  {m.from === 'trainer' ? selected.name : 'You'} · {new Date(m.at).toLocaleString()}
                </T>
                <T literal>{m.text}</T>
                {move &&
                  (current && Date.parse(move.to) > Date.now() ? (
                    <>
                      <T>
                        {current.name} · {current.date} {current.time}
                      </T>
                      {review === m.id ? (
                        <>
                          <T>
                            Only this visit moves. Your other dates and completed sets stay
                            unchanged.
                          </T>
                          <Button
                            primary
                            onPress={() => {
                              try {
                                if (Date.parse(move.to) <= Date.now())
                                  throw Error('The proposed time has passed.');
                                save(
                                  reschedule(
                                    visits,
                                    current,
                                    move.to.slice(0, 10),
                                    move.to.slice(11),
                                    false,
                                  ),
                                );
                                check('');
                                report('Visit moved. Reply separately to notify your coach.');
                              } catch (err) {
                                report((err as Error).message);
                              }
                            }}
                          >
                            Accept time change
                          </Button>
                          <Button onPress={() => check('')}>Keep current</Button>
                        </>
                      ) : (
                        <Button onPress={() => check(m.id)}>Review proposed time</Button>
                      )}
                    </>
                  ) : (
                    <T kind="muted">No open visit to move, or the proposed time has passed.</T>
                  ))}
                {target &&
                  (adopted ? (
                    <T>Current personal target</T>
                  ) : review === m.id ? (
                    <>
                      <T>
                        {prior ? 'Last set · ' + prescription(prior) : 'No matching prior set.'}
                      </T>
                      {approved && <T>Current · {prescription(approved)}</T>}
                      <T>
                        Use this proposal next time the exercise appears in a personal lineup. This
                        does not send a reply.
                      </T>
                      <Button
                        primary
                        onPress={() => {
                          accept(target);
                          check('');
                        }}
                      >
                        Use next time
                      </Button>
                      <Button onPress={() => check('')}>Keep current plan</Button>
                    </>
                  ) : (
                    <Button onPress={() => check(m.id)}>Compare proposal</Button>
                  ))}
              </Box>
            );
          })}
        </>
      )}
    </Box>
  );
}
