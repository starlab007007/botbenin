import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { buildWaouhAuthRedirect } from '@/lib/waouhAccessPolicy';
import { useAuth } from '@/contexts/AuthContext';
import { openInterestedDiscussion } from '@/lib/waouh/interestNavigation';

const WaouhDealRoomPage = lazy(() => import("@/pages/waouh/WaouhDealRoomPage"));

/** Paramètres qui ouvrent un échange existant dans une fenêtre du Chat. */
export const hasRoomParams = (search: string) => {
  const p = new URLSearchParams(search);
  return p.has("room_id") || p.has("fabric_id") || p.has("component_id");
};

/**
 * Fenêtre « Deal Room » du Chat : le Chat reste la référence, l'échange s'ouvre
 * dans le panneau central du chat (même écran, même adresse).
 */
export function WaouhChatRoomWindow({ children }: { children: ReactNode }) {
  const { search, pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const p = new URLSearchParams(search);
  const fabric = p.get('fabric_id');
  const amount = p.has('offer') ? Number(p.get('offer')) : null;
  const userId = user?.id;
  // Resume old result links and sign-in returns through the same chat tab.
  const interested = p.get('unified') !== '1' && !!fabric && p.get('kind') !== 'opportunity' && !p.has('sale_article_id') && p.get('delegate') !== '1' && !p.has('room_id') && !p.has('component_id');
  useEffect(() => {
    if (isLoading || !hasRoomParams(search)) return;
    if (!userId) { navigate(buildWaouhAuthRedirect(pathname + search), { replace: true }); return; }
    if (!interested || !fabric) return;
    let alive = true;
    setError('');
    void openInterestedDiscussion({
      fabric_id: fabric, source_key: 'chat_entry', subject: 'Annonce', raw_text: '', evidence: {},
      price_min: amount, price_max: null, city: null,
    }, path => navigate(path, { replace: true }), () => alive).catch(e => {
      if (alive) setError(e instanceof Error ? e.message : 'Cet échange n’a pas pu être ouvert. Réessayez.');
    });
    return () => { alive = false; };
  }, [interested, fabric, amount, userId, isLoading, retry, navigate, pathname, search]);
  const open = hasRoomParams(search) && !interested;
  return (
    <>
      <div className={open ? "hidden" : "absolute inset-0"}>{children}</div>
      {interested && <div className="absolute bottom-20 left-1/2 z-[10] max-w-sm -translate-x-1/2 rounded-2xl border bg-white p-3 shadow-lg" role={error ? 'alert' : 'status'}>
        {error || 'Ouverture de votre échange…'}
        {error && <button className="ml-2 font-semibold text-emerald-700" onClick={() => setRetry(v => v + 1)}>Réessayer</button>}
      </div>}
      {open && (
        <div className="absolute inset-0 flex flex-col bg-[#f6f8fc]" role="region" aria-label="Deal Room">
          <div className="min-h-0 flex-1 overflow-hidden">
            <Suspense fallback={<p className="p-4 text-sm text-slate-500">Chargement…</p>}>
              <WaouhDealRoomPage embedded onBack={() => {
                const next = new URLSearchParams(search);
                for (const key of ['room_id', 'component_id', 'fabric_id', 'sale_article_id', 'unified', 'delegate', 'propose', 'offer', 'decision_version']) next.delete(key);
                navigate({pathname, search: next.toString()}, {replace: true});
              }} />
            </Suspense>
          </div>
        </div>
      )}
    </>
  );
}

export default WaouhChatRoomWindow;
