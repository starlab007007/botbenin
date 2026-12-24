import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ invoke: vi.fn(), user: 'u' }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getSession: async () => ({ data: { session: { user: { id: mocks.user } } } }) }, functions: { invoke: mocks.invoke } } }));
vi.mock('@/app-mobile/hooks/useWaouhIdentity', () => ({ getWaouhSessionId: () => 'interest-session' }));
import { cardFabricId, openInterestedDiscussion, typedInterest } from '../interestNavigation';
import { waouhRoomRoute, waouhSmartRoute } from '../smartPayload';
const id = '0bff193e-1028-474e-a44f-34ad062af638', other = '11111111-2222-4333-8444-555555555555';
beforeEach(() => { vi.resetAllMocks(); mocks.user = 'u'; });

describe('« Intéressé » opens the guided Deal Room', () => {
  it.each(['article', 'catalog', 'external', 'radar', 'legacy_external'])('for a %s offer, without sending anything', async family => {
    const navigate = vi.fn();
    await openInterestedDiscussion({ fabric_id: `${family}:${id}` }, navigate);
    expect(navigate).toHaveBeenCalledWith(`/app/chat?fabric_id=${family}%3A${id}&unified=1`);
    expect(mocks.invoke).not.toHaveBeenCalled();
  });
  it('requires an account', async () => {
    mocks.user = '';
    await expect(openInterestedDiscussion({ fabric_id: `article:${id}` }, vi.fn())).rejects.toThrow('Connectez-vous');
  });
  it.each(['', 'article:', 'external: ', 'article:a', `buyer:${id}`])('rejects the reference %s', async fabric => {
    const navigate = vi.fn();
    await expect(openInterestedDiscussion({ fabric_id: fabric }, navigate)).rejects.toThrow();
    expect(navigate).not.toHaveBeenCalled();
  });
  it('does not navigate when the caller has moved on', async () => {
    const navigate = vi.fn();
    await openInterestedDiscussion({ fabric_id: `article:${id}` }, navigate, () => false);
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('« intéressé N » typed in the chat', () => {
  const cards = [{ index: 1, id, source: 'waouh' }, { index: 2, id: other, source: 'partner' }];
  it.each([['intéressé 1', `article:${id}`], ['Je suis intéressée n°2', `catalog:${other}`], ['interesse 2.', `catalog:${other}`], ['interressé 1', `article:${id}`]])('%s', (text, fabric) => {
    expect(typedInterest(text, cards)).toBe(fabric);
  });
  it.each(['intéressé', 'intéressé 3', 'intéressé par un iPhone', 'je propose 5000', 'intéressé 1 si 5000 F'])('leaves « %s » to the chat', text => {
    expect(typedInterest(text, cards)).toBeNull();
  });
  it('needs no number when a single offer is shown', () => { expect(typedInterest('Intéressé', [cards[0]])).toBe(`article:${id}`); });
  it('never invents a reference', () => {
    expect(cardFabricId({ id, source: 'radar' })).toBeNull();
    expect(cardFabricId({ fabric_id: `external:${id}`, article_id: other })).toBe(`external:${id}`);
    expect(typedInterest('intéressé 1', [])).toBeNull();
  });
});

describe('Room alerts', () => {
  const smart = { schema: 'waouh.smart.v1', domain: 'commerce', intent: 'new_buyer', route: '/app/chat/waouh', actions: [{ id: 'open_context', label: 'Ouvrir', route: '/app/chat/waouh' }] };
  it('open their Deal Room before the general chat', () => {
    expect(waouhSmartRoute({ smart, url: `/app/deal-room?room_id=${id}` })).toBe(`/app/deal-room?room_id=${id}`);
    expect(waouhRoomRoute({ smart, target_route: `/app/chat?room_id=${id}` })).toBe(`/app/chat?room_id=${id}`);
  });
  it('ignore an external or malformed address', () => {
    expect(waouhRoomRoute({ url: `https://example.org/app/deal-room?room_id=${id}` })).toBeNull();
    expect(waouhSmartRoute({ smart, url: '/app/deal-room?room_id=x' })).toBe('/app/chat/waouh');
  });
});
