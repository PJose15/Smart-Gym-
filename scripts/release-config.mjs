import { createECDH } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const prices = ['STARTER', 'GROWTH', 'PRO'].flatMap((tier) =>
  ['MONTHLY', 'ANNUAL'].map((interval) => 'STRIPE_PRICE_' + tier + '_' + interval),
);

function validOrigin(value) {
  try {
    const url = new URL(value);
    return (
      url.origin === value &&
      url.protocol === 'https:' &&
      url.hostname.includes('.') &&
      !/^(127\.|0\.0\.0\.0$)|\.(local|localhost|example|invalid)$/.test(url.hostname)
    );
  } catch {
    return false;
  }
}

function validKey(value, role, origin) {
  const prefix = role === 'anon' ? 'sb_publishable_' : 'sb_secret_';
  if (value?.startsWith(prefix)) return value.length > prefix.length + 15;
  try {
    const parts = value.split('.');
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    return (
      parts.length === 3 &&
      Boolean(parts[2]) &&
      claims.role === role &&
      (!claims.exp || claims.exp * 1000 > Date.now()) &&
      (!claims.ref || new URL(origin).hostname === claims.ref + '.supabase.co')
    );
  } catch {
    return false;
  }
}

// Offline shape and consistency checks only. Never return or print supplied values.
export function checkRelease(env, stage) {
  const failures = [];
  if (!['staging', 'production'].includes(stage)) return ['Choose staging or production'];
  const required = [
    'NEXT_PUBLIC_APP_URL',
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'INTERNAL_WEBHOOK_KEY',
    'GEMINI_API_KEY',
    'NEXT_PUBLIC_VAPID_PUBLIC_KEY',
    'VAPID_PRIVATE_KEY',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'EXPO_PUBLIC_SUPABASE_URL',
    'EXPO_PUBLIC_SUPABASE_ANON_KEY',
    'EXPO_PUBLIC_API_URL',
    'EAS_PROJECT_ID',
    ...prices,
  ];
  for (const name of required) {
    const value = env[name];
    if (
      !value ||
      value !== value.trim() ||
      /placeholder|your-project|your-anon|your-service|changeme/i.test(value)
    )
      failures.push(name);
  }
  for (const name of [
    'NEXT_PUBLIC_APP_URL',
    'EXPO_PUBLIC_API_URL',
    'NEXT_PUBLIC_SUPABASE_URL',
    'EXPO_PUBLIC_SUPABASE_URL',
  ]) {
    if (env[name] && !validOrigin(env[name]))
      failures.push(name + ' requires an HTTPS origin without a path');
  }
  for (const [a, b] of [
    ['NEXT_PUBLIC_APP_URL', 'EXPO_PUBLIC_API_URL'],
    ['NEXT_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_URL'],
  ]) {
    if (env[a] !== env[b]) failures.push(a + ' must match ' + b);
  }
  if (env.CORS_ALLOWED_ORIGINS?.split(',').some((o) => !validOrigin(o.trim())))
    failures.push('CORS_ALLOWED_ORIGINS');
  for (const name of [
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'EXPO_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  ]) {
    const role = name === 'SUPABASE_SERVICE_ROLE_KEY' ? 'service_role' : 'anon';
    if (env[name] && !validKey(env[name], role, env.NEXT_PUBLIC_SUPABASE_URL))
      failures.push(name + ' key type, project or expiry');
  }
  if (
    env.INTERNAL_WEBHOOK_KEY &&
    (env.INTERNAL_WEBHOOK_KEY.length < 32 ||
      env.INTERNAL_WEBHOOK_KEY === env.SUPABASE_SERVICE_ROLE_KEY)
  )
    failures.push('Use an independent INTERNAL_WEBHOOK_KEY of at least 32 characters');
  const privateValues = new Set(
    [
      'SUPABASE_SERVICE_ROLE_KEY',
      'GEMINI_API_KEY',
      'INTERNAL_WEBHOOK_KEY',
      'STRIPE_SECRET_KEY',
      'STRIPE_WEBHOOK_SECRET',
      'VAPID_PRIVATE_KEY',
      'UPTIMIZE_API_KEY',
    ]
      .map((k) => env[k])
      .filter(Boolean),
  );
  for (const [key, value] of Object.entries(env)) {
    if (
      value &&
      /^(EXPO|NEXT)_PUBLIC_/.test(key) &&
      (privateValues.has(value) ||
        /SECRET|SERVICE_ROLE|PRIVATE_KEY|GEMINI_API_KEY|WEBHOOK_KEY/.test(key) ||
        /^(sk_(test|live)_|sb_secret_|whsec_)/.test(value))
    ) {
      failures.push('Remove a server credential from public build variables');
      break;
    }
  }
  for (const flag of ['NEXT_PUBLIC_DEV_OTP', 'DEMO_ECHO_AGENTS']) {
    if (env[flag] && env[flag] !== 'false') failures.push('Disable ' + flag);
  }
  if (env.EAS_PROJECT_ID && !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(env.EAS_PROJECT_ID))
    failures.push('EAS_PROJECT_ID UUID');
  if (env.UPTIMIZE_API_KEY || env.UPTIMIZE_WEBHOOK_URL) {
    try {
      const u = new URL(env.UPTIMIZE_WEBHOOK_URL);
      if (
        !validOrigin(u.origin) ||
        u.username ||
        u.password ||
        u.pathname.includes('/api/dev/') ||
        !env.UPTIMIZE_API_KEY
      )
        throw Error();
    } catch {
      failures.push(
        'UPTIMIZE_WEBHOOK_URL and UPTIMIZE_API_KEY must be configured together for an HTTPS service',
      );
    }
  }
  const mode = stage === 'production' ? 'live' : 'test';
  if (env.STRIPE_SECRET_KEY && !env.STRIPE_SECRET_KEY.startsWith('sk_' + mode + '_'))
    failures.push('STRIPE_SECRET_KEY mode');
  if (
    env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY &&
    !env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.startsWith('pk_' + mode + '_')
  )
    failures.push('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY mode');
  if (env.STRIPE_WEBHOOK_SECRET && !env.STRIPE_WEBHOOK_SECRET.startsWith('whsec_'))
    failures.push('STRIPE_WEBHOOK_SECRET format');
  if (
    prices.every((p) => env[p]) &&
    (prices.some((p) => !/^price_[a-zA-Z0-9]+$/.test(env[p])) ||
      new Set(prices.map((p) => env[p])).size !== 6)
  )
    failures.push('Use six distinct Stripe price IDs');
  if (env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) {
    try {
      const curve = createECDH('prime256v1');
      curve.setPrivateKey(Buffer.from(env.VAPID_PRIVATE_KEY, 'base64url'));
      if (
        curve.getPublicKey().toString('base64url') !== env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
        (env.VAPID_PUBLIC_KEY && env.VAPID_PUBLIC_KEY !== env.NEXT_PUBLIC_VAPID_PUBLIC_KEY)
      )
        throw Error();
    } catch {
      failures.push('VAPID key pair mismatch');
    }
  }
  return failures;
}

export async function probe(env, origin, request = fetch) {
  if (!validOrigin(origin) || origin !== env.NEXT_PUBLIC_APP_URL || !env.INTERNAL_WEBHOOK_KEY)
    throw Error('Explicit trusted probe origin required');
  const options = { redirect: 'error', signal: AbortSignal.timeout(10000) };
  const denied = await request(origin + '/api/health?ready=1', options);
  if (denied.status !== 401) throw Error('Readiness protection failed');
  const result = await request(origin + '/api/health?ready=1', {
    ...options,
    headers: { 'x-smartgym-internal-key': env.INTERNAL_WEBHOOK_KEY },
  });
  if (!result.ok || (await result.json()).status !== 'ok') throw Error('Readiness check failed');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , stage, option, ...extra] = process.argv;
  const failures = checkRelease(process.env, stage);
  if (extra.length || (option && !option.startsWith('--probe=')))
    failures.push('Unexpected option');
  if (failures.length) {
    console.error(
      'Release configuration incomplete\n' + failures.map((f) => '  - ' + f).join('\n'),
    );
    process.exitCode = 1;
  } else if (option) {
    try {
      await probe(process.env, option.slice('--probe='.length));
      console.log('Configuration shape, access control and hosted schema probe passed.');
    } catch {
      console.error(
        'Hosted probe failed. Check the trusted origin, deployment access, server configuration and migrations.',
      );
      process.exitCode = 1;
    }
  } else
    console.log(
      'Configuration shape passed offline. Service connectivity and signing still need verification.',
    );
}
