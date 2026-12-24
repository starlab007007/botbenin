import { useEffect, useMemo, useRef } from "react";
import { ArrowLeft, Check, MapPin, Wallet, X } from "lucide-react";
import { BotLiveAvatar } from "@/components/waouh/bot/BotLiveAvatar";
import { WaouhChatMarketBrief } from "@/components/waouh/WaouhChatMarketBrief";
import { WaouhSellerBrief } from "@/components/waouh/WaouhSellerBrief";
import type { PriceReference } from "@/lib/waouh/sellerBrief";
import { GUIDED_KIND_LABEL, type GuidedKind } from "@/lib/waouh/guidedAsk";
import { briefDelegateId, briefMatch, briefMoney, chatMarketBrief } from "@/lib/waouh/chatMarketBrief";
import { SEARCH_STAGES, searchStage } from "@/lib/waouh/chatSearchStage";
import "./waouh-search-live.css";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { WaouhProductResults, type WaouhResultCard } from "@/components/waouh/WaouhProductCard";
import { WaouhReasoningFeed, useReasoningFeed } from "@/components/waouh/WaouhReasoningFeed";
import { offerReachable, WaouhOfferActions } from "./WaouhOfferActions";
import { discoveryOrigin } from "../../../supabase/functions/_shared/waouh-track-sources";
import { groupResultOrigins } from "@/lib/waouh/sourcePresentation";
import { offerJourney, journeyCopy, journeyOutcomeCopy } from "@/lib/waouh/offerJourney";
import { missionMatches, missionCriteria, normalizeMissionContext, missionEntity } from "../../../supabase/functions/_shared/waouh-mission-domain";
import { resultKind } from "@/lib/waouh/convergence";
import type { NexusDiscoveryResult } from "@/lib/waouh/nexus";
import { resultContact, channelLabel } from "@/lib/waouh/resultCardData";
import { maskPhone, planSteps, sameZone, summaryStep, type ReasonStep, type ReasonSummary } from "@/lib/waouh/liveReasoning";

import { waouhDateTime } from '@/lib/waouh/dateTime';

export type ChatSearch = {
  id: string;
  goal: string;
  city: string;
  status: "running" | "done" | "error";
  startedAt?: string;
  resultAt?: string;
  results: WaouhResultCard[];
  text: string;
  /** Entrée guidée d'origine (Acheter, Service, Prestation…) ; absente pour une phrase libre. */
  kind?: GuidedKind;
  budget?: number | null;
  /** Vente : repère de prix renvoyé avec la publication, pour situer le prix demandé. */
  priceReference?: PriceReference;
  /** Vente : l'annonce publiée, pour confier la vente à Bot. */
  articleId?: string | null;
  sources?: string[];
};

const priceOf = (r: WaouhResultCard) => {
  const v = r.price ?? r.price_min ?? r.price_max;
  return typeof v === "number" && v > 0 ? v : null;
};

const money = (n: number) => `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(n)} FCFA`;

