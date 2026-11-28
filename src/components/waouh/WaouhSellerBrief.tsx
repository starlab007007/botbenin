import { useMemo } from "react";
import { Globe2, ShieldCheck, Users } from "lucide-react";
import type { WaouhResultCard } from "@/components/waouh/WaouhProductCard";
import { BotLiveAvatar } from "@/components/waouh/bot/BotLiveAvatar";
import { briefMoney } from "@/lib/waouh/chatMarketBrief";
import { resultOriginText } from "@/lib/waouh/sourcePresentation";
import { sellerBrief, type PriceReference } from "@/lib/waouh/sellerBrief";
import { offerReachable } from "./WaouhOfferActions";
import { WaouhDelegateButton } from "./WaouhDelegateButton";
import "./waouh-search-live.css";

/**
 * Après la publication d'une annonce : le prix demandé situé face au marché, les
 * acheteurs qui correspondent vraiment, et la possibilité de confier la vente à Bot.
 */
export function WaouhSellerBrief({ results, reference, city, query, articleId, onWatch, watchBusy, summaryOnly = false }: {
  results: WaouhResultCard[];
  reference?: PriceReference;
  city?: string | null;
  query?: string | null;
  articleId?: string;
  onWatch?:()=>void;
  watchBusy?:boolean;
  summaryOnly?: boolean;
}) {
  const brief = useMemo(() => sellerBrief(results, { reference, city, query }), [results, reference, city, query]);
  const { verdict, buyers } = brief;
  if (!verdict && !buyers.length && !brief.priceNote) return null;
  const contactable = buyers.filter(row => row.fabric_id && offerReachable(row));
  const first = contactable[0];
  const suggestion = first ?? buyers[0];

  return (
    <section className="wsl-brief" aria-label="Votre vente" data-testid="seller-brief">
      <header className="wsl-brief-head">
        <BotLiveAvatar size={38} />
        <div>
          <strong>{articleId ? "Votre annonce est en ligne" : "Votre vente"}</strong>
          <span>{buyers.length ? `${buyers.length} acheteur${buyers.length > 1 ? "s" : ""} possible${buyers.length > 1 ? "s" : ""}` : "Aucun acheteur correspondant pour le moment"}</span>
        </div>
      </header>

      {verdict && (
        <div className={`wr-gauge wr-gauge-${verdict.tone === "low" ? "good" : verdict.tone === "high" ? "high" : "fair"} wsl-seller-gauge`}>
          <div className="wr-gauge-head">
            <strong>{verdict.label}</strong>
            <small>{verdict.count} annonce{verdict.count > 1 ? "s" : ""} comparable{verdict.count > 1 ? "s" : ""}</small>
          </div>
          <div className="wr-gauge-track" role="img" aria-label={`${verdict.label}. Votre prix ${briefMoney(verdict.asking)}, médiane ${briefMoney(verdict.median)}.`}>
            <span className="wr-gauge-dot" style={{ left: `${verdict.position}%` }} />
          </div>
          <div className="wr-gauge-scale">
            <span>{briefMoney(verdict.low)}</span>
            <span>Médiane {briefMoney(verdict.median)}</span>
            <span>{briefMoney(verdict.high)}</span>
          </div>
          <div className="wsl-seller-position">
            <span>Votre prix <b>{briefMoney(verdict.asking)}</b></span>
            <span>Prix conseillé <b>{briefMoney(verdict.suggested)}</b></span>
          </div>
          <p className="wsl-seller-advice">{verdict.advice}</p>
        </div>
      )}
      {brief.priceNote && <p className="wsl-seller-advice">{brief.priceNote}</p>}

      <div className="wsl-stats" aria-label="Pistes d’acheteurs">
        <div><span><Users size={13} aria-hidden="true" />Sur WAOUH</span><b>{brief.internal.length}</b></div>
        <div><span><Globe2 size={13} aria-hidden="true" />Sources externes</span><b>{brief.external.length}</b></div>
        <div><span><ShieldCheck size={13} aria-hidden="true" />Joignables</span><b>{contactable.length}</b></div>
      </div>

      {!summaryOnly && suggestion && <div className="wsl-buyer-pick">
        <span>Acheteur recommandé · {resultOriginText(suggestion)}</span>
        <strong>{suggestion.title}</strong>
      </div>}
      {!summaryOnly && first && articleId && (
        <WaouhDelegateButton result={first as never} mode="sell" discoveryKind="sale" articleId={articleId}
          city={city} label="Confier la vente à Bot"
          alternates={contactable.slice(1, 4).map(b => ({ fabric_id: b.fabric_id!, city: b.city ?? null }))} />
      )}
      {!summaryOnly && !first && onWatch && <button type="button" className="wsl-premium-watch" disabled={watchBusy} onClick={onWatch}>Activer la veille acheteurs</button>}
    </section>
  );
}

export default WaouhSellerBrief;
