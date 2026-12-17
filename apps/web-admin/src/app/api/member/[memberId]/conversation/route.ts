import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyMember } from '@/lib/auth/verifyMember';
import { resolveMemberGym } from '@/lib/auth/tenant';
import { checkRateLimit } from '@/lib/rateLimit';
import { validateUUIDs, uuidString } from '@/lib/validation/uuid';

type Route = { params: Promise<{ memberId: string }> };
const reply = z.object({ trainer: uuidString, text: z.string().trim().min(1).max(1000) }).strict();
function fail(status: number) {
  return NextResponse.json({ error: 'Conversation unavailable' }, { status });
}
async function context(request: NextRequest, route: Route) {
  const { memberId } = await route.params;
  const invalid = validateUUIDs({ memberId });
  if (invalid) return invalid;
  const auth = await verifyMember(memberId, request);
  if (auth instanceof NextResponse) return auth;
  const limited = checkRateLimit(
    'member-conversation:' + request.method + ':' + auth.member_id,
    request.method === 'POST' ? 20 : 60,
    60000,
  );
  if (limited) return limited;
  const gym = await resolveMemberGym(auth.admin, auth.member_id);
  if (!gym) return fail(403);
  return { db: auth.admin, member: auth.member_id, gym };
}
// Only staff who started a thread with this member can receive a reply.
export async function GET(req: NextRequest, route: Route) {
  try {
    const ctx = await context(req, route);
    if (ctx instanceof NextResponse) return ctx;
    const { db, gym, member } = ctx;
    const { data: messages, error } = await db
      .from('trainer_member_messages')
      .select('id,trainer_id,sender_type,message_text,sent_at')
      .eq('member_id', member)
      .eq('gym_id', gym)
      .eq('is_deleted_by_member', false)
      .order('sent_at', { ascending: false })
      .limit(100);
    if (error || !messages) return fail(503);
    const ids = Array.from(
      new Set(messages.filter((m) => m.sender_type === 'trainer').map((m) => m.trainer_id)),
    );
    if (!ids.length)
      return NextResponse.json([], { headers: { 'Cache-Control': 'private, no-store' } });
    const staff = await db
      .from('gym_memberships')
      .select('user_id')
      .eq('gym_id', gym)
      .eq('status', 'active')
      .in('role', ['trainer', 'owner'])
      .in('user_id', ids);
    if (staff.error || !staff.data) return fail(503);
    const active = staff.data.map((s) => s.user_id);
    if (!active.length)
      return NextResponse.json([], { headers: { 'Cache-Control': 'private, no-store' } });
    const names = await db.from('users').select('id,display_name').in('id', active);
    if (names.error || !names.data) return fail(503);
    const threads = names.data.map((user) => ({
      trainer: user.id,
      name: user.display_name,
      messages: messages
        .filter((m) => m.trainer_id === user.id)
        .map((m) => ({ id: m.id, from: m.sender_type, text: m.message_text, at: m.sent_at })),
    }));
    return NextResponse.json(threads, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return fail(500);
  }
}
export async function POST(req: NextRequest, route: Route) {
  try {
    const ctx = await context(req, route);
    if (ctx instanceof NextResponse) return ctx;
    const { db, gym, member } = ctx;
    const parsed = reply.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(400);
    const { trainer, text } = parsed.data;
    const { data: staff } = await db
      .from('gym_memberships')
      .select('user_id')
      .eq('gym_id', gym)
      .eq('user_id', trainer)
      .eq('status', 'active')
      .in('role', ['owner', 'trainer'])
      .maybeSingle();
    if (!staff) return fail(404);
    const { data: thread } = await db
      .from('trainer_member_messages')
      .select('id')
      .eq('gym_id', gym)
      .eq('member_id', member)
      .eq('trainer_id', trainer)
      .eq('sender_type', 'trainer')
      .eq('is_deleted_by_member', false)
      .limit(1)
      .maybeSingle();
    if (!thread) return fail(404);
    const { error } = await db
      .from('trainer_member_messages')
      .insert({
        trainer_id: trainer,
        member_id: member,
        gym_id: gym,
        sender_type: 'member',
        message_text: text,
      });
    if (error) return fail(503);
    return NextResponse.json({ sent: true }, { status: 201 });
  } catch {
    return fail(500);
  }
}
