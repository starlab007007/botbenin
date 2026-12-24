// Veille confiée à Bot par une phrase du chat (« Bot, occupe-t'en ») et tri des vraies recherches.
//
// La veille ne donne AUCUN droit de contact : Bot cherche, puis prévient. Contacter un vendeur
// reste une délégation explicite, faite depuis une offre (« Confier à Bot »).

import { automaticMandateId } from "./waouh-automatic-mission.ts";

/** Durée unique d'une mission quand la personne n'en choisit pas une autre. */
export const DEFAULT_MISSION_HOURS = 168;

const normalize = (text: unknown) =>
  String(text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[’`´]/g, "'").replace(/[«»"!.?,;:]/g, " ").replace(/\s+/g, " ").trim();

const LEAD = "(?:(?:ok|oui|d'accord|merci|bon|bien|alors|vas y)\\s+)*";
const NAME = "(?:(?:bot|avatar|waouh)\\s+)?";
const TAKE_OVER = [
  "occupe(?:s)?[ -]?t[' -]?(?:en|on)(?:\\s+(?:stp|svp|s'il te plait|pour moi))?",
  "occupez[ -]?vous[ -]?en",
  "(?:je\\s+)?te laisse (?:faire|chercher)",
  "cherche (?:en continu|pour moi|a ma place)",
  "continue (?:de |a )?chercher",
  "previens[ -]?moi(?: des que .*)?",
].join("|");
const BARE_DELEGATION = new RegExp(`^${LEAD}${NAME}(?:${TAKE_OVER})(?:\\s+(?:bot|avatar))?$`);

/** « Bot, occupe-t'en » : la personne confie la recherche qu'elle vient de faire. */
export function isBareBotDelegation(text: unknown): boolean {
  return BARE_DELEGATION.test(normalize(text));
}

const SEARCH_VERB = /\b(cherche|recherche|trouve|trouver|acheter|achete|besoin|veux|voudrais|souhaite)\b/;
/** Mots qui ne désignent aucun objet : une phrase qui n'a qu'eux ne dit pas quoi chercher. */
const EMPTY_WORDS = new Set(("je j ai tu il me moi te vous nous mon ma mes un une des du de d le la les l a au aux en et ou pour sur dans par avec ce cet cette ces qui que " +
  "cherche recherche rechercher chercher trouve trouver acheter achete achat besoin veux voudrais souhaite bot avatar waouh merci svp stp s il plait " +
  "meilleur meilleure meilleurs meilleures offre offres option options resultat resultats annonce annonces disponible disponibles autour pres proche possible " +
  "service prestataire prestation opportunite produit article quelque chose continue continuer ici bonjour bonsoir salut hello coucou ok oui non accord d").split(" "));

/** Vrai si la phrase nomme quelque chose à chercher ; faux pour une vente, un bouton ou une consigne. */
export function isSearchNeed(text: unknown): boolean {
  const raw = normalize(text);
  if (raw.length < 3 || isBareBotDelegation(text)) return false;
  if (/^(je vends?|vends?|a vendre|vendre|je propose|proposer|je refuse|j'accepte|je confirme|je le veux|interesse)\b/.test(raw)) return false;
  if (/^(compare|comparer|resume|explique|negocie|contacte|continue|que faut|ou en|quelles? action)\b/.test(raw)) return false;
  if (/\b(trouve|trouver|cherche|chercher)\b.*\b(acheteurs?|clients?)\b/.test(raw)) return false;
  if (/\b(aide[- ]moi a|demande[- ]moi|creer une veille)\b/.test(raw)) return false;
  return raw.replace(/[^a-z0-9 ]/g, " ").split(" ").some((word) => word.length > 1 && !EMPTY_WORDS.has(word));
}

export type RecentMessage = {
  text?: string | null;
  direction?: string | null;
  article_id?: string | null;
  meta?: Record<string, unknown> | null;
};
export type WatchNeed = { mode: "buy"; goal: string } | { mode: "sell"; goal: string; articleId: string };

/** Dernier besoin exprimé, messages du plus récent au plus ancien. */
export function lastWatchNeed(messages: RecentMessage[]): WatchNeed | null {
  let publishedArticle: string | null = null;
  for (const row of messages) {
    if (row.direction === "out") {
      if (!publishedArticle && String(row.meta?.intent ?? "").toUpperCase() === "SELL" && row.article_id) publishedArticle = row.article_id;
      continue;
    }
    const text = String(row.text ?? "").trim();
    if (/^\s*(je\s+vends?|vends?|à\s+vendre)\b/i.test(text)) {
      if (!publishedArticle) return null;
      const goal = text.replace(/^\s*(?:je\s+vends?|vends?|à\s+vendre)\s*:?\s*/i, "").split("\n")[0].trim();
      return goal.length >= 2 ? { mode: "sell", goal: goal.slice(0, 200), articleId: publishedArticle } : null;
    }
    if (isSearchNeed(text) && (SEARCH_VERB.test(normalize(text)) || text.split(/\s+/).length <= 8)) {
      return { mode: "buy", goal: text.replace(/\s+/g, " ").slice(0, 500) };
    }
  }
  return null;
}

/** Ville écrite dans une annonce (« Ville : Abomey-Calavi ») : elle prime sur celle du profil. */
export function cityFromListing(text: unknown): string | null {
  const match = String(text ?? "").match(/(?:^|\n)\s*ville\s*:\s*([^\n]{2,80})/i);
  const city = match?.[1]?.replace(/\s+/g, " ").trim().replace(/[.,;]+$/, "") ?? "";
  return city.length >= 2 ? city : null;
}

/** Prix lisible ; une annonce sans prix n'est jamais affichée « 0 FCFA ». */
export function priceLabel(value: unknown, format: (n: number) => string): string {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? format(n) : "Prix à demander";
}

type MandateLike = { status?: string; expires_at?: string | null; metadata?: Record<string, unknown> | null };
export const recommendationsOnly = (mandate: MandateLike | null | undefined) =>
  mandate?.metadata?.completion_goal === "recommendations";

/** Une recherche vide reste en veille jusqu'à son échéance au lieu de se fermer sans suite. */
export function keepsWatching(mandate: MandateLike, resultCount: number, now = Date.now()): boolean {
  const expiry = Date.parse(String(mandate.expires_at ?? ""));
  return resultCount === 0 && recommendationsOnly(mandate) && Number.isFinite(expiry) && expiry > now;
}

/** Crée (ou retrouve) une veille sans aucun droit de contact. */
// deno-lint-ignore no-explicit-any
export async function startBotWatch(sb: any, input: { ownerId: string; need: WatchNeed; city?: string | null; budgetMax?: number | null; surface: string }) {
  const { ownerId, need } = input;
  const now = Date.now();
  const active = await sb.from("waouh_avatar_mandates").select("id,expires_at").eq("owner_id", ownerId)
    .eq("status", "active").eq("goal", need.goal).eq("mode", need.mode)
    .gt("expires_at", new Date(now).toISOString()).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (active.error) throw new Error("watch_lookup_failed");
  if (active.data?.id) return { id: active.data.id as string, existing: true };

  const expiresAt = new Date(now + DEFAULT_MISSION_HOURS * 3600_000).toISOString();
  const budget = need.mode === "buy" && Number(input.budgetMax) > 0 ? Number(input.budgetMax) : null;
  const id = await automaticMandateId(ownerId, `bot-watch:${need.mode}:${need.goal.toLowerCase()}`, new Date(now).toISOString().slice(0, 13));
  const created = await sb.from("waouh_avatar_mandates").insert({
    id, owner_id: ownerId, mode: need.mode, autonomy_mode: "assisted", goal: need.goal, normalized_query: need.goal,
    city: input.city || null, budget_max: budget, max_contacts: 3, max_followups: 0,
    allow_waouh: false, allow_whatsapp: false, allow_public_business: false, allow_blind_message: false,
    allow_email: false, allow_sms_rcs: false, require_approval_for_c1: true,
    status: "active", next_run_at: new Date(now).toISOString(), expires_at: expiresAt,
    metadata: {
      origin_surface: input.surface, completion_goal: "recommendations", user_confirmed_mandate: true,
      use_paid_sources: false, max_negotiation_rounds: 0,
      ...(need.mode === "sell" ? { article_id: need.articleId } : {}),
    },
  }).select("id").single();
  // Deux envois simultanés de la même phrase : la première écriture gagne.
  if (created.error && created.error.code !== "23505") throw new Error("watch_create_failed");
  const intent = await sb.from("waouh_persistent_intents").insert({
    id: await automaticMandateId(ownerId, `intent:${id}`, null),
    owner_id: ownerId, mandate_id: id, mode: need.mode === "sell" ? "find_buyers" : "find_sellers",
    query_text: need.goal, city: input.city || null, budget_max: budget, scan_interval_minutes: 60,
    status: "active", next_scan_at: new Date(now).toISOString(), expires_at: expiresAt,
    metadata: { origin: "bot_watch" },
  });
  if (intent.error && intent.error.code !== "23505") {
    await sb.from("waouh_avatar_mandates").update({ status: "cancelled" }).eq("id", id).eq("owner_id", ownerId);
    throw new Error("watch_intent_failed");
  }
  return { id, existing: false };
}
