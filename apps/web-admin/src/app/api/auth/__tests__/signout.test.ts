/** @jest-environment node */
import { NextRequest } from 'next/server';
import { POST } from '../signout/route';

const mockSignOut = jest.fn();
jest.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({ auth: { signOut: mockSignOut } }),
}));
it('reports an auth provider failure and allows retry', async () => {
  const request = new NextRequest('https://app.example/api/auth/signout', { method: 'POST' });
  mockSignOut
    .mockResolvedValueOnce({ error: { message: 'sensitive' } })
    .mockResolvedValueOnce({ error: null });
  const failure = await POST(request);
  expect(failure.status).toBe(503);
  expect(await failure.text()).not.toContain('sensitive');
  expect(await (await POST(request)).json()).toEqual({ ok: true });
});
