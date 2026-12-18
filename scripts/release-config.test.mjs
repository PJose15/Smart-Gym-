import assert from 'node:assert/strict';
import test from 'node:test';
import { createECDH } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { checkRelease, prices, probe } from './release-config.mjs';
import expo from '../apps/mobile/app.config.js';
import next from '../apps/web-admin/next.config.js';

test('Expo Router can decode bilingual deep link parameters with the pinned decoder', () => {
  const mobile = createRequire(new URL('../apps/mobile/package.json', import.meta.url));
  const router = createRequire(mobile.resolve('expo-router/package.json'));
  const query = router('query-string').parse('station=Polea%20alta&locale=Espa%C3%B1ol');
  assert.equal(query.station, 'Polea alta');
  assert.equal(query.locale, 'Español');
});

function fixture() {
  const key = createECDH('prime256v1');
  key.generateKeys();
  return {
    NEXT_PUBLIC_APP_URL: 'https://app.example.org',
    EXPO_PUBLIC_API_URL: 'https://app.example.org',
    NEXT_PUBLIC_SUPABASE_URL: 'https://project.supabase.co',
    EXPO_PUBLIC_SUPABASE_URL: 'https://project.supabase.co',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'sb_publishable_' + 'a'.repeat(23),
    EXPO_PUBLIC_SUPABASE_ANON_KEY: 'sb_publishable_' + 'a'.repeat(23),
    SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_' + 'b'.repeat(23),
    INTERNAL_WEBHOOK_KEY: 'w'.repeat(34),
    NEXT_PUBLIC_VAPID_PUBLIC_KEY: key.getPublicKey().toString('base64url'),
    VAPID_PRIVATE_KEY: key.getPrivateKey().toString('base64url'),
    EAS_PROJECT_ID: '00000000-0000-4000-8000-000000000001',
    GEMINI_API_KEY: 'synthetic-private-value',
    STRIPE_SECRET_KEY: 'sk_test_' + 'c'.repeat(23),
    STRIPE_WEBHOOK_SECRET: 'whsec_synthetic',
    ...Object.fromEntries(prices.map((name, i) => [name, 'price_synthetic' + i])),
  };
}

test('accepts consistent release inputs and keeps sandbox keys out of production', () => {
  const env = fixture();
  assert.deepEqual(checkRelease(env, 'staging'), []);
  assert.deepEqual(checkRelease(env, 'production'), ['STRIPE_SECRET_KEY mode']);
  assert.deepEqual(
    checkRelease(
      { ...env, STRIPE_SECRET_KEY: env.STRIPE_SECRET_KEY.replace('_test_', '_live_') },
      'production',
    ),
    [],
  );
});
test('refuses client secrets, demo flags, mismatched projects, duplicate prices and broken web push', () => {
  const env = fixture();
  for (const change of [
    { NEXT_PUBLIC_DEV_OTP: 'true' },
    { DEMO_ECHO_AGENTS: 'true' },
    { EXPO_PUBLIC_API_URL: 'http://app.example.org' },
    { EXPO_PUBLIC_GEMINI_API_KEY: env.GEMINI_API_KEY },
    { NEXT_PUBLIC_SUPABASE_ANON_KEY: env.SUPABASE_SERVICE_ROLE_KEY },
    { EXPO_PUBLIC_SUPABASE_URL: 'https://other.supabase.co' },
    { INTERNAL_WEBHOOK_KEY: 'weak' },
    { VAPID_PRIVATE_KEY: fixture().VAPID_PRIVATE_KEY },
    { [prices[0]]: env[prices[1]] },
    { CORS_ALLOWED_ORIGINS: '*' },
    { UPTIMIZE_WEBHOOK_URL: 'http://localhost/api/dev/agent-echo' },
  ]) {
    const errors = checkRelease({ ...env, ...change }, 'staging');
    assert.ok(errors.length > 0);
    assert.ok(!errors.join('').includes(env.GEMINI_API_KEY));
  }
});
test('probe refuses other origins and redirects, checks denial before providing its secret', async () => {
  const env = fixture(),
    origin = env.NEXT_PUBLIC_APP_URL;
  const calls = [];
  const request = async (url, options) => {
    calls.push([url, options]);
    return calls.length === 1 ? new Response('', { status: 401 }) : Response.json({ status: 'ok' });
  };
  await assert.rejects(probe(env, 'https://other.example.org', request));
  assert.equal(calls.length, 0);
  await probe(env, origin, request);
  assert.equal(calls.length, 2);
  assert.equal(calls[0][1].headers, undefined);
  assert.equal(calls[1][1].headers['x-smartgym-internal-key'], env.INTERNAL_WEBHOOK_KEY);
  for (const [url, opts] of calls) {
    assert.equal(url, origin + '/api/health?ready=1');
    assert.equal(opts.redirect, 'error');
  }
});
test('hosting does not override member camera permission or enable microphone access', async () => {
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  assert.ok(
    !vercel.headers
      .flatMap((rule) => rule.headers)
      .some((h) => h.key.toLowerCase() === 'permissions-policy'),
  );
  const headers = await next.headers();
  const policy = (rule) => rule.headers.find((h) => h.key === 'Permissions-Policy').value;
  assert.match(policy(headers[0]), /camera=\(\)/);
  assert.match(
    policy(headers.find((rule) => rule.source.includes('program'))),
    /camera=\(self\), microphone=\(\)/,
  );
});
test('device profile builds use the EAS app and matching Android file without exposing server credentials', () => {
  const eas = JSON.parse(readFileSync('apps/mobile/eas.json', 'utf8'));
  const { expo: config } = JSON.parse(readFileSync('apps/mobile/app.json', 'utf8'));
  assert.equal(eas.build.device.ios.simulator, false);
  assert.equal(eas.build.device.android.buildType, 'apk');
  assert.equal(eas.build.production.android.buildType, 'app-bundle');
  assert.equal(eas.build.production.autoIncrement, true);
  assert.equal(config.android.package, config.ios.bundleIdentifier);
  const old = process.env;
  try {
    process.env = { EAS_BUILD_PROFILE: 'device', EAS_BUILD_PLATFORM: 'android' };
    assert.throws(() => expo({ config }), /EAS_PROJECT_ID/);
    Object.assign(process.env, fixture());
    assert.throws(() => expo({ config }), /GOOGLE_SERVICES_JSON/);
    process.env.GOOGLE_SERVICES_JSON = '/tmp/file.json';
    const result = expo({ config });
    assert.equal(result.android.googleServicesFile, process.env.GOOGLE_SERVICES_JSON);
    assert.equal(result.extra.eas.projectId, process.env.EAS_PROJECT_ID);
    assert.ok(!JSON.stringify(result).includes(process.env.SUPABASE_SERVICE_ROLE_KEY));
  } finally {
    process.env = old;
  }
});
