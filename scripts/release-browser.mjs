// Exercise the production Next build and Expo Router web export in a clean Chrome profile.
// Only localhost assets go over the wire. All member traffic uses synthetic fixtures.
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { once } from 'node:events';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const expoRoot = resolve(process.env.EXPO_EXPORT_DIR || 'apps/mobile/dist');
const web = 'http://127.0.0.1:42873';
const env = {
  ...process.env,
  NEXT_PUBLIC_SUPABASE_URL: 'https://placeholder.supabase.co',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'placeholder',
  NEXT_PUBLIC_APP_URL: web,
  SUPABASE_SERVICE_ROLE_KEY: 'placeholder',
  NEXT_TELEMETRY_DISABLED: '1',
};
const mobileServer = createServer(async (req, res) => {
  const file = resolve(expoRoot, '.' + new URL(req.url, web).pathname);
  if (!file.startsWith(expoRoot + sep) && file !== expoRoot) return res.writeHead(403).end();
  const ext = extname(file);
  const mime = {
    '.js': 'text/javascript',
    '.ttf': 'font/ttf',
    '.woff2': 'font/woff2',
    '.css': 'text/css',
    '.png': 'image/png',
    '.webp': 'image/webp',
  };
  try {
    const data = await readFile(ext ? file : resolve(expoRoot, 'index.html'));
    res
      .writeHead(200, {
        'content-type': ext ? mime[ext] || 'application/octet-stream' : 'text/html; charset=utf-8',
      })
      .end(data);
  } catch {
    res.writeHead(404).end();
  }
});
const next = spawn(
  process.execPath,
  [
    require.resolve('next/dist/bin/next', { paths: [resolve('apps/web-admin')] }),
    'start',
    '-H',
    '127.0.0.1',
    '-p',
    '42873',
  ],
  { cwd: 'apps/web-admin', env, stdio: ['ignore', 'pipe', 'inherit'] },
);
let browser,
  started = false;
