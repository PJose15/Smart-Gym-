/** @jest-environment node */
import { NextRequest } from 'next/server';
import { POST } from '../phone/route';
const mockSend = jest.fn();
jest.mock('@supabase/supabase-js', () => ({
  createClient: () => ({ auth: { signInWithOtp: mockSend } }),
}));
const login = (phone = '+15551234567') =>
  POST(
    new NextRequest('https://app.example/api/auth/phone', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),
  );
beforeEach(() => {
  jest.replaceProperty(process, 'env', {
    ...process.env,
    NODE_ENV: 'production',
    NEXT_PUBLIC_DEV_OTP: 'true',
  });
  mockSend.mockResolvedValue({ error: null });
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

it('always calls the provider for returning members in production', async () => {
  const res = await login();
  expect(mockSend).toHaveBeenCalledWith({
    phone: '+15551234567',
    options: { shouldCreateUser: false },
  });
  expect(await res.json()).toMatchObject({ success: true, dev: false });
});
it('rejects malformed numbers before contacting the SMS provider', async () => {
  expect((await login('12345abcde')).status).toBe(400);
  expect(mockSend).not.toHaveBeenCalled();
});
