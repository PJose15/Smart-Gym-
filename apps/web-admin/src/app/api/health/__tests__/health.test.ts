/** @jest-environment node */
import { GET } from '../route';

const mockQuery = jest.fn();
const mockFrom = jest.fn(() => ({ select: mockQuery }));
jest.mock('@/lib/supabase/admin', () => ({ getSupabaseAdmin: () => ({ from: mockFrom }) }));
const request = (key = '', query = '?ready=1') =>
  new Request('https://app.example/api/health' + query, {
    headers: { 'x-smartgym-internal-key': key },
  });
beforeEach(() => {
  jest.replaceProperty(process, 'env', {
    ...process.env,
    INTERNAL_WEBHOOK_KEY: 'internal',
    NODE_ENV: 'production',
    NEXT_PUBLIC_SUPABASE_URL: 'https://project.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'private',
  });
  mockQuery.mockImplementation(() => ({
    limit: () => ({ abortSignal: () => Promise.resolve({ error: null }) }),
  }));
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

it('rejects the extended probe before querying any tables', async () => {
  expect((await GET(request('wrong'))).status).toBe(401);
  expect(mockFrom).not.toHaveBeenCalled();
});
it('fails closed on missing production configuration', async () => {
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  expect((await GET(request('', ''))).status).toBe(503);
  expect(mockFrom).not.toHaveBeenCalled();
});
it('uses HEAD requests and checks the release schema only on demand', async () => {
  expect((await GET(request('', ''))).status).toBe(200);
  expect(mockFrom).toHaveBeenCalledTimes(1);
  const res = await GET(request('internal'));
  expect(res.status).toBe(200);
  expect(res.headers.get('cache-control')).toBe('no-store');
  expect(mockFrom).toHaveBeenCalledWith('staff_followups');
  for (const [, options] of mockQuery.mock.calls) expect(options).toEqual({ head: true });
});
it('does not return database error details', async () => {
  mockQuery.mockImplementationOnce(() => ({
    limit: () => ({ abortSignal: () => ({ error: 'sensitive' }) }),
  }));
  const response = await GET(request('internal'));
  expect(response.status).toBe(503);
  expect(await response.text()).not.toMatch(/sensitive|private|internal/);
});
