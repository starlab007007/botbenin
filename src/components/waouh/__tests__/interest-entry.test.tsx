import { StrictMode, act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u' }, isLoading: false }) }));
vi.mock('@/pages/waouh/WaouhDealRoomPage', () => ({ default: () => <div>Parcours de candidature</div> }));
import { WaouhChatRoomWindow } from '../WaouhChatRoomWindow';
let root: Root, host: HTMLDivElement;
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); });
function Chat() { const l = useLocation(); return <p>{l.pathname + l.search}</p>; }
it.each(['fabric_id=article%3Aa&offer=50000', 'fabric_id=external%3Ax', 'fabric_id=article%3Aa&unified=1'])('opens the guided Deal Room inside the chat for %s', async query => {
  await act(async () => root.render(<StrictMode><MemoryRouter initialEntries={[`/app/chat?${query}`]}><WaouhChatRoomWindow><Chat /></WaouhChatRoomWindow></MemoryRouter></StrictMode>));
  expect(host.querySelector('[role=region][aria-label="Deal Room"]')).not.toBeNull();
  expect(host.querySelector('[role=dialog]')).toBeNull();
});

it('routes an explicit opportunity to the Deal Room without buyer interest', async () => {
  await act(async () => root.render(<MemoryRouter initialEntries={['/app/chat?fabric_id=article%3Ao&kind=opportunity']}><WaouhChatRoomWindow><Chat /></WaouhChatRoomWindow></MemoryRouter>));
  expect(host.querySelector('[role=dialog]')).toBeNull();
  expect(host.querySelector('[role=region][aria-label="Deal Room"]')).not.toBeNull();
});
