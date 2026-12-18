import { NextResponse } from 'next/server';
import { safeKeyEquals } from '@/lib/internalAuth';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const schema = [
  ['training_journals', 'member_id,revision,document'],
  ['workout_set_receipts', 'member_id,request_id'],
  [
    'member_settings',
    'show_on_leaderboard,share_achievements,share_prs_to_feed,show_streak_publicly',
  ],
  ['notification_preferences', 'training_digest,digest_hour'],
  ['training_digest_receipts', '*'],
  ['staff_followups', 'member_id,assigned_to,resolved'],
] as const;

export async function GET(request: Request) {
  const ready = new URL(request.url).searchParams.get('ready') === '1';
  const timestamp = new Date().toISOString();
  const version = process.env.NEXT_PUBLIC_APP_VERSION ?? '0.1.0';
  const reply = (status: number, extra = {}) =>
    NextResponse.json(
      { status: status === 200 ? 'ok' : 'degraded', timestamp, version, ...extra },
      { status, headers: { 'Cache-Control': 'no-store' } },
    );

  // Reserve the more expensive schema check for the release operator.
  if (
    ready &&
    !safeKeyEquals(request.headers.get('x-smartgym-internal-key'), process.env.INTERNAL_WEBHOOK_KEY)
  ) {
    return reply(401);
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return !ready && process.env.NODE_ENV !== 'production'
      ? reply(200, { db: 'skipped' })
      : reply(503);
  }

  try {
    const admin = getSupabaseAdmin();
    const signal = AbortSignal.timeout(5000);
    const checks: ReadonlyArray<readonly [string, string]> = [['gyms', 'id']];
    const results = await Promise.all(
      (ready ? checks.concat(schema) : checks).map(([table, columns]) =>
        admin.from(table).select(columns, { head: true }).limit(1).abortSignal(signal),
      ),
    );
    if (results.some((result) => result.error)) return reply(503);
    return reply(200);
  } catch {
    return reply(503);
  }
}
