import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { WaouhChatSearchWindow, type ChatSearch } from "./WaouhChatSearchWindow";
import { buildWaouhAuthRedirect } from "@/lib/waouhAccessPolicy";
import { GUIDED_ASK_EVENT, peekGuidedAsk, restoreGuidedAsk, takeGuidedAsk, type GuidedAsk } from "@/lib/waouh/guidedAsk";
import { guestCanSearch, guestSearchCards, guestSearchRequest } from "@/lib/waouh/guestSearch";
import { globalNexusDiscovery } from "@/lib/waouh/nexus";

/**
 * Consulter sans compte, agir avec un compte : la demande du visiteur affiche ses résultats ici.
 * La connexion n'arrive qu'au moment de contacter, de confier à Bot ou d'activer une veille.
 */
export function WaouhGuestSearch() {
  const navigate = useNavigate();
  const [search, setSearch] = useState<ChatSearch | null>(null);
  const current = useRef<{ id: string; ask: GuidedAsk } | null>(null);

  const run = useCallback(() => {
    const pending = peekGuidedAsk();
    if (!pending) return;
    // La demande reste en attente : elle repart dans le Chat juste après la connexion.
    if (!guestCanSearch(pending)) { navigate(buildWaouhAuthRedirect("/app/chat")); return; }
    const ask = takeGuidedAsk();
    if (!ask) return;
    const id = `guest-${crypto.randomUUID()}`;
    current.current = { id, ask };
    const base: ChatSearch = {
      id, goal: ask.goal, city: ask.city, status: "running", startedAt: new Date().toISOString(),
      results: [], text: "", kind: ask.kind, budget: ask.budget,
    };
    setSearch(base);
    const settle = (patch: Partial<ChatSearch>) => {
      if (current.current?.id === id) setSearch({ ...base, resultAt: new Date().toISOString(), ...patch });
    };
    void globalNexusDiscovery(guestSearchRequest(ask))
      .then((data) => settle({ status: "done", results: guestSearchCards(data.results ?? []) }))
      .catch(() => settle({ status: "error" }));
  }, [navigate]);

  useEffect(() => {
    run();
    window.addEventListener(GUIDED_ASK_EVENT, run);
    return () => { window.removeEventListener(GUIDED_ASK_EVENT, run); };
  }, [run]);
  useEffect(() => () => { current.current = null; }, []);

  const close = () => { current.current = null; setSearch(null); };
  /** Sans offre choisie, la recherche elle-même est gardée pour le retour de connexion. */
  const signIn = (next?: string) => {
    if (!next && current.current) restoreGuidedAsk(current.current.ask);
    navigate(buildWaouhAuthRedirect(next ?? "/app/chat"));
    return false;
  };

  return (
    <WaouhChatSearchWindow search={search} onClose={close}
      requireAuth={(next) => signIn(next)}
      onWatch={() => { signIn(); }}
      onAction={() => { signIn(); }} />
  );
}

export default WaouhGuestSearch;
