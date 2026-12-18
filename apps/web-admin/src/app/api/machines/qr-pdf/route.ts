import { NextRequest, NextResponse } from 'next/server';
import { verifyStaff } from '@/lib/auth/verifyStaff';
import { generateQrPdf } from '@/lib/qr/generateQrPdf';

export async function GET(req: NextRequest) {
  try {
    const result = await verifyStaff('owner');
    if (result instanceof NextResponse) return result;

    const { admin, gym_id } = result;

    // Get gym info
    const { data: gym } = await admin
      .from('gyms')
      .select('name, slug')
      .eq('id', gym_id)
      .single();

    // Get all machines for this gym
    const { data: machines } = await admin
      .from('machines')
      .select('name, qr_slug, equipment_type')
      .eq('gym_id', gym_id).eq('is_active',true)
      .order('name');

    if (!machines || machines.length === 0) {
      return NextResponse.json({ error: 'No machines found' }, { status: 404 });
    }

    const baseUrl = new URL(process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin).origin;
    if(machines.some(m=>!m.qr_slug||!(/^[a-zA-Z0-9_-]{1,128}$/.test(m.qr_slug)))||new Set(machines.map(m=>m.qr_slug)).size!==machines.length)
      return NextResponse.json({error:'Check equipment codes before printing.'},{status:409});
    const check=req.nextUrl.searchParams.get('check');
    if(check){
      const station=machines.find(m=>m.qr_slug===check);
      if(!station)return NextResponse.json({error:'Station unavailable in your gym.'},{status:404});
      return NextResponse.json({name:station.name,gym:gym?.name,url:baseUrl+'/m/'+station.qr_slug});
    }

    const pdfBytes = await generateQrPdf(
      machines,
      gym?.name ?? 'Gym',
      baseUrl
    );

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${(gym?.slug ?? 'gym')}-qr-codes.pdf"`,
      },
    });
  } catch (err) {
    console.error('[machines/qr-pdf] Error:', err);
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}
