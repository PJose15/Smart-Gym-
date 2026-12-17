/** @jest-environment node */
import { NextRequest, NextResponse } from 'next/server';
import { verifyMember } from '@/lib/auth/verifyMember';
import { resolveMemberGym } from '@/lib/auth/tenant';
import { GET, POST } from '../route';

jest.mock('@/lib/auth/verifyMember');
jest.mock('@/lib/auth/tenant');
jest.mock('@/lib/rateLimit', () => ({ checkRateLimit: () => null }));
const member = '12345678-1234-1234-1234-123456789012';
const trainer = '12345678-1234-1234-1234-123456789013';
const gym = 'gym';
const route = { params: Promise.resolve({ memberId: member }) };
const url = 'https://example.test/api/member/' + member + '/conversation';
const send = (extra = {}) =>
  POST(
    new NextRequest(url, {
      method: 'POST',
      body: JSON.stringify({ trainer, text: ' Hello ', ...extra }),
    }),
    route,
  );
const insert = jest.fn(async () => ({ error: null }));
function mockThread(active: boolean, known: boolean) {
  const eq = jest.fn().mockReturnThis();
  const query = {
    eq,
    select: jest.fn().mockReturnThis(),
    in: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    insert,
    maybeSingle: jest
      .fn()
      .mockResolvedValueOnce({ data: active ? { user_id: trainer } : null })
      .mockResolvedValueOnce({ data: known ? { id: 'thread' } : null }),
  };
  (verifyMember as jest.Mock).mockResolvedValue({
    member_id: member,
    admin: { from: () => query },
  });
  (resolveMemberGym as jest.Mock).mockResolvedValue(gym);
  return eq;
}
beforeEach(() => {
  jest.clearAllMocks();
});
it('requires ownership for reads and replies', async () => {
  (verifyMember as jest.Mock).mockResolvedValue(NextResponse.json({}, { status: 403 }));
  expect((await GET(new NextRequest(url), route)).status).toBe(403);
  expect((await send()).status).toBe(403);
  expect(insert).not.toHaveBeenCalled();
});
it.each([
  [true, false],
  [false, true],
])('requires active staff and an existing thread', async (active, known) => {
  mockThread(active, known);
  expect((await send()).status).toBe(404);
  expect(insert).not.toHaveBeenCalled();
});
it('does not accept gym or sender overrides', async () => {
  mockThread(true, true);
  expect((await send({ gym_id: 'other', sender_type: 'trainer' })).status).toBe(400);
  expect(insert).not.toHaveBeenCalled();
});
it('sends only to the verified gym and as the verified member', async () => {
  const eq = mockThread(true, true);
  expect((await send()).status).toBe(201);
  expect(eq).toHaveBeenCalledWith('gym_id', gym);
  expect(eq).toHaveBeenCalledWith('member_id', member);
  expect(eq).toHaveBeenCalledWith('trainer_id', trainer);
  expect(eq).toHaveBeenCalledWith('sender_type', 'trainer');
  expect(insert).toHaveBeenCalledWith({
    trainer_id: trainer,
    member_id: member,
    gym_id: gym,
    sender_type: 'member',
    message_text: 'Hello',
  });
});
it('limits reads to visible messages and active staff at the same gym', async () => {
  const eq = jest.fn().mockReturnThis();
  const from = jest.fn((name: string) => ({
    eq,
    select: jest.fn().mockReturnThis(),
    in: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    data:
      name === 'users'
        ? [{ id: trainer, display_name: 'Coach' }]
        : name === 'gym_memberships'
          ? [{ user_id: trainer }]
          : [{ trainer_id: trainer, sender_type: 'trainer', message_text: 'Hi' }],
  }));
  (verifyMember as jest.Mock).mockResolvedValue({ member_id: member, admin: { from } });
  (resolveMemberGym as jest.Mock).mockResolvedValue(gym);
  const res = await GET(new NextRequest(url), route);
  expect(res.status).toBe(200);
  expect(eq).toHaveBeenCalledWith('member_id', member);
  expect(eq).toHaveBeenCalledWith('is_deleted_by_member', false);
  expect(eq).toHaveBeenCalledWith('status', 'active');
  expect(eq).toHaveBeenCalledWith('gym_id', gym);
  expect((await res.json())[0].name).toBe('Coach');
});