/** Étapes finales, construites uniquement à partir des résultats réellement renvoyés. */
export function chatSearchOutcome(search: ChatSearch): { steps: ReasonStep[]; summary: ReasonSummary } {
  const results = search.results;
  const copy = journeyOutcomeCopy(search.kind);
  const ctx = { query: search.goal, city: search.city };
  const prices = results.map(priceOf).filter((p): p is number => p !== null);
  const inZone = results.filter((r) => sameZone(r.city, search.city)).length;
  const reachable = results.filter(r => {
    const fabric_id = r.fabric_id || briefDelegateId(r);
    return !!fabric_id && offerReachable({ ...r, fabric_id } as unknown as NexusDiscoveryResult);
  });
  const withContact = reachable.filter(r => !!resultContact(r).phone);
  const contactable = reachable.length;
  const summary: ReasonSummary = {
    found: results.length,
    internal: results.filter(row => discoveryOrigin(row) === "waouh").length,
    external: results.filter(row => discoveryOrigin(row) === "external").length,
    inZone,
    contactable,
    bestPrice: (!search.kind || search.kind === "acheter") && prices.length ? Math.min(...prices) : null,
    nextSteps: results.length
      ? []
      : [copy.next],
  };
  const steps: ReasonStep[] = [];
  if (!results.length) {
    steps.push({ id: "none", tone: "warn", text: copy.empty });
  } else {
    steps.push({ id: "found", tone: "found", text: `${copy.result} · ${results.length}${inZone ? ` · ${inZone} dans votre zone` : ""}.` });
    if (withContact.length) {
      steps.push({
        id: "contact",
        tone: "contact",
        text: `${withContact.length} contact${withContact.length > 1 ? "s" : ""} joignable${withContact.length > 1 ? "s" : ""} · numéros masqués.`,
        evidence: withContact.slice(0, 3).map((r, i) => {
          const c = resultContact(r);
          const p = priceOf(r);
          return { key: `${r.id}-${i}`, title: r.title, city: r.city ?? null, inZone: sameZone(r.city, search.city), price: p ? money(p) : null, phone: c.phone ? maskPhone(c.phone.replace(/\D/g, "").slice(-4)) : null, channel: channelLabel(c.channel) || null };
        }),
      });
    }
    steps.push(summaryStep(summary, ctx));
  }
  return { steps, summary };
}

/**
 * Fenêtre « Recherche live » : chaque recherche du chat s'ouvre ici, jamais dans l'historique.
 * Le raisonnement progresse en direct, puis les résultats s'affichent comme dans le chat.
 */
