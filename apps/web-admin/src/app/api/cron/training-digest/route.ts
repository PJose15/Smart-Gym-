import { NextResponse } from 'next/server';
import { safeKeyEquals } from '@/lib/internalAuth';
import { createClient } from '@supabase/supabase-js';
import { sendNotification } from '@/lib/notifications/dispatcher';

type Digest = {
  recipient: string;
  club: string;
  cadence: 'daily' | 'weekly';
  planned: number;
  days: number;
  locale: string;
};
export async function POST(request: Request) {
  const key = process.env.INTERNAL_WEBHOOK_KEY;
  if (!key || !safeKeyEquals(request.headers.get('x-smartgym-internal-key'), key))
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
  const { data, error } = await admin.rpc('claim_training_digests');
  if (error) return NextResponse.json({ error: 'Digest unavailable' }, { status: 503 });
  const rows: Digest[] = data || [];
  let failed = 0;
  for (let i = 0; i < rows.length; i += 8) {
    await Promise.all(
      rows.slice(i, i + 8).map(async (d) => {
        const es = d.locale === 'es';
        const title = es ? 'Tu entrenamiento' : 'Your training brief';
        const today = es
          ? 'Sesiones pendientes hoy · ' + d.planned
          : 'Open visits today · ' + d.planned;
        const recap = es
          ? 'Días en máquinas durante los últimos 7 días · ' + d.days
          : 'Machine days in the last 7 days · ' + d.days;
        const status = await sendNotification({
          gym_id: d.club,
          member_id: d.recipient,
          type: 'weekly_summary',
          title,
          body: d.cadence === 'weekly' ? recap + '\n' + today : today,
          data: { view: d.cadence === 'weekly' ? 'Week' : 'Agenda' },
        });
        if (status === 'error') failed++;
      }),
    );
  }
  return NextResponse.json({ claimed: rows.length, failed });
}
