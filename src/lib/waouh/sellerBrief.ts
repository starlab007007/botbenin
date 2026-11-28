import type { WaouhResultCard } from "@/components/waouh/WaouhProductCard";
import { discoveryOrigin } from "../../../supabase/functions/_shared/waouh-track-sources";
import { matchVerdict } from "../../../supabase/functions/_shared/waouh-need-domain";

/** Repère de prix renvoyé avec la publication d'une annonce. */
export type PriceReference = {
  asking_price?: number | null;
  comparable_count?: number | null;
  low?: number | null;
  median?: number | null;
  high?: number | null;
} | null;

export type SellerVerdict = {
  /** Position du prix demandé : sous le marché, dans le marché, au-dessus. */
  tone: "low" | "fair" | "high";
  label: string;
  advice: string;
  asking: number;
  median: number;
  suggested: number;
  low: number;
  high: number;
  count: number;
  /** Position de 0 à 100 pour la jauge. */
  position: number;
};

export type SellerBrief = {
  /** Acheteurs qui correspondent vraiment à l'annonce. */
  buyers: WaouhResultCard[];
  internal: WaouhResultCard[];
  external: WaouhResultCard[];
  reachable: number;
  inZone: number;
  verdict: SellerVerdict | null;
  /** Phrase unique à afficher quand il n'y a pas de repère de prix. */
  priceNote: string | null;
};

const num = (value: unknown): number | null => {
  const n = typeof value === "number" ? value : Number(String(value ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
};

const isReachable = (r: WaouhResultCard) => {
  if (r.fabric_id?.startsWith("buyer:") || r.contact_policy?.can_auto_contact === true) return true;
  if (r.contact_policy) return false;
  const level = String((r as { contactability_level?: unknown }).contactability_level ?? "C0");
  return ["C3", "C4", "C5"].includes(level);
};

const sameCity = (r: WaouhResultCard, city?: string | null) => {
  if (!city?.trim()) return false;
  const a = String(r.city ?? "").toLowerCase();
  const b = city.toLowerCase();
  return !!a && (a.includes(b) || b.includes(a));
};

/** Verdict de prix pour le vendeur : où se situe son prix face aux annonces comparables. */
export function sellerPriceVerdict(reference: PriceReference): SellerVerdict | null {
  const asking = num(reference?.asking_price);
  const median = num(reference?.median);
  const count = Number(reference?.comparable_count ?? 0);
  if (asking === null || median === null || count < 2) return null;
  const low = num(reference?.low) ?? median;
  const high = num(reference?.high) ?? median;
  const gap = (asking - median) / median;
  const tone: SellerVerdict["tone"] = gap <= -0.1 ? "low" : gap >= 0.1 ? "high" : "fair";
  const percent = Math.round(Math.abs(gap) * 100);
  const label = tone === "fair"
    ? "Votre prix est dans le marché"
    : tone === "low"
      ? `Votre prix est ${percent} % sous le marché`
      : `Votre prix est ${percent} % au-dessus du marché`;
  const advice = tone === "fair"
    ? "Gardez votre prix, proche des annonces comparables."
    : tone === "low"
      ? "Vous pouvez relever votre prix vers la médiane des annonces."
      : "Pour limiter les écarts en négociant, rapprochez-vous de la médiane.";
  const position = high > low ? Math.round(((asking - low) / (high - low)) * 100)
    : asking === median ? 50 : asking < median ? 0 : 100;
  return { tone, label, advice, asking, median, suggested: tone === "fair" ? asking : Math.round(median),
    low, high, count, position: Math.min(96, Math.max(4, position)) };
}

/**
 * Vue du vendeur après publication : les acheteurs qui correspondent vraiment, et
 * le prix demandé situé face aux annonces comparables.
 */
export function sellerBrief(
  results: WaouhResultCard[],
  ctx: { reference?: PriceReference; city?: string | null; query?: string | null } = {},
): SellerBrief {
  const buyers = results.filter((r) => {
    const intent = r.intent?.toUpperCase();
    if (intent && intent !== "BUY" && intent !== "RFQ") return false;
    if (!ctx.query?.trim()) return true;
    return matchVerdict(ctx.query, {
      subject: r.title,
      raw_text: (r as { description?: unknown }).description,
      category: (r as { category?: unknown }).category,
      brand: (r as { brand?: unknown }).brand,
      model: (r as { model?: unknown }).model,
      city: r.city,
    }, { place: ctx.city }).acceptable;
  });
  const verdict = sellerPriceVerdict(ctx.reference ?? null);
  const asking = num(ctx.reference?.asking_price);
  const priceNote = verdict
    ? null
    : asking === null
      ? "Ajoutez un prix pour que je le compare au marché."
      : "Votre prix ne peut pas encore être situé. Trop peu d’annonces comparables.";
  return {
    buyers,
    internal: buyers.filter(row => discoveryOrigin(row) === "waouh"),
    external: buyers.filter(row => discoveryOrigin(row) === "external"),
    reachable: buyers.filter(isReachable).length,
    inZone: buyers.filter((r) => sameCity(r, ctx.city)).length,
    verdict,
    priceNote,
  };
}
