import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { phoneSchema, phoneLoginSchema } from '@/lib/validation/auth';
import { checkRateLimit } from '@/lib/rateLimit';

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

/**
 * POST /api/auth/phone
 * Sends OTP to the provided phone number via Supabase Auth.
 * In dev mode (NEXT_PUBLIC_DEV_OTP=true), skips real OTP.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Login mode when no gym_id is supplied (returning member requesting a
    // sign-in code). Scan/onboard mode carries gym_id + name.
    const isLogin = !body?.gym_id;

    let phone: string;
    let name: string | undefined;
    let gym_id: string | undefined;

    if (isLogin) {
      const parsed = phoneLoginSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || 'Invalid input' },
          { status: 400 }
        );
      }
      phone = parsed.data.phone;
    } else {
      const parsed = phoneSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || 'Invalid input' },
          { status: 400 }
        );
      }
      phone = parsed.data.phone;
      name = parsed.data.name;
      gym_id = parsed.data.gym_id;
    }

    // Pre-auth: per-IP overall cap + per-IP+phone cap (see auth/lookup BE-H6).
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const ipLimited = checkRateLimit(`auth-phone-ip:${ip}`, 15, 900_000);
    if (ipLimited) return ipLimited;
    const limited = checkRateLimit(`auth-phone:${ip}:${phone}`, 5, 900_000);
    if (limited) return limited;

    const isDev = process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_DEV_OTP === 'true';

    if (isDev) {
      // Dev bypass — no real OTP sent, code "123456" will be accepted
      return NextResponse.json({
        success: true,
        dev: true,
        message: 'Dev mode: use code 123456',
      });
    }

    // Production: send OTP via Supabase Auth. In login mode, shouldCreateUser
    // is false so a code only goes to already-registered members (no account
    // creation, no enumeration of unregistered numbers into new users).
    const admin = getAdminClient();

    const { error } = await admin.auth.signInWithOtp({
      phone,
      options: isLogin
        ? { shouldCreateUser: false }
        : { data: { display_name: name, gym_id } },
    });

    if (error) {
      console.error('OTP provider rejected the request', error.status);

      if (error.status === 429 || error.message?.includes('rate')) {
        return NextResponse.json(
          { error: 'Too many attempts. Please wait a moment.' },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to send verification code' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      dev: false,
      message: 'Verification code sent',
    });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
