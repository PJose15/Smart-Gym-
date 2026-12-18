import { NextRequest, NextResponse } from 'next/server';
import { verifyMember } from '@/lib/auth/verifyMember';
import { validateUUIDs } from '@/lib/validation/uuid';

export async function GET(
  req: NextRequest,
  { params: routeParams }: { params: Promise<{ memberId: string }> }
) {
  const params = await routeParams;
  try {
    const uuidError = validateUUIDs({ memberId: params.memberId });
    if (uuidError) return uuidError;
    const auth = await verifyMember(params.memberId);
    if (auth instanceof NextResponse) return auth;
    const { admin } = auth;

    const days = Math.min(
      Number(req.nextUrl.searchParams.get('days')) || 30,
      90
    );
    const since = new Date();
    since.setDate(since.getDate() - days);

    const { data, error } = await admin
      .from('member_readiness_cache')
      .select('cache_date, score, zone')
      .eq('member_id', params.memberId)
      .gte('cache_date', since.toISOString().split('T')[0])
      .order('cache_date', { ascending: false });

    if (error)
      return NextResponse.json(
        { error: 'Failed to fetch history' },
        { status: 500 }
      );
    return NextResponse.json({ history: data ?? [], days });
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
