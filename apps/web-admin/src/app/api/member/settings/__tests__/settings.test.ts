/** @jest-environment node */
import { GET } from '../route';

const mockUpsert = jest.fn();
const mockRead = jest.fn();
const mockCreated = jest.fn();
jest.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: 'person' } } }) },
  }),
}));
jest.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => ({
      upsert: mockUpsert,
      select: () => ({
        eq: () => ({
          limit: () => ({ maybeSingle: async () => ({ data: { id: 'member' } }) }),
          maybeSingle: mockRead,
          single: mockCreated,
        }),
      }),
    }),
  }),
}));
beforeEach(() => {
  jest.clearAllMocks();
});
afterEach(() => {
  jest.restoreAllMocks();
});

it('never creates defaults when the privacy read fails', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockRead.mockResolvedValue({ data: null, error: { message: 'private' } });
  const response = await GET();
  expect(mockRead).toHaveBeenCalledTimes(1);
  expect(response.status).toBe(500);
  expect(await response.text()).not.toContain('private');
  expect(mockUpsert).not.toHaveBeenCalled();
});

it('preserves choices made by a concurrent first visit', async () => {
  mockRead.mockResolvedValue({ data: null, error: null });
  mockUpsert.mockResolvedValue({ error: null });
  mockCreated.mockResolvedValue({
    data: { profile_visible: false, weight_unit: 'kg' },
    error: null,
  });
  const response = await GET();
  expect(mockUpsert).toHaveBeenCalledWith(
    { member_id: 'member' },
    { onConflict: 'member_id', ignoreDuplicates: true },
  );
  expect(await response.json()).toEqual({ profile_visible: false, weight_unit: 'kg' });
});
