import { bilingual } from './Locale';
import { Privacy } from './Privacy';
import { fold } from '../../packages/utils/src/trainingInsights';
import { Queue } from './Logbook';
import { Conversation } from './Conversation';
import React, { useState } from 'react';
import { type Workout, type Lift, convertLoad } from '../../packages/utils/src/trainingJournal';
import { display, prescription, type Props, type Page } from './kit';
import type { useJournal } from './useJournal';

type DirectoryProps = Props & {
  state: ReturnType<typeof useJournal>;
  page: Page;
  go: (p: Page) => void;
  history: Workout[];
  lang: boolean;
  translate: (es: boolean) => void;
  switchTo: (station: Pick<Lift, 'name' | 'machine' | 'region'>) => void;
};
export function Directory({
  kit,
  page,
  state,
  go,
  history,
  lang,
  translate,
  switchTo,
  station,
  open,
  source,
  conversation,
  queued,
  replay,
  discardPending,
  unit,
}: DirectoryProps) {
  const { T, Box, Button, Field } = kit;
  const { snapshot, change, machines, conflict, resolve } = state;
  const [zone, setZone] = useState('');
  const [category, filter] = useState('');
  const [query, search] = useState('');
  const [focus, select] = useState('');
  const [compare, proposal] = useState<Lift>();
  const [weight, load] = useState('');
  const [reps, count] = useState('');
  const [confirmed, confirm] = useState('');
  if (!snapshot) return null;
  const j = snapshot.document;
  const pinned = j.pins;
  const stationInfo = machines.find((m) => m.id === focus);
  const matches = machines
    .filter(
      (m) =>
        (!zone || zone === m.location_in_gym) &&
        (!category || category === m.category) &&
        fold(
          [bilingual(m.name), m.qr_slug, m.location_in_gym, ...m.muscle_groups.map(bilingual)].join(
            ' ',
          ),
        ).includes(fold(query)),
    )
    .sort((a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id)));
  const latest = new Map<string, Lift>();
  for (const w of history)
    for (const l of w.sets.slice().reverse()) if (!latest.has(l.name)) latest.set(l.name, l);
  const next = compare
    ? { name: compare.name, load: Number(weight), reps: Number(reps), unit }
    : undefined;
  if (page === 'Equipment')
    return (
      <>
        <T kind="muted">
          {lang
            ? 'Escanea el código QR con tu cámara o busca una máquina.'
            : 'Scan a QR code with your phone camera or enter the equipment code here.'}
        </T>
        {kit.Scanner ? (
          <kit.Scanner station={station} allowed={machines.map((m) => m.qr_slug)} es={lang} />
        ) : (
          <Button onPress={() => open('scan')}>{lang ? 'Escanear QR' : 'Scan QR code'}</Button>
        )}
        <Button onPress={() => translate(!lang)}>{lang ? 'English' : 'Español'}</Button>
        <Field
          label={lang ? 'Nombre, código, zona o músculo' : 'Name, code, location or muscle'}
          value={query}
          onChange={(v) => {
            search(v);
            select('');
          }}
        />
        <Box kind="row">
          {['', ...Array.from(new Set(machines.map((m) => m.category)))].map((c) => (
            <Button
              key={c}
              active={category === c}
              onPress={() => {
                filter(c);
                select('');
              }}
            >
              {c || (lang ? 'Todas' : 'All')}
            </Button>
          ))}
        </Box>
        {machines.some((m) => m.location_in_gym) && (
          <>
            <T kind="label">{lang ? 'Zonas' : 'Floor guide'}</T>
            <Box kind="row">
              {[
                '',
                ...Array.from(
                  new Set(machines.map((m) => m.location_in_gym || '').filter(Boolean)),
                ),
              ].map((z) => (
                <Button
                  key={z}
                  active={zone === z}
                  onPress={() => {
                    setZone(z);
                    select('');
                  }}
                >
                  {z || (lang ? 'Todas las zonas' : 'All zones')}
                </Button>
              ))}
            </Box>
            <T kind="muted">
              Recent activity means a set was logged in the last 10 minutes. Check availability on
              the floor.
            </T>
            <Button onPress={state.refresh}>Refresh activity</Button>
          </>
        )}
        {stationInfo && (
          <Box kind="accent">
            <T kind="label">
              {stationInfo.location_in_gym ||
                (lang ? 'Ubicación pendiente' : 'Location unavailable')}
            </T>
            <T literal kind="sub">
              {lang ? bilingual(stationInfo.name) : stationInfo.name}
            </T>
            <T>
              {stationInfo.instructions ||
                (lang
                  ? 'Pide ayuda al personal para configurar la máquina.'
                  : 'Ask gym staff for a setup walkthrough.')}
            </T>
            {latest.has(stationInfo.name) && (
              <T>
                {lang ? 'Última serie' : 'Last set'} · {prescription(latest.get(stationInfo.name)!)}
              </T>
            )}
            <Button primary onPress={() => station(stationInfo.qr_slug)}>
              {lang ? 'Abrir máquina' : 'Open machine'}
            </Button>
            {j.draft && (
              <T kind="muted">
                {lang
                  ? 'Se conservarán las series anteriores. Confirma el peso de la nueva máquina.'
                  : 'Your saved sets stay on the original station. Check the new load before logging.'}
              </T>
            )}
            <Button
              onPress={() =>
                switchTo({
                  name: stationInfo.name,
                  machine: stationInfo.id,
                  region: stationInfo.muscle_groups[0],
                })
              }
            >
              {j.draft
                ? lang
                  ? 'Cambiar ejercicio'
                  : 'Use in current workout'
                : lang
                  ? 'Registro personal'
                  : 'Start personal log'}
            </Button>
            <T kind="label">{lang ? 'Alternativas' : 'Similar equipment'}</T>
            {machines
              .filter(
                (m) =>
                  m.id !== focus &&
                  m.muscle_groups.some((g) => stationInfo.muscle_groups.includes(g)),
              )
              .slice(0, 4)
              .map((m) => (
                <Button key={m.id} onPress={() => select(m.id)}>
                  {m.name} · {m.location_in_gym || m.category}
                </Button>
              ))}
          </Box>
        )}
        {!matches.length && (
          <T>
            {lang ? 'No hay resultados.' : 'No machines found. Try a different name or filter.'}
          </T>
        )}
        {matches.map((m) => (
          <Box key={m.id} kind="card">
            <T literal kind="sub">
              {lang ? bilingual(m.name) : m.name}
            </T>
            {state.club?.recent.includes(m.id) && <T kind="notice">Recent activity</T>}
            <T kind="muted">
              {[m.location_in_gym, ...m.muscle_groups].filter(Boolean).join(' · ') || m.category}
            </T>
            <Box kind="row">
              <Button primary onPress={() => station(m.qr_slug)}>
                {lang ? 'Abrir' : 'Open'}
              </Button>
              <Button
                onPress={() => {
                  select(m.id);
                  go('Equipment');
                }}
              >
                {lang ? 'Guía' : 'Guide & swaps'}
              </Button>
              <Button
                active={pinned.includes(m.id)}
                onPress={() =>
                  change({
                    pins: pinned.includes(m.id)
                      ? pinned.filter((p) => p !== m.id)
                      : [...pinned, m.id],
                  })
                }
              >
                {pinned.includes(m.id) ? 'Unpin' : 'Pin'}
              </Button>
            </Box>
          </Box>
        ))}
      </>
    );
  if (page === 'Coach')
    return (
      <>
        <Box kind="accent">
          <T kind="label">Briefing</T>
          <T kind="sub">{state.program?.title || 'Your coaching'}</T>
          <T>
            {history[0]
              ? history[0].name + ' · ' + (history[0].effort || history[0].date)
              : 'Complete your first visit for a personal debrief.'}
          </T>
          <Box kind="row">
            <Button primary onPress={() => open('coaching')}>
              Coach updates
            </Button>
            <Button onPress={() => go('Program')}>Plan</Button>
          </Box>
        </Box>
        {conversation && (
          <Conversation
            kit={kit}
            request={conversation}
            member={source.who.member}
            targets={j.targets}
            visits={j.visits}
            save={(visits) => change({ visits })}
            last={Array.from(latest.values())}
            accept={(target) =>
              change({
                targets: [
                  ...j.targets.filter(
                    (t) => t.name.trim().toLowerCase() !== target.name.trim().toLowerCase(),
                  ),
                  target,
                ],
              })
            }
          />
        )}
        <T kind="sub">Next targets</T>
        <T kind="muted">
          Compare your last set with a personal target. Accepted targets carry into your next
          personal workout. Your trainer’s plan stays unchanged.
        </T>
        {compare && next && (
          <Box kind="card">
            <T>Last · {prescription(compare)}</T>
            <Box kind="row">
              <Field numeric label={'Next · ' + unit} value={weight} onChange={load} />
              <Field numeric label="Reps" value={reps} onChange={count} />
            </Box>
            <Button
              primary
              disabled={
                !weight.trim() ||
                !Number.isInteger(next.reps) ||
                next.reps < 1 ||
                next.reps > 999 ||
                !Number.isFinite(next.load) ||
                next.load < 0 ||
                next.load > 2000
              }
              onPress={() => {
                change({
                  targets: [
                    ...j.targets.filter(
                      (t) => t.name.trim().toLowerCase() !== next.name.trim().toLowerCase(),
                    ),
                    next,
                  ],
                });
                proposal(undefined);
              }}
            >
              Accept target
            </Button>
            <Button onPress={() => proposal(undefined)}>Keep current</Button>
          </Box>
        )}
        {Array.from(latest.values()).map((l) => (
          <Box kind="card" key={l.name}>
            <T>{prescription(l)}</T>
            {j.targets
              .filter((t) => t.name === l.name)
              .map((t) => (
                <T key={t.name} kind="label">
                  Next · {prescription(t)}
                </T>
              ))}
            <Button
              onPress={() => {
                proposal(l);
                load(String(display(convertLoad(l.load, l.unit, unit))));
                count(String(l.reps));
                go('Coach');
              }}
            >
              Compare target
            </Button>
          </Box>
        ))}
      </>
    );
  if (page === 'Community')
    return (
      <>
        <Box kind="hero">
          {state.club && kit.Brand ? (
            <kit.Brand club={state.club} full />
          ) : (
            <>
              <T kind="label">Your club</T>
              <T kind="title">{source.who.club}</T>
            </>
          )}
          <Button primary onPress={() => open('challenges')}>
            Group challenges
          </Button>
        </Box>
        {state.club?.feed !== false && (
          <Button onPress={() => open('community')}>Activity & reactions</Button>
        )}
        <Button onPress={() => open('gym')}>Club overview</Button>
        {state.club?.league !== false && (
          <Button onPress={() => open('league')}>View leaderboard</Button>
        )}
        <Button onPress={() => go('You')}>Sharing & league settings</Button>
      </>
    );
  if (page === 'You')
    return (
      <>
        <Box kind="card">
          <T kind="label">{source.who.club}</T>
          <Button primary onPress={() => open('profile')}>
            Profile & Training DNA
          </Button>
          <Button onPress={() => open('settings')}>Settings & privacy</Button>
          <Button onPress={() => open('alerts')}>Updates & history</Button>
          <Button active={j.reminders} onPress={() => change({ reminders: !j.reminders })}>
            Show open visits in Train · {j.reminders ? 'On' : 'Off'}
          </Button>
          <Button onPress={() => go('Week')}>Training goals</Button>
          <T kind="label">Load preference</T>
          <Box kind="row">
            {(['lbs', 'kg'] as const).map((u) => (
              <Button active={u === unit} key={u} onPress={() => change({ displayUnit: u })}>
                {u}
              </Button>
            ))}
          </Box>
          <T kind="label">Default rest</T>
          <Box kind="row">
            {[0, 30, 60, 90, 120, 180].map((n) => (
              <Button
                key={n}
                active={n === (j.restSeconds ?? 90)}
                onPress={() => change({ restSeconds: n })}
              >
                {n ? n + 's' : 'Off'}
              </Button>
            ))}
          </Box>
        </Box>
        {source.social && <Privacy kit={kit} social={source.social} />}
      </>
    );
  if (page === 'Sync')
    return (
      <>
        <Box kind="card">
          {queued && replay && (
            <Queue
              kit={kit}
              read={queued}
              retry={replay}
              discard={discardPending}
              unit={j.displayUnit || unit}
              machines={machines}
            />
          )}
          <T kind="sub">Personal journal</T>
          <Button
            active={j.automatic !== false}
            onPress={() => change({ automatic: j.automatic === false })}
          >
            Auto sync · {j.automatic !== false ? 'On' : 'Off'}
          </Button>
          <T>
            {j.routines.length} routines · {j.history.length} entries · {j.visits.length} visits
          </T>
          {j.draft && (
            <Button onPress={() => go('Workout')}>
              Restore {j.draft.name} · {j.draft.sets.length} sets
            </Button>
          )}
          <T kind="muted">
            Personal entries save on this device. Sync to use them on another device. Machine
            sessions sync separately.
          </T>
          {conflict ? (
            <>
              <T kind="notice">
                Cloud · {conflict.document.history.length} entries ·{' '}
                {conflict.document.routines.length} routines · {conflict.document.visits.length}{' '}
                visits
              </T>
              {['cloud', 'device'].map((c) => (
                <Button
                  key={c}
                  onPress={() => {
                    if (confirmed === c) {
                      resolve(c === 'cloud');
                      confirm('');
                    } else confirm(c);
                  }}
                >
                  {confirmed === c ? 'Confirm replacement' : 'Keep ' + c + ' copy'}
                </Button>
              ))}
            </>
          ) : (
            <Button primary disabled={state.inFlight} onPress={() => void state.sync()}>
              {snapshot.dirty ? 'Sync changes' : 'Refresh from cloud'}
            </Button>
          )}
        </Box>
      </>
    );
  return null;
}
