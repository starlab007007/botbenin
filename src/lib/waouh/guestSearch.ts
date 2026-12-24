import { productPhotos } from "../../../supabase/functions/_shared/waouh-product-presentation";
import type { ChatSearch } from "@/components/waouh/WaouhChatSearchWindow";
import type { MissionKind } from "@/lib/waouh/guidedDiscovery";
import type { NexusDiscoveryResult } from "@/lib/waouh/nexus";
import { bareNeed, type GuidedAsk, type GuidedKind } from "@/lib/waouh/guidedAsk";
import { isChatSearchGoal } from "@/lib/waouh/chatSearchGoal";

const DISCOVERY_KIND: Partial<Record<GuidedKind, MissionKind>> = {
  acheter: "purchase", service: "service", prestation: "project", opportunite: "opportunity",
};

/** Un visiteur peut chercher ; vendre ou écrire à Bot demande un compte. */
export function guestCanSearch(ask: Pick<GuidedAsk, "kind" | "text" | "force">): boolean {
  return ask.kind !== "vendre" && !!ask.text && (ask.force || isChatSearchGoal(ask.text));
}

/** Consultation publique : ni source payante, ni collecte, ni écriture au nom du visiteur. */
export function guestSearchRequest(ask: GuidedAsk) {
  return {
    query: bareNeed(ask.goal || ask.text),
    ...(ask.city ? { city: ask.city } : {}),
    ...(ask.budget && ask.kind !== "opportunite" ? { budget_max: ask.budget } : {}),
    ...(DISCOVERY_KIND[ask.kind] ? { discovery_kind: DISCOVERY_KIND[ask.kind] } : {}),
    limit: 12, refresh_external: false, use_paid_sources: false,
  };
}

const positive = (value: unknown) => (typeof value === "number" && value > 0 ? value : null);

export function guestSearchCards(rows: NexusDiscoveryResult[]): ChatSearch["results"] {
  return rows.map((row, i) => ({
    index: i + 1,
    id: row.fabric_id,
    fabric_id: row.fabric_id,
    title: row.subject || row.raw_text?.slice(0, 80) || "Annonce",
    price: positive(row.price_min) ?? positive(row.price_max),
    price_min: positive(row.price_min),
    price_max: positive(row.price_max),
    city: row.city ?? null,
    condition: row.condition ?? null,
    source: row.source_key,
    photos: productPhotos(row),
    source_url: row.source_url ?? null,
    observed_at: row.observed_at ?? null,
    intent: row.intent,
    actor_type: row.actor_type ?? null,
    contactability_level: row.contactability_level ?? null,
    contact_policy: row.contact_policy,
    evidence: row.evidence ?? null,
    category: row.category ?? null,
    scores: row.scores,
    action: null,
  })) as ChatSearch["results"];
}
