import { NextResponse } from 'next/server';
import { verifyStaff } from '@/lib/auth/verifyStaff';
import { z } from 'zod';
import { validSlot } from '../../../../../../../packages/utils/src/trainingJournal';
const input = z
  .object({
    member_id: z.string().uuid(),
    assigned_to: z.string().uuid(),
    due: z.string().refine((d) => validSlot(d, '12:00')),
    resolved: z.boolean(),
  })
  .strict();
export async function GET() {
  const staff = await verifyStaff();
  if (staff instanceof NextResponse) return staff;
  const { admin, gym_id, role, user_id } = staff;
  let query = admin
    .from('staff_followups')
    .select('member_id,assigned_to,due,resolved,members(display_name,user_id)')
    .eq('gym_id', gym_id)
    .order('due');
  if (role !== 'owner') query = query.eq('assigned_to', user_id);
  const [items, people] = await Promise.all([
    query,
    admin
      .from('gym_memberships')
      .select('user_id,users!gym_memberships_user_id_fkey(display_name)')
      .eq('gym_id', gym_id)
      .eq('status', 'active')
      .in('role', ['owner', 'trainer']),
  ]);
  if (items.error || people.error)
    return NextResponse.json({ error: 'Follow-ups unavailable' }, { status: 503 });
  return NextResponse.json({
    rows: items.data,
    people: people.data,
    self: user_id,
    owner: role === 'owner',
  });
}
export async function POST(request: Request) {
  const staff = await verifyStaff();
  if (staff instanceof NextResponse) return staff;
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: 'Check staff, member and date' }, { status: 400 });
  const { admin, gym_id, role, user_id } = staff;
  const p = parsed.data;
  if (role !== 'owner') {
    const { data, error } = await admin
      .from('staff_followups')
      .update({ resolved: p.resolved, updated_at: new Date().toISOString() })
      .eq('member_id', p.member_id)
      .eq('gym_id', gym_id)
      .eq('assigned_to', user_id)
      .select('member_id')
      .maybeSingle();
    return NextResponse.json({ ok: !!data }, { status: error ? 503 : data ? 200 : 403 });
  }
  const [member, person] = await Promise.all([
    admin
      .from('members')
      .select('id')
      .eq('gym_id', gym_id)
      .eq('id', p.member_id)
      .eq('is_active', true)
      .maybeSingle(),
    admin
      .from('gym_memberships')
      .select('user_id')
      .eq('gym_id', gym_id)
      .eq('status', 'active')
      .eq('user_id', p.assigned_to)
      .in('role', ['trainer', 'owner'])
      .limit(1)
      .maybeSingle(),
  ]);
  if (!member.data || !person.data)
    return NextResponse.json({ error: 'Check active membership' }, { status: 403 });
  const { error } = await admin
    .from('staff_followups')
    .upsert({ ...p, gym_id, updated_at: new Date().toISOString() }, { onConflict: 'member_id' });
  return NextResponse.json({ ok: !error }, { status: error ? 503 : 200 });
}