next.stdout.on('data', (data) => {
  if (data.toString().includes('Ready')) started = true;
});
const user = {
  id: '00000000-0000-4000-8000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  user_metadata: {},
  app_metadata: {},
};
const member = {
  user_id: user.id,
  id: '00000000-0000-4000-8000-000000000002',
  gym_id: '00000000-0000-4000-8000-000000000003',
  display_name: 'Kai Tester',
  first_name: 'Kai',
  smartgym_score: 0,
  current_streak: 0,
};
const gym = { id: member.gym_id, name: 'Test Club', slug: 'club' };
const level = {
  level: 1,
  name: 'Starter',
  color: '#ff7488',
  progressPct: 0,
  pointsToNext: 50,
  score: 0,
};
const stats = {
  total_workouts: 0,
  total_volume_lbs: 0,
  total_sets: 0,
  total_duration_min: 0,
  avg_workouts_per_week: 0,
  current_streak: 0,
  avg_per_week: 0,
};
const period = { hours: { 6: 1 }, total: 1, before: 0, peak: 6 };
const responses = {
  settings: {
    weight_unit: 'lbs',
    date_format: 'MM/DD/YYYY',
    profile_visible: false,
    show_on_leaderboard: false,
    share_achievements: false,
    share_prs_to_feed: false,
    show_streak_publicly: false,
    share_weight_with_trainer: false,
    share_workout_with_trainer: false,
    show_body_weight: false,
  },
  me: { user_id: user.id, gym_id: gym.id, role: 'owner', full_name: 'Kai Trainer', gym },
  'onboarding-status': {
    checklist: { has_machine: true, has_members: true, has_shared_qr: true },
    trial: { is_trialing: false, days_remaining: null },
  },
  dashboard: {
    metrics: {
      total_members: 1,
      active_members_7d: 1,
      workouts_this_week: 1,
      workouts_change_pct: 0,
      total_machines: 1,
      machines_needing_maintenance: 0,
    },
    machine_performance: [],
    peak_hours: [],
  },
  activity: [],
  'at-risk': [],
  'hourly-sessions': { hour: 6, today: period, week: { ...period, hours: { 6: 5 }, total: 5 } },
  today: { members_training_now: [], todays_sessions: [], attention_items: [], recent_prs: [] },
  followups: { rows: [], self: user.id, members: [], staff: [] },
  home: {
    hero: {
      variant: 'today-fresh',
      greeting: 'Hello Kai',
      headline: 'Welcome',
      subline: 'Ready to train?',
      metric: null,
      gradient: '#121214',
      accent: '#ff7488',
    },
    level,
    today_sessions: [],
    program: null,
    challenge: null,
    feed: [],
    stats: {
      sessions_this_week: 0,
      volume_this_week_lbs: 0,
      prs_this_month: 0,
      all_time_sessions: 0,
      all_time_volume_lbs: 0,
    },
    readiness: null,
    muscleMap: null,
  },
  profile: {
    member: { ...member, joined_gym_at: '2026-12-01' },
    level: { ...level, current: level, next: null },
    stats,
    streak: { current: 0, best: 0 },
    achievements: [],
    favorite_machines: [],
  },
  progress: {
    stats,
    weekly_volume: [],
    personal_records: [],
    recent_workouts: [],
    workout_dates: [],
  },
};
const session = {
  user,
  access_token: 'fixture-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: 'fixture-refresh',
  token_type: 'bearer',
};
const failures = [];
try {
  mobileServer.listen(0, '127.0.0.1');
  await once(mobileServer, 'listening');
  const mobile = 'http://127.0.0.1:' + mobileServer.address().port;
  for (let i = 0; i < 80 && !started && next.exitCode === null; i++)
    await new Promise((r) => setTimeout(r, 250));
  assert(started, 'Start Next with a production build');
  for (const path of [
    '/api/health?ready=1',
    '/api/staff/followups',
    '/api/owner/hourly-sessions?compare=1',
    '/api/sessions/correction',
    '/api/cron/training-digest',
  ]) {
    const post = path.includes('correction') || path.includes('cron/');
    const response = await fetch(
      web + path,
      post
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              member_id: member.id,
              session_id: gym.id,
              set_number: 1,
              reps: 8,
              weight_lbs: 55,
              updated_at: new Date().toISOString(),
            }),
          }
        : {},
    );
    console.log(path, response.status);
    if (![401, 403].includes(response.status))
      failures.push([path, 'Expected unauthenticated denial']);
  }
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const [base, path, width, signed] of [
    [web, '/auth', 320],
    [web, '/staff/login', 390],
    [web, '/admin/login', 1280],
    [web, '/signup', 390],
    [web, '/program/train', 375, true],
    [web, '/home', 390, true],
    [web, '/profile', 390, true],
    [web, '/profile/settings', 320, true],
    [web, '/progress', 390, true],
    [web, '/trainer/today', 390],
    [web, '/trainer/today', 1280],
    [web, '/owner/dashboard', 390],
    [web, '/owner/dashboard', 1280],
    [mobile, '/auth', 375],
    [mobile, '/train', 375, true],
  ]) {
    const isExpo = base === mobile;
    let savedPreferences;
    const title = (isExpo ? 'Expo' : 'Web') + path + ' ' + width;
    let interruptMembership = path === '/home';
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      locale: 'en-US',
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    page.on('pageerror', (err) => failures.push([title, err.message.slice(0, 200)]));
    page.setDefaultTimeout(12000);
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin === base && !url.pathname.startsWith('/api/')) {
        // Never forward the test cookie to server middleware.
        const headers = route.request().headers();
        delete headers.cookie;
        return route.continue({ headers });
      }
      const name = url.pathname.split('/').pop();
      if (name === 'members' && interruptMembership && route.request().method() === 'GET') {
        interruptMembership = false;
        return route.fulfill({
          status: 403,
          headers: { 'access-control-allow-origin': base },
          json: { message: 'Unavailable' },
        });
      }
      if (name === 'settings' && route.request().method() === 'PUT')
        savedPreferences = route.request().postDataJSON();
      if (name === 'signout') return route.fulfill({ status: 503, json: { error: 'Unavailable' } });
      const one = route.request().headers().accept?.includes('object');
      const row = {
        members: member,
        gyms: gym,
        member_settings: { weight_unit: 'lbs' },
        users: user,
      }[name];
      const json = url.pathname.startsWith('/api/')
        ? responses[name] || { data: [], count: 0, notifications: [], unread: 0 }
        : name === 'user'
          ? user
          : name === 'club_home'
            ? null
            : one
              ? row || null
              : row
                ? [row]
                : [];
      return route.fulfill({
        status: 200,
        headers: {
          'access-control-allow-origin': base,
          'access-control-allow-headers': '*',
          'access-control-allow-methods': '*',
          'content-type': 'application/json',
        },
        body: JSON.stringify(json),
      });
    });
    if (signed)
      await page.addInitScript(
        ({ session, cookie, isExpo }) => {
          if (isExpo) localStorage.setItem('sb-placeholder-auth-token', JSON.stringify(session));
          else {
            let memory = 'sb-placeholder-auth-token=base64-' + cookie;
            Object.defineProperty(document, 'cookie', {
              configurable: true,
              get: () => memory,
              set: (value) => {
                if (value.startsWith('sb-placeholder-auth-token=')) memory = value.split(';')[0];
              },
            });
          }
        },
        { session, cookie: Buffer.from(JSON.stringify(session)).toString('base64url'), isExpo },
      );
    if (path === '/profile/settings') {
      await page.addInitScript(() => localStorage.setItem('signature:language', 'es'));
      page.on('dialog', (dialog) => dialog.accept());
    }
    try {
      await page.goto(base + path, { waitUntil: 'networkidle' });
      if (path === '/home') {
        await page.getByRole('button', { name: 'Retry' }).click();
        await page.getByText('Freestyle session', { exact: true }).waitFor();
        assert.equal(new URL(page.url()).pathname, '/home');
        assert(
          await page.evaluate(() => document.featurePolicy.allowsFeature('camera')),
          'SPA camera policy blocked',
        );
      }
      await page.evaluate(() => document.fonts.ready);
      const body = await page.locator('body').innerText();
      console.log(title, new URL(page.url()).pathname, body.replaceAll('\n', ' ').slice(0, 185));
      if (/something went wrong|application error/i.test(body))
        failures.push([title, 'Unexpected error screen']);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
        console.log(
          'overflow',
          await page.evaluate(() =>
            [...document.querySelectorAll('main *')]
              .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
              .slice(0, 6)
              .map((e) => e.outerHTML.slice(0, 182)),
          ),
        );
      if (
        !body.trim() ||
        (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
      )
        failures.push([title, 'Empty or horizontal overflow']);
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const issues = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
          })
        ).violations.map((v) => [
          v.id,
          v.nodes.map((n) => [n.html.slice(0, 215), n.failureSummary.slice(-165)]).slice(0, 5),
        ]),
      );
      if (issues.length) failures.push([title, issues]);
      if (path === '/profile/settings') {
        await page.getByLabel('Unidad de peso').selectOption('kg');
        await page.getByLabel('Compartir mi peso con mi entrenador').check();
        await page.getByRole('button', { name: 'Guardar ajustes' }).click();
        await page.getByText('Ajustes guardados').waitFor();
        assert.equal(savedPreferences.weight_unit, 'kg');
        assert.equal(savedPreferences.share_weight_with_trainer, true);
        assert.equal(savedPreferences.show_on_leaderboard, false);
        await page.getByRole('button', { name: 'Cerrar sesión' }).click();
        await page.getByText('No se pudo cerrar la sesión. Inténtalo de nuevo.').waitFor();
        assert.equal(new URL(page.url()).pathname, '/profile/settings');
      }
      if (path === '/trainer/today') assert(body.includes('Training Now'), 'Trainer desk missing');
      if (path === '/owner/dashboard') {
        assert(body.includes('Gym overview'), 'Owner metrics missing');
        await page.getByText('Last 7 days', { exact: true }).click();
        await page
          .getByText('5 starts · 0 in the same period last week', { exact: true })
          .waitFor();
      }
      if (path === '/auth') {
        assert(!body.includes('Member roster'), 'Public login exposed the staff rail');
        if (!isExpo) {
          await page.getByLabel('Phone number').fill('+15555550123');
          await page.getByRole('button', { name: 'Send code' }).click();
          await page.getByLabel('Verification code').fill('123456');
          await page.getByText('Use a different number', { exact: false }).click();
        }
        await page.getByText('Español', { exact: false }).click();
        await page.getByText('Número de teléfono', { exact: false }).first().waitFor();
        await page.reload({ waitUntil: 'networkidle' });
        await page.getByText('Número de teléfono', { exact: false }).first().waitFor();
      }
      if (signed && path.endsWith('/train')) {
        await page.getByText('Start free workout', { exact: true }).click();
        await page.getByLabel('Exercise', { exact: true }).fill('Cable row');
        await page.getByLabel('Load · lbs', { exact: true }).fill('55');
        await page.getByLabel('Reps', { exact: true }).fill('8');
        await page.getByText('Add set', { exact: true }).click();
        await page.getByText('Review workout', { exact: true }).click();
        await page.getByText('On target', { exact: true }).click();
        await page.getByText('Confirm and save', { exact: true }).click();
        await page.getByText('Save as routine', { exact: true }).click();
        await page.getByText('Save routine', { exact: true }).click();
        await page.reload({ waitUntil: 'networkidle' });
        await page.getByText('Routines', { exact: true }).first().click();
        await page
          .getByText(/Cable row/)
          .first()
          .waitFor();
        await page.getByText('Español', { exact: true }).click();
        await page.getByText('Rutinas', { exact: true }).first().waitFor();
        console.log(title, 'completed, saved, reopened and localized routine');
      }
    } catch (e) {
      failures.push([title, e.message.slice(0, 300)]);
    } finally {
      await page.close();
    }
  }
  if (failures.length) {
    console.error(JSON.stringify(failures, null, 1));
    process.exitCode = 1;
  }
} finally {
  await browser?.close();
  next.kill('SIGTERM');
  mobileServer.close();
}
