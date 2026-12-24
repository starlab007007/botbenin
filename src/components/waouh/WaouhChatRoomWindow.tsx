import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { buildWaouhAuthRedirect } from '@/lib/waouhAccessPolicy';
import { useAuth } from '@/contexts/AuthContext';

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
  const userId = user?.id;
  const open = hasRoomParams(search);
  // Les liens de résultats et les retours de connexion rouvrent la même Deal Room.
  useEffect(() => {
    if (!isLoading && open && !userId) navigate(buildWaouhAuthRedirect(pathname + search), { replace: true });
  }, [open, userId, isLoading, navigate, pathname, search]);
  return (
    <>
      <div className={open ? "hidden" : "absolute inset-0"}>{children}</div>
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
