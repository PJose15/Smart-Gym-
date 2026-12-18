import { rhythm } from '@/lib/gymHours';
import { NextResponse } from 'next/server';
import { verifyStaff } from '@/lib/auth/verifyStaff';

export async function GET(request: Request) {
  try {
    const result = await verifyStaff('owner');
    if (result instanceof NextResponse) return result;

    const { admin, gym_id } = result;

    const { data: settings } = await admin
      .from('gym_settings')
      .select('timezone')
      .eq('gym_id', gym_id)
      .maybeSingle();
    const now = new Date();
    const values: string[] = [];
    for (let start = 0; ; start += 500) {
      const { data, error } = await admin
        .from('workout_sessions')
        .select('created_at')
        .eq('gym_id', gym_id)
        .gte('created_at', new Date(now.getTime() - 16 * 86400000).toISOString())
        .lte('created_at', now.toISOString())
        .order('created_at')
        .order('id')
        .range(start, start + 499);
      if (error) throw error;
      values.push(...data.map((row) => row.created_at));
      if (data.length < 500) break;
    }
    const summary = rhythm(now, values, settings?.timezone);
    return NextResponse.json(
      new URL(request.url).searchParams.has('compare') ? summary : { ...summary.today.hours },
    );
  } catch (err) {
    console.error('[owner/hourly-sessions] Error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
