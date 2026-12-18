import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

  const limited = checkRateLimit(`auth-signout:${ip}`, 10, 60_000);
  if (limited) return limited;

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) return NextResponse.json({ error: 'Sign out failed' }, { status: 503 });
  return NextResponse.json({ ok: true });
}
