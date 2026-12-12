import { waouhDateTime } from "@/lib/waouh/dateTime";
import { useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { openInterestedDiscussion } from "@/lib/waouh/interestNavigation";
import { useNavigate } from "react-router-dom";
import { Bot, ExternalLink, Eye, HeartHandshake } from "lucide-react";
import type { NexusDiscoveryResult } from "@/lib/waouh/nexus";
import type { MissionContext, MissionKind } from "@/lib/waouh/guidedDiscovery";
import { BotLiveAvatar } from "@/components/waouh/bot/BotLiveAvatar";
import { WaouhDelegateButton } from "./WaouhDelegateButton";
import { WaouhDirectContact } from "./WaouhDirectContact";
import "./waouh-market.css";
import { offerChannels, roomContactAllowed } from "@/lib/waouh/offerChannels";

type Mode = "buy" | "sell" | "ask";

/** Verbe de l'action principale, selon le type de recherche. */
export function offerPrimaryLabel(kind?: MissionKind | string | null): string {
  if (kind === "service") return "Demander un devis";
  if (kind === "project") return "Discuter du projet";
  if (kind === "opportunity") return "Postuler dans WAOUH";
  if (kind === "sale") return "Contacter l’acheteur";
  return "Intéressé";
}

/**
 * Ouvre la Deal Room dans le Chat avec la référence de l'offre et le type de parcours.
 * La prochaine décision vient ensuite du serveur.
 */
export function offerDealRoomPath(result: Pick<NexusDiscoveryResult, "fabric_id" | "price_min" | "price_max">, kind?: MissionKind | string | null, saleArticleId?: string): string {
  const pricedInternal = !saleArticleId && kind !== "sale" && kind !== "opportunity" && /^(article|catalog):/.test(result.fabric_id) && (result.price_min ?? result.price_max ?? 0)>0;
  const params = new URLSearchParams({ fabric_id: result.fabric_id });
  if(pricedInternal) params.set("offer",String(result.price_min ?? result.price_max)); else params.set("unified","1");
  if (saleArticleId) params.set("sale_article_id", saleArticleId);
  if (kind === "opportunity") params.set("kind", "opportunity");
  return `/app/chat?${params}`;
}

/**
 * Offre joignable : membre WAOUH, partenaire, ou commerce dont le contact est connu
 * et autorisé. Seules ces offres peuvent être confiées à Bot ; les autres renvoient
 * vers l'annonce d'origine.
 */
export const offerReachable = roomContactAllowed;

/** Les offres dont le vendeur est joignable passent devant, l'ordre de pertinence est conservé à l'intérieur de chaque groupe. */
export function joinableFirst<T extends Pick<NexusDiscoveryResult, "fabric_id" | "evidence" | "contact_policy">>(results: T[]): T[] {
  const joinable: T[] = [], other: T[] = [];
  for (const r of results) (offerReachable(r) ? joinable : other).push(r);
  return [...joinable, ...other];
}

type Shared = {
  mode: Mode;
  kind?: MissionKind;
  missionContext?: MissionContext;
  articleId?: string;
  city?: string | null;
  budgetMax?: number | null;
  /** Retourne false (et redirige vers la connexion) si l'utilisateur n'est pas connecté. */
  requireAuth: (next?: string) => boolean;
};

/**
 * Actions d'une offre : une action principale (Intéressé → Deal Room) et deux discrètes (confier cette offre à Bot, voir les détails).
 * La vente garde son parcours de contact existant (`saleAction`).
 */
export function WaouhOfferActions({ result, alternates, onDetails, saleAction, contactAction, primaryOnly = false, primaryLabel, ...shared }: Shared & {
  result: NexusDiscoveryResult;
  alternates: NexusDiscoveryResult[];
  /** Absent dans la fiche détail elle-même. */
  onDetails?: () => void;
  primaryOnly?: boolean;
  primaryLabel?: string;
  saleAction?: ReactNode;
  /** Autres moyens de contact, affichés seulement dans la fiche détail. */
  contactAction?: ReactNode;
}) {
  const navigate = useNavigate();
  const opening = useRef(false);
  const { mode, kind, requireAuth } = shared;
  const reachable = offerReachable(result);
  const quoteRequired = mode !== "sell" && (!kind || !["sale","service","project","opportunity"].includes(kind)) && result.price_min == null && result.price_max == null;
  const observedAt = waouhDateTime(result.observed_at);
  const externalApplication = kind === "opportunity" &&
    /^https?:\/\//i.test(result.source_url ?? "") ? result.source_url : null;
  const externalSource = !externalApplication && !reachable &&
    /^https?:\/\//i.test(result.source_url ?? "") ? result.source_url : null;
  const canOpen = !!result.fabric_id && (mode !== "sell" || (!!shared.articleId && reachable));
  const primary = canOpen && !externalApplication ? (
    <button type="button" className={primaryOnly ? "wsl-premium-manual" : "wgd-offer-primary"} onClick={async () => {
      if(opening.current)return;
      const path = offerDealRoomPath(result, mode === "sell" ? "sale" : kind, shared.articleId);
      if (!requireAuth(path)) return;
      if (mode !== "sell" && kind !== "opportunity" && /^(article|catalog):/.test(result.fabric_id) && (result.price_min ?? result.price_max ?? 0)>0) {
        opening.current=true;
        try { await openInterestedDiscussion(result,navigate); }
        catch(error) { toast.error(error instanceof Error?error.message:"Cet échange n’a pas pu être ouvert. Réessayez."); }
        finally {opening.current=false;}
      } else navigate(path);
    }}>
      <HeartHandshake size={16} aria-hidden="true" />{reachable ? (quoteRequired ? "Demander le prix" : (primaryLabel ?? offerPrimaryLabel(mode === "sell" ? "sale" : kind))) : "Ouvrir l’échange"}
    </button>
  ) : (reachable ? saleAction ?? null : null);
  const applyOnSource = externalApplication ? (
    <a href={externalApplication} target="_blank" rel="noopener noreferrer" className="wgd-offer-ghost">
      <ExternalLink size={15} aria-hidden="true" />Déposer sur le site de l’annonce
    </a>
  ) : null;
  const viewSource = externalSource ? (
    <a href={externalSource} target="_blank" rel="noopener noreferrer" className="wgd-offer-ghost">
      <ExternalLink size={15} aria-hidden="true" />{mode === "sell" ? "Voir la demande d’origine" : "Voir l’annonce d’origine"}
    </a>
  ) : null;
  if (primaryOnly) return <>{applyOnSource ?? viewSource ?? primary}</>;
  return (
    <div className="wgd-offer-actions">
      {viewSource}
      {primary}
      {applyOnSource}

      {observedAt && <small className="wgd-offer-unreachable">Offre observée · <time dateTime={result.observed_at ?? undefined}>{observedAt}</time></small>}
      <div className="wgd-offer-secondary">
        <span className="wgd-offer-unreachable">{reachable ? (offerChannels(result).includes("waouh") || result.fabric_id.startsWith("buyer:") ? "Échange WAOUH disponible" : "Contact autorisé via WAOUH") : "Contact via WAOUH à confirmer"}</span>
        {reachable && canOpen && <WaouhDelegateButton result={result} mode={mode} articleId={shared.articleId} discoveryKind={kind} missionContext={shared.missionContext}
          city={shared.city} budgetMax={shared.budgetMax} variant="secondary" label={quoteRequired ? "Bot demande le prix" : "Confier à Bot"} className="h-10"
          alternates={alternates.filter(a => a.fabric_id !== result.fabric_id && offerReachable(a) && (a.intent ?? null) === (result.intent ?? null)).slice(0, 3).map(a => ({ fabric_id: a.fabric_id, city: a.city }))} />}
        {onDetails && <button type="button" className="wgd-offer-ghost" onClick={onDetails}><Eye size={15} aria-hidden="true" />Détails</button>}
      </div>
      {(mode !== "sell" || reachable) && <details className="wgd-disclosure"><summary>Autres moyens de contact</summary><div className="pb-3"><WaouhDirectContact result={result} requireAuth={requireAuth} />{contactAction}</div></details>}
    </div>
  );
}

/** Bandeau en tête des résultats : confier d'un geste les meilleures offres à Bot. */
export function WaouhBotBanner({ top, followAction, tracking, ...shared }: Shared & {
  top: NexusDiscoveryResult[];
  /** Suivi continu (nouvelles offres) : action existante de la recherche, gardée en secondaire. */
  followAction?: ReactNode;
  tracking?: string;
}) {
  const reachable = top.filter(offerReachable);
  const best = reachable[0];
  if (!top.length) return null;
  const selling = shared.mode === "sell";
  if (!best) return (
    <section className="wgd-bot-banner" aria-label="Confier la recherche à Bot">
      <div className="wgd-bot-banner-main">
        <BotLiveAvatar size={40} />
        <div className="wgd-bot-banner-copy">
          <strong>{selling ? "Aucun acheteur joignable pour l’instant" : "Aucun vendeur joignable pour l’instant"}</strong>
          <p>{selling ? "Consultez les demandes d’origine ou activez la veille acheteurs." : "Consultez les annonces d’origine ou laissez Bot surveiller les nouvelles offres."}</p>
        </div>
      </div>
      {(followAction || tracking) && <div className="wgd-bot-banner-follow"><Bot size={14} aria-hidden="true" />{followAction}{tracking && <span role="status">{tracking}</span>}</div>}
    </section>
  );
  const count = Math.min(4, reachable.length);
  return (
    <section className="wgd-bot-banner" aria-label="Confier la recherche à Bot">
      <div className="wgd-bot-banner-main">
        <BotLiveAvatar size={40} />
        <div className="wgd-bot-banner-copy">
          <strong>{count > 1 ? `${count} offres · Bot recommande la n°1` : "Bot recommande cette offre"}</strong>
          <p>{count > 1 ? "Bot suit les échéances du mandat et passe à la piste suivante si nécessaire." : selling ? "Il négocie au-dessus de votre plancher. Vous validez la vente." : "Il négocie dans votre plafond. Vous confirmez l’accord final."}</p>
          {shared.budgetMax ? <small>Plafond · {new Intl.NumberFormat("fr-FR").format(shared.budgetMax)} F</small> : null}
        </div>
        <div className="wgd-bot-banner-cta">
          <WaouhDelegateButton result={best} mode={shared.mode} articleId={shared.articleId} discoveryKind={shared.kind} missionContext={shared.missionContext}
            city={shared.city} budgetMax={shared.budgetMax} className="h-11 px-4" label={count > 1 ? `Confier les ${count} à Bot` : "Confier à Bot"}
            alternates={reachable.slice(1, 4).map(a => ({ fabric_id: a.fabric_id, city: a.city }))} />
        </div>
      </div>
      {(followAction || tracking) && <div className="wgd-bot-banner-follow"><Bot size={14} aria-hidden="true" />{followAction}{tracking && <span role="status">{tracking}</span>}</div>}
    </section>
  );
}
