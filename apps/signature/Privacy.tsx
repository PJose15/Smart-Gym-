import React, { useEffect, useState } from 'react';
import type { Kit } from './kit';
import { toggles, type Community, type Flag, type Digest } from './community';
import type { Workout } from '../../packages/utils/src/trainingJournal';

export function Privacy({ kit, social }: { kit: Kit; social: Community }) {
  const { Box, T, Button, Field } = kit;
  const [flags, apply] = useState<Record<Flag, boolean>>();
  const [posts, list] = useState<Awaited<ReturnType<Community['posts']>>>([]);
  const [digest, update] = useState<Digest>();
  const [message, report] = useState(''),
    [confirm, ask] = useState(''),
    [busy, wait] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    const fail = () => {
      if (active) report('Some controls are unavailable. Try again.');
    };
    social
      .prefs()
      .then((v) => {
        if (active) apply(v);
      })
      .catch(fail);
    social
      .digest()
      .then((v) => {
        if (active) update(v);
      })
      .catch(fail);
    social
      .posts()
      .then((v) => {
        if (active) list(v);
      })
      .catch(fail);
    return () => {
      active = false;
    };
  }, [social, attempt]);
  async function save(fn: () => Promise<void>) {
    wait(true);
    report('');
    try {
      await fn();
      report('Saved.');
      ask('');
    } catch {
      report('Changes unconfirmed. Reload before retrying.');
    } finally {
      wait(false);
    }
  }
  const time = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  return (
    <Box kind="card">
      <T kind="sub">Privacy & reminders</T>
      {message && (
        <>
          <T kind="notice">{message}</T>
          {message !== 'Saved.' && (
            <Button
              onPress={() => {
                report('');
                retry((n) => n + 1);
              }}
            >
              Reload
            </Button>
          )}
        </>
      )}
      {flags && (
        <>
          {(Object.keys(toggles) as Flag[]).map((k) => (
            <Button
              key={k}
              active={flags[k]}
              disabled={busy}
              onPress={() => {
                if (!flags[k] && confirm !== k) {
                  ask(k);
                  return;
                }
                void save(async () => {
                  await social.change(k, !flags[k]);
                  apply({ ...flags, [k]: !flags[k] });
                });
              }}
            >
              {confirm === k ? 'Confirm · ' : ''}
              {toggles[k]} · {flags[k] ? 'On' : 'Off'}
            </Button>
          ))}
          <T kind="muted">
            Changing automatic posts affects future updates. You can remove a shared workout below.
          </T>
        </>
      )}
      {confirm && <Button onPress={() => ask('')}>Cancel</Button>}
      {digest && (
        <>
          <T kind="sub">Training digest</T>
          <T kind="muted">
            Daily agenda or Monday recap in your inbox. Push requires device permission. Quiet hours
            skip the digest.
          </T>
          <Box kind="row">
            {(['off', 'daily', 'weekly'] as const).map((v) => (
              <Button
                key={v}
                active={v === digest.training_digest}
                onPress={() => update({ ...digest, training_digest: v })}
              >
                {v}
              </Button>
            ))}
          </Box>
          {digest.training_digest !== 'off' && (
            <Field
              numeric
              label="Delivery hour · 0–23"
              value={Number.isInteger(digest.digest_hour) ? String(digest.digest_hour) : ''}
              onChange={(v) => update({ ...digest, digest_hour: v ? Number(v) : NaN })}
            />
          )}
          <T>{digest.timezone}</T>
          <Button
            onPress={() =>
              update({
                ...digest,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
              })
            }
          >
            Use device time zone
          </Button>
          <Button
            active={digest.quiet_hours_enabled}
            onPress={() => update({ ...digest, quiet_hours_enabled: !digest.quiet_hours_enabled })}
          >
            Quiet hours · {digest.quiet_hours_enabled ? 'On' : 'Off'}
          </Button>
          {digest.quiet_hours_enabled && (
            <Box kind="row">
              <Field
                label="From · HH:MM"
                value={digest.quiet_hours_start}
                onChange={(v) => update({ ...digest, quiet_hours_start: v })}
              />
              <Field
                label="Until · HH:MM"
                value={digest.quiet_hours_end}
                onChange={(v) => update({ ...digest, quiet_hours_end: v })}
              />
            </Box>
          )}
          <Button
            primary
            disabled={busy}
            onPress={() => {
              if (
                !time(digest.quiet_hours_start) ||
                !time(digest.quiet_hours_end) ||
                !Number.isInteger(digest.digest_hour) ||
                digest.digest_hour < 0 ||
                digest.digest_hour > 23
              ) {
                report('Check delivery hour and times.');
                return;
              }
              void save(() => social.saveDigest(digest));
            }}
          >
            Save reminders
          </Button>
        </>
      )}
      {posts.length > 0 && <T kind="sub">My shared workouts</T>}
      {posts.map((p) => (
        <Box key={p.id}>
          <T literal>{p.display_text}</T>
          <Button
            disabled={busy}
            onPress={() =>
              confirm !== p.id
                ? ask(p.id)
                : void save(async () => {
                    await social.remove(p.id);
                    list(posts.filter((v) => v.id !== p.id));
                  })
            }
          >
            {confirm === p.id ? 'Confirm removal from feed' : 'Remove post'}
          </Button>
        </Box>
      ))}
    </Box>
  );
}
export function Spotlight({
  entry,
  share,
  social,
  kit,
  total,
}: {
  entry: Workout;
  share: (text: string) => void;
  social?: Community;
  kit: Kit;
  total: string;
}) {
  const { Box, T, Field, Button } = kit;
  const [opened, open] = useState(false),
    [name, include] = useState(false),
    [volume, stats] = useState(false),
    [caption, edit] = useState(''),
    [message, report] = useState(''),
    [pending, wait] = useState(false),
    [review, ask] = useState(false);
  const text = [
    caption.trim() || 'Workout complete',
    name ? entry.name : '',
    entry.date,
    entry.sets.length ? entry.sets.length + ' sets' : '',
    volume ? total : '',
  ]
    .filter(Boolean)
    .join(' · ');
  if (!opened)
    return (
      <>
        <T kind="muted">{message || 'Private summary'}</T>
        <Button
          onPress={() => {
            open(true);
            report('');
          }}
        >
          Share summary…
        </Button>
      </>
    );
  return (
    <Box kind="card">
      <T kind="label">{review ? 'Review · Gym feed' : 'Preview'}</T>
      <T literal>{text}</T>
      {message && <T kind="notice">{message}</T>}
      {!review ? (
        <>
          <Field label="Caption" value={caption} onChange={(s) => edit(s.slice(0, 240))} />
          <Button active={name} onPress={() => include(!name)}>
            Workout name · {name ? 'On' : 'Off'}
          </Button>
          {!!entry.sets.length && (
            <Button active={volume} onPress={() => stats(!volume)}>
              Volume · {volume ? 'On' : 'Off'}
            </Button>
          )}
          <Button onPress={() => share(text)}>Share or copy</Button>
          {social && <Button onPress={() => ask(true)}>Review gym post</Button>}
        </>
      ) : (
        <>
          <T kind="muted">
            Members will see your name and the text above. Remove the post later in You.
          </T>
          <Button
            disabled={pending}
            primary
            onPress={async () => {
              if (!social) return;
              wait(true);
              try {
                await social.publish(text);
                report('Posted to your gym.');
                open(false);
                ask(false);
              } catch (err) {
                report((err as Error).message);
              } finally {
                wait(false);
              }
            }}
          >
            Post to gym
          </Button>
        </>
      )}
      <Button
        disabled={pending}
        onPress={() => {
          ask(false);
          open(false);
          report('');
        }}
      >
        Cancel
      </Button>
    </Box>
  );
}
