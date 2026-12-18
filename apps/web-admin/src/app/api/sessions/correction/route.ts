import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyMember } from '@/lib/auth/verifyMember';
import { resolveMemberGym } from '@/lib/auth/tenant';
import { uuidString } from '@/lib/validation/uuid';
import { setSchema } from '@/lib/validation/session';
import { checkRateLimit } from '@/lib/rateLimit';

const correction = setSchema
  .pick({ weight_lbs: true, reps: true })
  .extend({
    member_id: uuidString,
    session_id: uuidString,
    updated_at: z.string().datetime({ offset: true }),
    set_number: z.number().int().positive().max(10000),
  })
  .strict();
export async function POST(request: NextRequest) {
  const parsed = correction.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid set' }, { status: 400 });
  const data = parsed.data;
  const user = await verifyMember(data.member_id, request);
  if (user instanceof NextResponse) return user;
  const gym = await resolveMemberGym(user.admin, user.member_id);
  if (!gym) return NextResponse.json({ error: 'Member unavailable' }, { status: 403 });
  const limit = checkRateLimit('logbook:' + user.member_id, 60, 60000);
  if (limit) return limit;
  const { data: session, error } = await user.admin.rpc('correct_machine_set', {
    p_member: user.member_id,
    p_gym: gym,
    p_session: data.session_id,
    p_updated: data.updated_at,
    p_number: data.set_number,
    p_load: data.weight_lbs,
    p_reps: data.reps,
  });
  if (error || !session)
    return NextResponse.json(
      { error: 'Reload this session and review the current values.' },
      { status: error?.code === 'P0001' ? 409 : error?.code === '22023' ? 400 : error ? 503 : 404 },
    );
  return NextResponse.json({
    sets: session.sets,
    updated_at: session.updated_at,
    total_volume_lbs: session.total_volume_lbs,
  });
}