export function WaouhChatSearchWindow({ search, onClose, onAction, requireAuth, onWatch, watchBusy = false }: {
  search: ChatSearch | null;
  onClose: () => void;
  onAction?: (text: string, meta?: Record<string, unknown>) => void;
  requireAuth?: (next?: string) => boolean;
  onWatch?: () => void;
  watchBusy?: boolean;
}) {
  const feed = useReasoningFeed();
  const startedFor = useRef<string | null>(null);
  const finishedFor = useRef<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // Les offres qui correspondent à la demande passent devant les modèles proches (ordre reçu conservé sinon).
  const orderedResults = useMemo(() => {
    const kind = search?.kind;
    const sale = kind === "vendre" || !!search?.priceReference;
    const domain = kind==="opportunite"?"opportunity":kind==="service"?"service":kind==="prestation"?"project":null;
    const list = (search?.results ?? []).filter(r=>{
      if (sale && r.intent) return ["BUY", "RFQ"].includes(r.intent.toUpperCase());
      const offer={...r,subject:r.title,fabric_id:r.fabric_id??r.id};if(missionEntity(offer)==="announcement"&&!missionMatches(offer,{missionKind:"opportunity"}))return false;return !domain||missionMatches(offer,missionCriteria(normalizeMissionContext({},domain,search?.goal??"")));});
    const rank = (r: WaouhResultCard) => (briefMatch(r, search?.goal) === "near" ? 1 : 0);
    return list.map((r, i) => ({ r, i })).sort((a, b) => rank(a.r) - rank(b.r) || a.i - b.i).map((x) => x.r);
  }, [search?.results, search?.goal, search?.kind, search?.priceReference]);

  useEffect(() => {
    if (!search || startedFor.current === search.id) return;
    startedFor.current = search.id;
    finishedFor.current = null;
    feed.reset();
    feed.push(planSteps({ query: search.goal, city: search.city || undefined }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search?.id]);

  const outcome = useMemo(() => (search && search.status !== "running" ? chatSearchOutcome(search) : null), [search]);

  useEffect(() => {
    if (!search || !outcome || finishedFor.current === search.id) return;
    if (startedFor.current !== search.id) return;
    finishedFor.current = search.id;
    feed.push(outcome.steps);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcome, search?.id]);

  const running = !search || search.status === "running";
  const revealed = !running && feed.pending === 0;

  // À la fin du déroulé, on amène l'analyse (puis les offres) en haut de la fenêtre.
  const outcomeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!revealed) return;
    const box = scroller.current, target = outcomeRef.current;
    if (!box) return;
    box.scrollTo({ top: target ? Math.max(0, target.offsetTop - box.offsetTop - 8) : box.scrollHeight, behavior: "smooth" });
  }, [revealed]);

  const stage = searchStage(search, revealed);
  const failed = search?.status === "error";
  const selling = search?.kind === "vendre" || !!search?.priceReference;
  const copy = journeyOutcomeCopy(selling ? "vendre" : search?.kind);
  const marketBrief = useMemo(() => !selling && search && revealed ? chatMarketBrief(orderedResults, {
    city: search.city, budget: search.budget, query: search.goal,
    focus: search.kind === "trouver" ? "find" : search.kind === "demander" ? "request" : undefined,
    missionKind: search.kind === "opportunite" ? "opportunity" : search.kind === "service" ? "service" : search.kind === "prestation" ? "project" : undefined,
  }) : null, [orderedResults, search, selling, revealed]);
  const sourceGroups = groupResultOrigins(orderedResults.filter(row => row !== marketBrief?.pick?.result));
  const exchangeMode = selling ? "sell" : search?.kind && ["trouver", "demander", "service", "prestation", "opportunite"].includes(search.kind) ? "ask" : "buy";
  const asOffer = (row: WaouhResultCard) => {
    const fabric_id = row.fabric_id || briefDelegateId(row);
    return fabric_id ? { ...row, fabric_id, price_min: row.price_min ?? row.price ?? null } as unknown as NexusDiscoveryResult : null;
  };
  const alternatives = orderedResults.flatMap(row => {
    const offer = asOffer(row);
    return offer ? [offer] : [];
  });

  return (
    <Sheet open={!!search} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="wsl flex w-full flex-col gap-0 p-0 sm:max-w-2xl [&>button]:hidden" data-waouh-ui="search-live-v2">
        <SheetTitle className="sr-only">Recherche live</SheetTitle>
        <SheetDescription className="sr-only">Déroulé de la recherche, analyse du marché et offres trouvées</SheetDescription>
        <header className="wsl-head">
          <div className="wsl-head-row">
            <button type="button" onClick={onClose} aria-label="Retour au chat" className="wsl-icon"><ArrowLeft size={19} /></button>
            <BotLiveAvatar size={40} state={running ? "thinking" : "idle"} />
            <div className="wsl-head-copy">
              <span className="wsl-kicker">{search?.kind ? `${GUIDED_KIND_LABEL[search.kind]} · ` : ""}{running ? "Bot cherche pour vous" : revealed ? (orderedResults.length ? copy.result : "Bilan de la recherche") : "Bot analyse les offres"}</span>
              <strong>{search?.goal}</strong>
            </div>
            <button type="button" onClick={onClose} aria-label="Fermer" className="wsl-icon"><X size={17} /></button>
          </div>
          {(search?.city || search?.budget) && (
            <div className="wsl-chips">
              {search?.city && <span><MapPin size={12} aria-hidden="true" />{search.city}</span>}
              {search?.budget ? <span><Wallet size={12} aria-hidden="true" />Budget {briefMoney(search.budget)}</span> : null}
            </div>
          )}
          {search && waouhDateTime(search.resultAt ?? search.startedAt) && <small className="text-slate-600">{search.resultAt ? 'Résultats reçus' : 'Recherche lancée'} · {waouhDateTime(search.resultAt ?? search.startedAt)}</small>}
          <ol className="wsl-stages" aria-label="Avancement">
            {SEARCH_STAGES.map((label, i) => (
              <li key={label} className={i < stage ? "is-done" : i === stage ? "is-current" : undefined} aria-current={i === stage ? "step" : undefined}>
                <span>{i < stage ? <Check size={11} aria-hidden="true" /> : i + 1}</span>{label}
              </li>
            ))}
          </ol>
        </header>

        <div ref={scroller} className="wsl-body">
          {/* Sans résultat, des compteurs à zéro repousseraient les actions utiles : le déroulé s'efface. */}
          <div hidden={revealed && (!!search?.results.length || !selling)}><WaouhReasoningFeed steps={feed.shown} running={running} pending={feed.pending} summary={revealed ? outcome?.summary ?? null : null} onSkip={feed.skip} /></div>
          <div ref={outcomeRef} className="wsl-anchor" aria-hidden="true" />
          {revealed && search && selling && !failed && (
            <WaouhSellerBrief results={orderedResults} reference={search.priceReference} city={search.city} query={search.goal}
              articleId={search.articleId ?? undefined} onWatch={search.articleId ? onWatch : undefined} watchBusy={watchBusy} />
          )}
          {revealed && selling && !failed && <a href="/reseau-waouh" target="_blank" rel="noreferrer"
            className="mx-4 mb-4 inline-flex text-sm font-medium text-blue-700">Inviter un acheteur sur WAOUH</a>}
          {revealed && search && marketBrief && orderedResults.length > 0 && (
            <WaouhChatMarketBrief brief={marketBrief} onWatch={onWatch} watchBusy={watchBusy} key={search.id} results={orderedResults}
              city={search.city} budget={search.budget ?? null} kind={search.kind} query={search.goal}
              renderPrimary={requireAuth ? row => {
                const offer = asOffer(row);
                if (!offer) return null;
                const kind = offerJourney(search.kind, resultKind(row));
                return <WaouhOfferActions primaryOnly primaryLabel={journeyCopy(kind, search.kind).manual}
                  result={offer} alternates={alternatives} mode={exchangeMode} kind={kind} city={search.city} budgetMax={search.budget} requireAuth={requireAuth} />;
              } : undefined} />
          )}
          {revealed && search && orderedResults.length > 0 && (
            sourceGroups.map(group => (
                <details key={group.origin} className="wsl-offers wsl-other-offers" open={selling && group.origin === "waouh" || undefined}>
                  <summary>{group.title} · {group.rows.length}</summary>
                  <WaouhProductResults guidedKind={search.kind ?? (selling ? "vendre" : "trouver")} guidedQuery={search.goal}
                    results={group.rows} onAction={onAction} roomActions={requireAuth ? row => {
                      const offer = asOffer(row);
                      if (!offer) return null;
                      const kind = selling ? "sale" : offerJourney(search.kind, resultKind(row));
                      return <WaouhOfferActions primaryLabel={journeyCopy(kind, search.kind).manual} result={offer}
                        alternates={alternatives} mode={exchangeMode} kind={kind} articleId={search.articleId ?? undefined}
                        city={search.city} budgetMax={search.budget} requireAuth={requireAuth} />;
                    } : undefined} />
                </details>
              ))
          )}
          {revealed && search && orderedResults.length === 0 && (!selling || failed) && (
            <div className="wsl-empty" role="status">
              <strong>{failed ? "La recherche a été interrompue" : copy.empty}</strong>
              {!failed && onWatch && !selling ? <>
                <p>Bot continue à chercher et vous prévient dès qu’une piste arrive. Il ne contacte personne sans votre accord.</p>
                <div className="wsl-empty-actions">
                  <button type="button" className="wsl-primary" onClick={onWatch} disabled={watchBusy}>{watchBusy ? "Activation…" : "Bot, occupe-t’en"}</button>
                  <button type="button" className="wsl-secondary" onClick={onClose}>{copy.next}</button>
                </div>
              </> : <div className="wsl-empty-actions"><button type="button" className="wsl-primary" onClick={onClose}>{copy.next}</button></div>}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default WaouhChatSearchWindow;
