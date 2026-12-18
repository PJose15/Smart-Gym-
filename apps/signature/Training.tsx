import { useLanguage } from './Language';
import { Locale, localized, label } from './Locale';
import { Kickoff } from './Kickoff';
import { Spotlight } from './Privacy';
import { Trends } from './Trends';
import { fold } from '../../packages/utils/src/trainingInsights';
import { Logbook, RestClock } from './Logbook';
import React, { useEffect, useState } from 'react';
import {
  completion,
  convertLoad,
  localDate,
  matchVisit,
  overlaps,
  shiftDay,
  validSlot,
  volume,
  weeklySummary,
  type Draft,
  type Workout,
  type Routine,
  type Visit,
  type Lift,
} from '../../packages/utils/src/trainingJournal';
import {
  sections,
  uid,
  nowTime,
  liftList,
  display,
  prescription,
  type Props,
  type Page,
} from './kit';
import { useJournal } from './useJournal';
import { SetEditor } from './SetEditor';
import { Schedule, Match } from './Schedule';
import { Directory } from './Directory';

export function Training(props: Props) {
  const { source, open, scroll, initial, share } = props;
  const kit = React.useMemo(() => localized(props.kit), [props.kit]);
  const { T, Box, Button, Field } = kit;
  const state = useJournal(source);
  const { snapshot, change, program, sessions, report, message } = state;
  const [page, setPage] = useState<Page>(initial);
  const [routine, setRoutine] = useState<Routine>();
  const [selected, choose] = useState<Visit>();
  const [recap, result] = useState<Workout>();
  const [undo, setUndo] = useState<Draft>();
  const [checking, verify] = useState(false);
  const [confirm, ask] = useState('');
  const [adapt, adjust] = useState(false);
  const [query, search] = useState('');
  const [deferral, defer] = useState(false);
  const [limit, setLimit] = useState(0);
  const [manual, details] = useState(false);
  const [weekOffset, offset] = useState(0);
  const { es: preferred, setLanguage } = useLanguage();
  const saved = snapshot?.document.locale;
  const lang = saved ? saved === 'es' : preferred;
  useEffect(() => {
    if (saved === 'es' || saved === 'en') setLanguage(saved);
  }, [saved, setLanguage]);
  function translate(es: boolean) {
    change({ locale: es ? 'es' : 'en' });
  }
  useEffect(() => {
    setPage(initial);
  }, [initial]);
  function go(next: Page) {
    setPage(next);
    report('');
    ask('');
    adjust(false);
    search('');
    scroll();
  }
  if (!snapshot)
    return (
      <Box kind="card">
        <T>{state.failures.join(' ') || 'Opening your journal…'}</T>
        <Button onPress={state.refresh}>Try again</Button>
      </Box>
    );
  if (checking)
    return (
      <Box kind="card">
        <T>Checking for overlapping workouts…</T>
      </Box>
    );
  const j = snapshot.document;
  const unit = j.displayUnit || props.unit;
  const draft = j.draft;
  const history = [...j.history, ...sessions].sort((a, b) =>
    (b.date + b.time).localeCompare(a.date + a.time),
  );
  const today = localDate(),
    rightNow = today + nowTime();
  const scheduled = j.visits.filter((v) => !v.match);
  const upcoming = scheduled.find((v) => v.date + v.time >= rightNow);
  const missed = scheduled.filter((v) => v.date + v.time < rightNow);
  const week = weeklySummary(
    history,
    page === 'Week' && weekOffset
      ? shiftDay(today, weekOffset * 7 + 6 - ((new Date().getDay() + 6) % 7))
      : today,
    unit,
  );
  const shownWeek = history.filter((w) => w.date >= week.start && w.date < shiftDay(week.start, 7));
  const total = (sets: Lift[]) => display(volume(sets, unit)).toLocaleString() + ' ' + unit;
  const lines = (sets: Lift[]) =>
    sets.map((l, i) => (
      <T key={i}>
        {i + 1} · {prescription(l)}
      </T>
    ));
  function start(r?: Routine, past = false, visit?: Visit, station?: Draft['station']) {
    if (draft) {
      go('Workout');
      report(
        'Your previous workout is still open. Finish it or discard it before starting another.',
      );
      return;
    }
    const remaining = (r?.sets || []).map((l) =>
      past
        ? l
        : j.targets.find((t) => t.name.trim().toLowerCase() === l.name.trim().toLowerCase()) || l,
    );
    change({
      draft: {
        id: uid(),
        name: r?.name || (past ? 'Strength' : 'Free workout'),
        kind: past ? 'past' : 'live',
        date: past ? visit?.date || shiftDay(today, -1) : today,
        time: past ? visit?.time || '18:00' : nowTime(),
        sets: [],
        station,
        remaining,
        visit: visit?.id,
      },
    });
    setLimit(0);
    details(!past);
    go('Workout');
  }
  function patch(changes: Partial<Draft>) {
    if (draft) state.editDraft(draft.id, changes);
  }
  function review() {
    if (!draft) return;
    if (
      !draft.name.trim() ||
      !validSlot(draft.date, draft.time) ||
      draft.date + draft.time > rightNow ||
      new Date(draft.date + 'T' + draft.time).getTime() + (draft.minutes || 0) * 60000 >
        Date.now() ||
      (draft.minutes !== undefined &&
        (!Number.isInteger(draft.minutes) || draft.minutes < 1 || draft.minutes > 1440))
    ) {
      report('Check the title, date, time and optional duration. The visit must be in the past.');
      scroll();
      return;
    }
    if (!draft.sets.length && draft.kind === 'live') {
      report('Add a set to finish this workout.');
      scroll();
      return;
    }
    go('Review');
  }
  async function finish() {
    if (!draft || checking) return;
    if (confirm !== 'offline') {
      verify(true);
      const [queued, fresh] = await Promise.allSettled([
        props.pending?.(draft.date),
        source.sessions(),
      ]);
      verify(false);
      if (queued.status === 'fulfilled' && queued.value) {
        report(
          'Machine sets from this date are waiting to sync. Finish syncing and check History before adding this workout.',
        );
        scroll();
        return;
      }
      if (fresh.status === 'fulfilled' && fresh.value.some((w) => overlaps(draft, w))) {
        state.refresh();
        report('A machine session already covers that time. Check History before saving.');
        scroll();
        return;
      }
      if (queued.status === 'rejected' || fresh.status === 'rejected') {
        ask('offline');
        report(
          'Some machine records are unavailable. Check your other logs before saving on this device.',
        );
        scroll();
        return;
      }
    }
    const { id, name, date, time, sets, effort, minutes } = draft;
    const w = { id, name, date, time, sets, effort, minutes };
    if (history.some((other) => overlaps(other, w))) {
      report('Another workout overlaps this time. Check History or adjust the time before saving.');
      scroll();
      return;
    }
    let visits = j.visits;
    const visit = visits.find((v) => v.id === draft.visit);
    if (visit && !visit.match && visit.date === date && completion(visit, w) > 0)
      visits = matchVisit(visits, visit.id, w);
    change({ history: [w, ...j.history], draft: undefined, visits });
    result(w);
    setUndo(draft);
    go('Recap');
  }
  function build(r?: Routine) {
    setRoutine({ id: uid(), name: r ? r.name : 'My routine', sets: r?.sets.slice() || [] });
    go('Builder');
  }
  function schedule(r: Routine, v?: Visit, raincheck = false) {
    defer(raincheck);
    setRoutine(r);
    choose(v);
    go('Schedule');
  }
  function visitCard(v: Visit) {
    const w = history.find((h) => h.id === v.match);
    const passed = v.date + v.time < rightNow;
    return (
      <Box kind="card" key={v.id}>
        <T kind="label">
          {v.date} · {v.time}
          {v.series ? ' · Weekly' : ''}
        </T>
        <T kind="sub">{v.name}</T>
        <T kind="muted">
          {v.sets.length} sets · {liftList(v.sets)}
        </T>
        {v.match ? (
          <>
            <T>
              {w ? completion(v, w) + ' of ' + v.sets.length + ' sets matched' : 'Linked workout'}
            </T>
            <Button
              onPress={() =>
                change({
                  visits: j.visits.map((item) =>
                    item.id === v.id ? { ...item, match: undefined } : item,
                  ),
                })
              }
            >
              Unlink
            </Button>
          </>
        ) : (
          <Box kind="row">
            {v.date === today && (
              <Button primary onPress={() => start(v, false, v)}>
                Start
              </Button>
            )}
            <Button onPress={() => schedule(v, v)}>{passed ? 'Reschedule' : 'Move'}</Button>
            {passed && (
              <Button
                onPress={() => {
                  choose(v);
                  go('Match');
                }}
              >
                Match
              </Button>
            )}
            <Button
              onPress={() =>
                confirm === v.id
                  ? change({ visits: j.visits.filter((item) => item.id !== v.id) })
                  : ask(v.id)
              }
            >
              {confirm === v.id ? 'Confirm removal' : 'Skip once'}
            </Button>
          </Box>
        )}
      </Box>
    );
  }
  function historyCard(w: Workout) {
    return (
      <Box key={w.id} kind="card">
        <T kind="label">
          {w.date} · {w.time} · {w.verified ? 'Machine' : 'Personal'}
        </T>
        <T kind="sub">{w.name}</T>
        <T>
          {w.sets.length ? w.sets.length + ' sets · ' + total(w.sets) : 'Summary'}
          {w.minutes ? ' · ' + w.minutes + ' min' : ''}
        </T>
        <Box kind="row">
          <Button
            onPress={() => {
              result(w);
              setUndo(undefined);
              go('Recap');
            }}
          >
            Breakdown
          </Button>
          {!!w.sets.length && <Button onPress={() => start(w)}>Replay</Button>}
        </Box>
      </Box>
    );
  }
  const active = program?.complete ? undefined : program?.days[program.current];
  const target = draft?.remaining[0];
  const entry = target || draft?.station;
  const inputKey = entry?.machine || entry?.name || 'default';
  const upcomingToday = scheduled.find((v) => v.date === today);
  const matches = (s: string) => fold(s).includes(fold(query));
  const pinned = sections.filter((s) => j.pins.includes(s));
  const filtered = sections.filter((s) => matches(s) || matches(label(s)));
  return (
    <Locale.Provider value={{ es: lang, large: !!j.largeText }}>
      <Box>
        <Box kind="row">
          {page !== 'Train' && <Button onPress={() => go('Train')}>‹ Train</Button>}
          {page !== 'Search' && <Button onPress={() => go('Search')}>Search</Button>}
          <Button active={page === 'Sync'} onPress={() => go('Sync')}>
            {snapshot.dirty ? 'Sync pending' : 'Sync'}
          </Button>
          <Button onPress={() => translate(!lang)}>{lang ? 'English' : 'Español'}</Button>
          <Button active={!!j.largeText} onPress={() => change({ largeText: !j.largeText })}>
            Aa {j.largeText ? '−' : '+'}
          </Button>
          {draft && page !== 'Workout' && page !== 'Review' && (
            <Button active onPress={() => go('Workout')}>
              Resume · {draft.sets.length}
            </Button>
          )}
        </Box>
        {state.busy && <T kind="notice">Syncing your journal…</T>}
        {state.storageError && (
          <Box>
            <T kind="notice">{state.storageError}</T>
            {state.storageError.startsWith('Device storage') && (
              <Button onPress={state.retryStorage}>Retry device save</Button>
            )}
          </Box>
        )}
        {message ? <T kind="notice">{message}</T> : null}
        {state.failures.length > 0 && (
          <Box>
            <T kind="muted">{state.failures.join(' ')}</T>
            <Button onPress={state.refresh}>Retry missing data</Button>
          </Box>
        )}
        {page !== 'Train' && (
          <T kind="title">{page === 'Workout' && draft?.kind === 'past' ? 'Past workout' : page}</T>
        )}
        {page === 'Train' && (
          <>
            <Box kind="hero">
              {state.club && kit.Brand ? (
                <kit.Brand club={state.club} />
              ) : (
                <T kind="label">
                  {source.who.club} / {today}
                </T>
              )}
              <T kind="title">
                {draft?.name || upcomingToday?.name || active?.name || 'Your training'}
              </T>
              <T>
                {draft
                  ? draft.sets.length + ' sets saved'
                  : upcomingToday
                    ? upcomingToday.time + ' · ' + upcomingToday.sets.length + ' sets'
                    : program
                      ? program.title + ' · Week ' + program.week
                      : 'Build your session as you go.'}
              </T>
              <Button
                primary
                onPress={() =>
                  draft
                    ? go('Workout')
                    : upcomingToday
                      ? start(upcomingToday, false, upcomingToday)
                      : active
                        ? go('Program')
                        : start()
                }
              >
                {draft
                  ? 'Resume workout'
                  : upcomingToday
                    ? 'Start planned visit'
                    : active
                      ? 'Review lineup'
                      : 'Start free workout'}
              </Button>
            </Box>
            <Box kind="row">
              {['Agenda', 'Routines', 'History', ...pinned]
                .filter((p, i, a) => a.indexOf(p) === i)
                .map((p) => (
                  <Button key={p} onPress={() => go(p as Page)}>
                    {p}
                  </Button>
                ))}
            </Box>
            {j.reminders && !!missed.length && (
              <Button onPress={() => go('Agenda')}>
                {missed.length} open {missed.length === 1 ? 'visit' : 'visits'} · Pick up or match
              </Button>
            )}
            <Box kind="card">
              <T kind="label">Train your way</T>
              <Box kind="row">
                <Button onPress={() => start()}>Freestyle</Button>
                <Button onPress={() => build()}>Build a workout</Button>
                <Button onPress={() => start(undefined, true)}>Log past workout</Button>
              </Box>
              <Button onPress={() => go('Equipment')}>Find a machine →</Button>
              <Button onPress={() => go('Program')}>
                {program?.complete ? 'Program recap' : 'My program'} →
              </Button>
            </Box>
            <Box kind="card">
              <T kind="label">This week</T>
              <T kind="stat">
                {week.days} / {j.weeklyGoal} days
              </T>
              <T>
                {week.sets} sets · {display(week.volume).toLocaleString()} {unit}
              </T>
              <Button onPress={() => go('Week')}>Weekly highlights →</Button>
              <Button onPress={() => go('Trends')}>Trends & milestones</Button>
            </Box>
            <Box kind="row">
              {(['Coach', 'Community', 'You'] as const).map((p) => (
                <Button key={p} onPress={() => go(p)}>
                  {p}
                </Button>
              ))}
            </Box>
          </>
        )}
        {page === 'Program' && (
          <>
            {program ? (
              <Box kind="accent">
                <T kind="label">
                  {program.complete
                    ? 'Program complete'
                    : 'Week ' + program.week + ' / ' + program.total}
                  {program.approved ? ' · Coach approved' : ''}
                </T>
                <T kind="sub">{program.title}</T>
                <T>
                  {program.finished} / {program.planned} sessions
                </T>
                {kit.Meter && (
                  <kit.Meter
                    fraction={Math.min(1, program.finished / Math.max(1, program.planned))}
                  />
                )}
                {program.complete && (
                  <>
                    <Button onPress={() => go('Week')}>Review your progress</Button>
                    <Button onPress={() => go('Coach')}>Discuss the next program</Button>
                    <Button onPress={() => go('Routines')}>Plan a personal week</Button>
                  </>
                )}
              </Box>
            ) : (
              <T>
                {program === undefined
                  ? 'Loading your plan…'
                  : 'No active program. Start with a routine or contact your coach.'}
              </T>
            )}
            <Button onPress={() => open('program')}>Full program →</Button>
            <Kickoff
              kit={kit}
              days={program?.days || []}
              routines={j.routines}
              visits={j.visits}
              history={history}
              save={(visits) => change({ visits })}
              agenda={() => go('Agenda')}
            />
            {program?.days.map((d, i) => (
              <Box key={d.id} kind="card">
                <T kind="label">{i === program.current ? 'Current day' : 'Day ' + (i + 1)}</T>
                <T kind="sub">{d.name}</T>
                <T>
                  {d.sets.length} sets · {liftList(d.sets)}
                </T>
                <Box kind="row">
                  <Button primary={i === program.current} onPress={() => start(d)}>
                    Prepare
                  </Button>
                  <Button onPress={() => schedule(d)}>Schedule</Button>
                  <Button onPress={() => go('Equipment')}>Use machines</Button>
                </Box>
              </Box>
            ))}
            <T kind="muted">
              Personal copies keep the coach’s plan intact. Use a machine session for verified
              performance.
            </T>
          </>
        )}
        {page === 'Workout' && draft && (
          <>
            <Box kind="card">
              <Field label="Workout" value={draft.name} onChange={(name) => patch({ name })} />
              {draft.kind === 'past' && (
                <>
                  <Box kind="row">
                    <Field
                      label="Date · YYYY-MM-DD"
                      value={draft.date}
                      onChange={(date) => patch({ date })}
                    />
                    <Field
                      label="Time · HH:MM"
                      value={draft.time}
                      onChange={(time) => patch({ time })}
                    />
                  </Box>
                  <Field
                    label="Minutes · optional"
                    numeric
                    value={draft.minutes == null ? '' : String(draft.minutes)}
                    onChange={(m) => patch({ minutes: m ? Number(m) : undefined })}
                  />
                  {!manual && !draft.sets.length && (
                    <Button onPress={() => details(true)}>Add individual sets or notes</Button>
                  )}
                </>
              )}
              <T kind="stat">{draft.sets.length === 1 ? '1 set' : draft.sets.length + ' sets'}</T>
              <T>{total(draft.sets)} · Personal log</T>
              {(draft.sets.length > 0 || draft.kind === 'past') && (
                <Button primary onPress={review}>
                  {draft.sets.length ? 'Review workout' : 'Review summary'}
                </Button>
              )}
            </Box>
            {draft.kind === 'past' && manual && draft.remaining.length > 0 && (
              <Box kind="card">
                <T kind="label">Rebuild from the plan</T>
                <T kind="muted">
                  Only include sets you completed. Check the weights before saving.
                </T>
                {draft.remaining.map((l, i) => (
                  <Button
                    key={i}
                    onPress={() =>
                      void state.saveSets(draft.id, {
                        sets: [...draft.sets, l],
                        remaining: draft.remaining.filter((_, index) => index !== i),
                      })
                    }
                  >
                    Include {i + 1} · {prescription(l)}
                  </Button>
                ))}
                <Button
                  onPress={() =>
                    void state.saveSets(draft.id, {
                      sets: [...draft.sets, ...draft.remaining],
                      remaining: [],
                    })
                  }
                >
                  Include all {draft.remaining.length}
                </Button>
              </Box>
            )}
            {target && draft.kind === 'live' && (
              <Box kind="accent">
                <T kind="label">Up next · {draft.remaining.length} planned sets</T>
                <T kind="sub">{target.name}</T>
                <T>
                  {target.reps} reps
                  {target.load
                    ? ' · ' + display(convertLoad(target.load, target.unit, unit)) + ' ' + unit
                    : ' · Choose your load'}
                </T>
                <Box kind="row">
                  <Button onPress={() => adjust(!adapt)}>Adjust time</Button>
                  <Button onPress={() => go('Equipment')}>Switch machine</Button>
                </Box>
                {adapt && (
                  <>
                    <T kind="muted">
                      Estimate 3 minutes per set. Move unfinished sets to a new visit before
                      finishing.
                    </T>
                    <Box kind="row">
                      {[15, 30, 45].map((n) => (
                        <Button
                          key={n}
                          active={limit === n}
                          onPress={() => setLimit(limit === n ? 0 : n)}
                        >
                          {n} min
                        </Button>
                      ))}
                    </Box>
                    {limit > 0 && (
                      <T>
                        {Math.min(limit / 3, draft.remaining.length)} sets fit ·{' '}
                        {Math.max(0, draft.remaining.length - limit / 3)} to move
                      </T>
                    )}
                    <Button
                      disabled={limit > 0 && draft.remaining.length <= limit / 3}
                      onPress={() =>
                        schedule(
                          {
                            id: uid(),
                            name: draft.name + ' · Remaining',
                            sets: draft.remaining.slice(limit / 3),
                          },
                          undefined,
                          true,
                        )
                      }
                    >
                      Reschedule remaining
                    </Button>
                    {draft.remaining.map((s, i) => (
                      <Button
                        key={i}
                        onPress={() =>
                          patch({ remaining: draft.remaining.filter((_, idx) => idx !== i) })
                        }
                      >
                        Skip {i + 1} · {s.name}
                      </Button>
                    ))}
                  </>
                )}
              </Box>
            )}
            {draft.kind === 'live' && draft.sets.length > 0 && (
              <RestClock
                kit={kit}
                until={draft.restUntil || 0}
                set={(restUntil) => patch({ restUntil })}
              />
            )}
            {(draft.kind === 'live' || manual || draft.sets.length > 0) && (
              <SetEditor
                key={draft.id + inputKey}
                kit={kit}
                saved={draft.fields?.[inputKey]}
                remember={(values) => {
                  const k = inputKey;
                  if (JSON.stringify(values) !== JSON.stringify(draft.fields?.[k]))
                    patch({ fields: { ...draft.fields, [k]: values } });
                }}
                sets={draft.sets}
                unit={unit}
                update={(sets, consume) =>
                  state.saveSets(draft.id, {
                    sets,
                    restUntil:
                      sets.length > draft.sets.length
                        ? Date.now() + (j.restSeconds ?? 90) * 1000
                        : draft.restUntil,
                    remaining: consume ? draft.remaining.slice(1) : draft.remaining,
                  })
                }
                initialName={entry?.name}
                station={entry}
                suggestions={draft.remaining}
                allowNotes={draft.kind === 'past'}
              />
            )}
            <Button
              onPress={() => {
                if (confirm === 'discard') {
                  change({ draft: undefined });
                  go('Train');
                } else ask('discard');
              }}
            >
              {confirm === 'discard' ? 'Confirm discard' : 'Discard draft'}
            </Button>
          </>
        )}
        {page === 'Review' && draft && (
          <Box kind="card">
            <T kind="sub">{draft.name}</T>
            <T>
              {draft.date} · {draft.time}
              {draft.minutes ? ' · ' + draft.minutes + ' min' : ''}
            </T>
            {lines(draft.sets)}
            {scheduled
              .filter((v) => v.date === draft.date && completion(v, draft) > 0)
              .map((v) => (
                <Button
                  key={v.id}
                  active={draft.visit === v.id}
                  onPress={() => patch({ visit: draft.visit === v.id ? undefined : v.id })}
                >
                  {draft.visit === v.id ? 'Linked on save' : 'Link to'} · {v.name} ·{' '}
                  {completion(v, draft)}/{v.sets.length} sets
                </Button>
              ))}
            <T kind="stat">{draft.sets.length ? total(draft.sets) : 'Summary only'}</T>
            <T kind="muted">
              Personal history only. No points or gym records.{' '}
              {draft.remaining.length
                ? draft.remaining.length + ' planned sets remain unlogged.'
                : ''}
            </T>
            <T kind="label">How did it feel?</T>
            <Box kind="row">
              {['Easy', 'On target', 'Hard'].map((e) => (
                <Button key={e} active={draft.effort === e} onPress={() => patch({ effort: e })}>
                  {e}
                </Button>
              ))}
            </Box>
            <Button primary onPress={() => void finish()}>
              {confirm === 'offline' ? 'Save on this device' : 'Confirm and save'}
            </Button>
            <Button onPress={() => go('Workout')}>Edit workout</Button>
          </Box>
        )}
        {page === 'Recap' && recap && (
          <>
            <Box kind="accent">
              <T kind="label">
                {recap.date} · {recap.verified ? 'Machine session' : 'Personal workout'}
              </T>
              <T kind="title">{recap.name}</T>
              <T kind="stat">{recap.sets.length ? total(recap.sets) : 'Visit recorded'}</T>
              <T>{recap.effort || ''}</T>
              <Logbook
                key={recap.id}
                kit={kit}
                entry={recap}
                member={source.who.member}
                unit={unit}
                send={props.conversation}
                reload={() => {
                  state.refresh();
                  go('History');
                }}
                save={(entry) => {
                  result(entry);
                  if (entry.verified) state.refresh();
                  else change({ history: j.history.map((w) => (w.id === entry.id ? entry : w)) });
                }}
              />
              {recap.sets.length > 0 && (
                <Box kind="row">
                  <Button primary onPress={() => build(recap)}>
                    Save as routine
                  </Button>
                  <Button onPress={() => start(recap)}>Replay</Button>
                </Box>
              )}
              <Spotlight
                key={recap.id}
                kit={kit}
                entry={recap}
                total={total(recap.sets)}
                share={share}
                social={source.social}
              />
              {undo && !draft && (
                <Button
                  onPress={() => {
                    change({
                      draft: undo,
                      history: j.history.filter((h) => h.id !== undo.id),
                      visits: j.visits.map((v) =>
                        v.match === undo.id ? { ...v, match: undefined } : v,
                      ),
                    });
                    go('Workout');
                  }}
                >
                  Undo and edit
                </Button>
              )}
            </Box>
            <Button onPress={() => go('Coach')}>Review targets →</Button>
            <Button onPress={() => go('History')}>View history</Button>
          </>
        )}
        {page === 'Builder' && routine && (
          <>
            <Field
              label="Routine name"
              value={routine.name}
              onChange={(name) => setRoutine({ ...routine, name })}
            />
            <T kind="muted">
              A remix saves as a new routine. The original and scheduled visits stay unchanged.
            </T>
            <Box kind="row">
              <Button
                primary
                disabled={!routine.sets.length || !routine.name.trim()}
                onPress={() => {
                  change({ routines: [routine, ...j.routines] });
                  go('Routines');
                }}
              >
                Save routine
              </Button>
              <Button
                disabled={!routine.sets.length || !routine.name.trim()}
                onPress={() => start(routine)}
              >
                Use once
              </Button>
            </Box>
            <SetEditor
              kit={kit}
              sets={routine.sets}
              unit={unit}
              update={(sets) => setRoutine({ ...routine, sets })}
              allowNotes
            />
          </>
        )}
        {page === 'Routines' && (
          <>
            <Button primary onPress={() => build()}>
              Create routine
            </Button>
            <Field label="Find a routine" value={query} onChange={search} />
            {!j.routines.length && (
              <T kind="muted">Save a workout from History or create a new routine.</T>
            )}
            {j.routines
              .filter((r) => matches(r.name + ' ' + liftList(r.sets)))
              .map((r) => (
                <Box kind="card" key={r.id}>
                  <T kind="sub">{r.name}</T>
                  <T>
                    {r.sets.length} sets · {liftList(r.sets)}
                  </T>
                  <Box kind="row">
                    <Button primary onPress={() => start(r)}>
                      Start
                    </Button>
                    <Button onPress={() => schedule(r)}>Schedule</Button>
                    <Button onPress={() => build(r)}>Remix</Button>
                    <Button
                      onPress={() =>
                        confirm === r.id
                          ? change({ routines: j.routines.filter((x) => x.id !== r.id) })
                          : ask(r.id)
                      }
                    >
                      {confirm === r.id ? 'Confirm removal' : 'Remove'}
                    </Button>
                  </Box>
                </Box>
              ))}
          </>
        )}
        {page === 'Schedule' && routine && (
          <Schedule
            kit={kit}
            routine={routine}
            visits={j.visits}
            selected={selected}
            save={(visits) => {
              if (draft && deferral) {
                change({
                  visits,
                  draft: { ...draft, remaining: draft.remaining.slice(0, limit / 3) },
                });
                setLimit(0);
                go('Workout');
              } else {
                change({ visits });
                go('Agenda');
              }
            }}
            cancel={() => go('Train')}
          />
        )}
        {page === 'Match' && selected && (
          <Match
            kit={kit}
            visit={selected}
            visits={j.visits}
            history={history}
            save={(visits) => {
              change({ visits });
              go('Agenda');
            }}
            add={() => start(selected, true, selected)}
          />
        )}
        {page === 'Agenda' && (
          <>
            <Button primary onPress={() => go('Routines')}>
              Schedule a routine
            </Button>
            {!j.visits.length && <T>Start with a saved routine or a day from your program.</T>}
            {!!missed.length && (
              <>
                <T kind="label">Open visits</T>
                {missed.map(visitCard)}
              </>
            )}
            {upcoming && <T kind="label">Next up</T>}
            {scheduled.filter((v) => v.date + v.time >= rightNow).map(visitCard)}
            {j.visits.filter((v) => v.match).map(visitCard)}
          </>
        )}
        {page === 'History' && (
          <>
            <Button primary onPress={() => start(undefined, true)}>
              Add past workout
            </Button>
            <Field
              label="Search history"
              value={query}
              onChange={search}
              placeholder="Exercise, date or workout"
            />
            <T kind="muted">Personal entries and completed machine sessions.</T>
            {!history.length && (
              <T>No visits yet. Log your first workout to track your progress.</T>
            )}
            {history
              .filter((h) => matches(h.date + ' ' + h.name + ' ' + liftList(h.sets)))
              .map(historyCard)}
          </>
        )}
        {page === 'Trends' && (
          <Trends
            kit={kit}
            unit={unit}
            history={history}
            detail={(id) => {
              result(history.find((w) => w.id === id));
              setUndo(undefined);
              go('Recap');
            }}
            week={() => go('Week')}
            recovery={() => open('recovery')}
          />
        )}
        {page === 'Week' && (
          <>
            <Box kind="accent">
              <T kind="label">
                {week.start} — {shiftDay(week.start, 6)}
              </T>
              <T kind="stat">
                {week.days} / {j.weeklyGoal} days
              </T>
              <T>
                {week.sessions} entries · {week.sets} sets · {display(week.volume).toLocaleString()}{' '}
                {unit}
              </T>
              <Box kind="row">
                <Button onPress={() => offset(weekOffset - 1)}>Previous</Button>
                <Button disabled={!weekOffset} onPress={() => offset(weekOffset + 1)}>
                  Next
                </Button>
              </Box>
            </Box>
            <T kind="label">Training days per week</T>
            <Box kind="row">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <Button
                  key={n}
                  active={j.weeklyGoal === n}
                  onPress={() => change({ weeklyGoal: n })}
                >
                  {n}
                </Button>
              ))}
            </Box>
            <T kind="label">
              Weekly sets · {week.sets} / {j.goalSets || '—'}
            </T>
            <Box kind="row">
              {[0, 10, 20, 30, 40, 60, 80].map((n) => (
                <Button
                  key={n}
                  active={(j.goalSets || 0) === n}
                  onPress={() => change({ goalSets: n })}
                >
                  {n || 'Off'}
                </Button>
              ))}
            </Box>
            {week.days >= j.weeklyGoal && week.sets >= (j.goalSets || 0) && (
              <T kind="sub">Weekly goal reached</T>
            )}
            <Box kind="row">
              <Button onPress={() => go('Trends')}>Trends & milestones</Button>
              <Button onPress={() => open('recovery')}>Recovery</Button>
            </Box>
            {shownWeek.map(historyCard)}
          </>
        )}
        {page === 'Search' && (
          <>
            <Field
              label="Jump to"
              value={query}
              onChange={search}
              placeholder="Workout, section or equipment"
            />
            {filtered.map((s) => (
              <Box kind="row" key={s}>
                <Button onPress={() => go(s)}>{s}</Button>
                <Button
                  active={pinned.includes(s)}
                  onPress={() =>
                    change({
                      pins: pinned.includes(s) ? j.pins.filter((p) => p !== s) : [...j.pins, s],
                    })
                  }
                >
                  {pinned.includes(s) ? 'Unpin' : 'Pin'}
                </Button>
              </Box>
            ))}
            {query.trim() ? (
              <>
                {j.routines
                  .filter((r) => matches(r.name))
                  .map((r) => (
                    <Button key={r.id} onPress={() => start(r)}>
                      {r.name}
                    </Button>
                  ))}
                {state.machines
                  .filter((m) => matches(m.name))
                  .map((m) => (
                    <Button key={m.id} onPress={() => props.station(m.qr_slug)}>
                      {m.name}
                    </Button>
                  ))}
                {history
                  .filter((w) => matches(w.name))
                  .slice(0, 5)
                  .map(historyCard)}
              </>
            ) : null}
          </>
        )}
        <Directory
          {...props}
          kit={kit}
          unit={unit}
          state={state}
          page={page}
          go={go}
          history={history}
          lang={lang}
          translate={translate}
          switchTo={(station) => {
            if (!draft) start(undefined, false, undefined, station);
            else {
              patch({
                station,
                remaining: draft.remaining.map((l) =>
                  target && l.name === target.name && l.machine === target.machine
                    ? { ...l, ...station, load: 0 }
                    : l,
                ),
              });
              go('Workout');
            }
          }}
        />
      </Box>
    </Locale.Provider>
  );
}
