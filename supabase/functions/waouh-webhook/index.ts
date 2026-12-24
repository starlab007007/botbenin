import { cityFromListing, priceLabel } from "../_shared/waouh-bot-watch.ts";
import {freeDiscoveryPlan,freeDiscoveryResultFits} from "../_shared/waouh-free-discovery.ts";
import { CENTRAL_WAHA_SESSION, whatsAppPhoneCandidates } from "../_shared/waouh-central-whatsapp.ts";
import { handleWhatsAppExchangeCommand } from "../_shared/waouh-whatsapp-exchange.ts";
import { handleRoomGuestInbound } from "../_shared/waouh-room-guest.ts";
import { isServiceRoleRequest } from '../_shared/waouh-auth.ts';
import { appendExternalReply, createExchangeInvite, handleExternalExchange, wakeExternalAvatar } from '../_shared/waouh-external-exchange.ts';
import { classifyAvatarReply, selectReplyJourney } from "../_shared/waouh-avatar-lifecycle.ts";
import { avatarNotice, revokeAvatarContacts } from "../_shared/waouh-avatar-orchestrator.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.8";
import {
  normalizeBeninPhone,
  resolveWaouhUserByPhone,
  ensureWaouhVendorStub,
  beninPhoneCandidates,
} from "../_shared/waouh-phone.ts";
import { promoteCatalogToArticle } from "../_shared/waouh-promote.ts";
import { openNegotiationsForSiblings, resolveSiblingUserIds } from "../_shared/waouh-identity.ts";
import { resolveProductThread, bindThreadState } from "../_shared/waouh-thread.ts";
import { chatCatalogV3Enabled, chatInterestFastPathEnabled, chatRouterV2Enabled, chatWriterV2Enabled, recordChatMessage, resolveThreadIdForEvent } from "../_shared/waouh-chat-writer.ts";
import { articleEntryActionsV3, negotiationActions as registryNegotiationActions, negotiationActionsV3 } from "../_shared/waouh-commands.ts";
import { renderCatalog, unavailableKey } from "../_shared/waouh-message-catalog.ts";
import { openBuyerDeal } from "../_shared/waouh-deal-open.ts";
import { findRadarOutreachContext, findRadarSellerOutreachContext } from "../_shared/waouh-radar.ts";
import { extractFallbackKeywords, expandKeywordVariants, escapeIlikeToken, matchesAnyKeyword, scoreRelevance, normalizeCategorySafe, titleMatchesRequest } from "../_shared/waouh-keywords.ts";
import { compareMarketPrice, shortMarketLine } from "../_shared/waouh-price.ts";
import {
  nativeEngineRequestAuthorized,
  requiresNativeEngineAuthorization,
} from "../_shared/waouh-tel/native-engine-auth.ts";
import { telRuntimeSecret } from "../_shared/waouh-tel/runtime-secret.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-waouh-session",
};

const AI_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;

function normalizeCategory(value: string | null | undefined) {
  const v = String(value || "").toLowerCase();
  if (/t[ée]l[ée]phone|smartphone|iphone|android/.test(v)) return "smartphone";
  if (/ordinateur|pc|laptop|macbook/.test(v)) return "ordinateur";
  if (/v[êe]tement|tissu|chaussure|mode|habit/.test(v)) return "vetement";
  if (/voiture|moto|v[ée]hicule|auto/.test(v)) return "vehicule";
  if (/frigo|cong[ée]lateur|machine|[ée]lectrom[ée]nager/.test(v)) return "electromenager";
  if (/maison|logement|immobilier|location|terrain|chambre|salon|meuble/.test(v)) return "meuble";
  return "autre";
}

function extractProductPhotos(source: any): string[] {
  const p = source?.product || source || {};
  const raw = [p.image_url, p.image, p.thumbnail_url, ...(Array.isArray(p.images) ? p.images : []), ...(Array.isArray(p.photos) ? p.photos : [])];
  return [...new Set(raw.filter((u: any) => typeof u === "string" && /^https?:\/\//i.test(u)))].slice(0, 6);
}

/**
 * Pour un produit issu du catalogue unifié, résout le numéro WhatsApp du vendeur
 * ET les sessions web du compte ayant enregistré l'entreprise (partner).
 * Source partner   → cherche dans le produit puis dans waouh_partner_businesses,
 *                    puis remonte vers waouh_partners.user_id pour trouver toutes
 *                    les waouh_users (web_session_id) liées à ce auth user.
 * Source radar     → utilise le contact_phone scrapé (déjà sur le pick).
 */
async function resolveVendorContacts(sb: any, pick: any): Promise<{ phone: string | null; phones: string[]; owner_auth_user_id: string | null; web_sessions: Array<{ user_id: string; web_session_id: string }> }> {
  // Priorité de routage : on garde UN SEUL numéro par identité destinataire.
  // Sinon un vendeur App qui a aussi un compte partner reçoit la même notif
  // 2× (cas Bug 1 du scénario B). Ordre : whatsapp business > seller direct
  // > partner > téléphones secondaires (mobile money / contact_phone).
  const candidates: Array<{ raw: string | null | undefined; rank: number }> = [
    { raw: pick?.vendeur_whatsapp, rank: 1 },
    { raw: pick?.contact_whatsapp, rank: 1 },
    { raw: pick?.vendeur_phone,    rank: 3 },
    { raw: pick?.contact_phone,    rank: 3 },
    { raw: pick?.vendeur_mobile_money, rank: 4 },
  ];
  let ownerAuthId: string | null = null;
  if (pick?.business_id) {
    const { data: biz } = await sb.from("waouh_partner_businesses")
      .select("whatsapp, telephone, mobile_money_number, partner_id")
      .eq("id", pick.business_id).maybeSingle();
    if (biz) {
      candidates.push({ raw: biz.whatsapp, rank: 1 });
      candidates.push({ raw: biz.telephone, rank: 3 });
      candidates.push({ raw: biz.mobile_money_number, rank: 4 });
      if (biz.partner_id) {
        const { data: partner } = await sb.from("waouh_partners")
          .select("user_id, whatsapp, telephone, mobile_money_number")
          .eq("id", biz.partner_id).maybeSingle();
        if (partner) {
          ownerAuthId = partner.user_id || null;
          candidates.push({ raw: partner.whatsapp, rank: 2 });
          candidates.push({ raw: partner.telephone, rank: 3 });
          candidates.push({ raw: partner.mobile_money_number, rank: 4 });
        }
      }
    }
  }
  // Normalise, dédoublonne par numéro canonique, garde l'ordre de priorité.
  const seenPhone = new Set<string>();
  const ranked: Array<{ phone: string; rank: number }> = [];
  for (const c of candidates) {
    const canon = normalizeBeninPhone(c.raw);
    if (canon && !seenPhone.has(canon)) {
      seenPhone.add(canon);
      ranked.push({ phone: canon, rank: c.rank });
    }
  }
  ranked.sort((a, b) => a.rank - b.rank);

  // 🔒 Bug 1 fix — Dédup par IDENTITÉ destinataire (waouh_users.id /
  // auth_user_id). Si plusieurs numéros mènent au même utilisateur WAOUH,
  // on ne garde que le numéro le mieux classé pour éviter les notifs doublons.
  const seenUserKey = new Set<string>();
  const phones: string[] = [];
  for (const r of ranked) {
    try {
      const cand = beninPhoneCandidates(r.phone);
      const { data: u } = cand.length
        ? await sb.from("waouh_users")
            .select("id, auth_user_id")
            .in("phone_number", cand)
            .limit(1)
            .maybeSingle()
        : { data: null };
      const key = (u as any)?.auth_user_id || (u as any)?.id || `phone:${r.phone}`;
      if (seenUserKey.has(key)) continue;
      seenUserKey.add(key);
    } catch {
      if (seenUserKey.has(`phone:${r.phone}`)) continue;
      seenUserKey.add(`phone:${r.phone}`);
    }
    phones.push(r.phone);
  }

  let webSessions: Array<{ user_id: string; web_session_id: string }> = [];
  if (ownerAuthId) {
    const { data: rows } = await sb.from("waouh_users")
      .select("id, web_session_id")
      .eq("auth_user_id", ownerAuthId)
      .not("web_session_id", "is", null)
      .order("updated_at", { ascending: false })
      .limit(20);
    const seenWs = new Set<string>();
    for (const r of (rows || [])) {
      if (!r.web_session_id || seenWs.has(r.web_session_id)) continue;
      seenWs.add(r.web_session_id);
      webSessions.push({ user_id: r.id, web_session_id: r.web_session_id });
    }
  }
  return { phone: phones[0] || null, phones, owner_auth_user_id: ownerAuthId, web_sessions: webSessions };
}

/** Compat : ancien helper renvoyant uniquement le numéro brut. */
async function resolveVendorPhone(sb: any, pick: any): Promise<string | null> {
  const r = await resolveVendorContacts(sb, pick);
  return r.phone;
}

async function promoteRadarSeller(sb: any, sig: any, fallbackCategory = "autre") {
  if (sig.promoted_article_id) {
    const { data: art } = await sb.from("waouh_articles").select("id,title,price,seller_id,photos,market_price_min,market_price_max").eq("id", sig.promoted_article_id).maybeSingle();
    if (art) return art;
  }
  const phone = normalizeBeninPhone(sig.contact_phone || sig.raw_text || sig.contact_handle);
  let sellerId: string | null = sig.waouh_user_id || null;
  if (!sellerId) {
    const { data: existing } = phone ? await sb.from("waouh_users").select("id").eq("phone_number", phone).maybeSingle() : { data: null };
    sellerId = existing?.id ?? null;
  }
  if (!sellerId) {
    const { data: created } = await sb.from("waouh_users").insert({
      phone_number: phone,
      display_name: sig.contact_handle || "Vendeur Radar IA",
      channel: "whatsapp",
      city: sig.city,
    }).select("id").single();
    sellerId = created?.id ?? null;
  }
  if (!sellerId) return null;
  const title = sig.product?.title || sig.product?.name || String(sig.raw_text || "Annonce Radar IA").slice(0, 120);
  const price = Number(sig.price || sig.product?.price || 0);
  const photos = extractProductPhotos(sig);
  const { data: existingArticle } = await sb.from("waouh_articles").select("id,title,price,seller_id,photos,market_price_min,market_price_max").eq("origin_signal_id", sig.id).maybeSingle();
  if (existingArticle) return existingArticle;
  const { data: art, error } = await sb.from("waouh_articles").insert({
    seller_id: sellerId,
    title,
    description: sig.raw_text,
    category: normalizeCategory(sig.category || sig.product?.category || fallbackCategory),
    price,
    currency: "XOF",
    city: sig.city,
    photos,
    status: "active",
    origin: "radar",
    origin_signal_id: sig.id,
  }).select("id,title,price,seller_id,photos,market_price_min,market_price_max").single();
  if (error) { console.warn("[radar promote seller]", error); return null; }
  await sb.from("waouh_radar_signals").update({ promoted_article_id: art.id, waouh_user_id: sellerId, contact_phone: phone ?? sig.contact_phone, status: "notified" }).eq("id", sig.id);
  return art;
}

/**
 * Promeut une annonce SerpAPI (`waouh_external_listings`) en `waouh_articles`,
 * en créant un stub vendeur si besoin. Idempotent via `promoted_article_id`.
 */
async function promoteExternalListing(sb: any, ext: any, fallbackCategory = "autre") {
  if (!ext?.external_listing_id) return null;
  // Source-of-truth ré-lue pour idempotence concurrente
  const { data: row } = await sb.from("waouh_external_listings")
    .select("id,title,description,category,price,city,seller_phone,seller_name,image_url,source_url,promoted_article_id,seller_user_id")
    .eq("id", ext.external_listing_id).maybeSingle();
  if (!row) return null;
  if (row.promoted_article_id) {
    const { data: art } = await sb.from("waouh_articles")
      .select("id,title,price,seller_id,photos,market_price_min,market_price_max")
      .eq("id", row.promoted_article_id).maybeSingle();
    if (art) return art;
  }
  const phone = normalizeBeninPhone(row.seller_phone);
  let sellerId: string | null = row.seller_user_id || null;
  if (!sellerId && phone) {
    const { data: existing } = await sb.from("waouh_users").select("id").eq("phone_number", phone).maybeSingle();
    sellerId = existing?.id ?? null;
  }
  if (!sellerId) {
    const { data: created } = await sb.from("waouh_users").insert({
      phone_number: phone,
      display_name: row.seller_name || "Vendeur SerpAPI",
      channel: "whatsapp",
      city: row.city,
    }).select("id").single();
    sellerId = created?.id ?? null;
  }
  if (!sellerId) return null;
  const photos = [row.image_url].filter((u: any) => typeof u === "string" && /^https?:\/\//i.test(u));
  const { data: art, error } = await sb.from("waouh_articles").insert({
    seller_id: sellerId,
    title: row.title || "Annonce SerpAPI",
    description: row.description,
    category: normalizeCategory(row.category || fallbackCategory),
    price: Number(row.price || 0),
    currency: "XOF",
    city: row.city,
    photos,
    status: "active",
    origin: "radar",
    source_channel: "radar_ia",
    contact_whatsapp: phone,
  }).select("id,title,price,seller_id,photos,market_price_min,market_price_max").single();
  if (error) { console.warn("[promote external]", error); return null; }
  await sb.from("waouh_external_listings").update({
    promoted_article_id: art.id,
    seller_user_id: sellerId,
    status: "promoted",
  }).eq("id", row.id);
  return art;
}



// Une panne de l'IA ne doit jamais couper le chat : les règles locales prennent le relais.
async function ai(system: string, user: string, json = true) {
  let txt = "";
  try {
    const res = await fetch(AI_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({
        model: (Deno.env.get("GEMINI_CHAT_MODEL") || "google/gemini-3.5-flash-lite"),
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        ...(json ? { response_format: { type: "json_object" } } : {}),
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    txt = (await res.json())?.choices?.[0]?.message?.content ?? "";
  } catch (error) {
    console.warn("[ai] indisponible", error instanceof Error ? error.message : "échec");
  }
  if (!json) return txt;
  try {
    const parsed = JSON.parse(txt);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch { return {}; }
}


// Chat v2 (interrupteur chat_writer_v2) — une seule mécanique de décision.
// Le moteur ci-dessous gardait sa propre négociation (OUI/NON/contre-offre) :
// acceptation SANS deal ni transaction ni thread, message « contactez-le »
// contraire au parcours livreur WAOUH, et choix de la négociation la plus
// récente sans tenir compte du thread. Quand la négociation a un thread, la
// décision est confiée au routeur canonique (transition atomique).
async function delegateToNegotiationRouter(
  sb: any,
  neg: any,
  siblingIds: string[],
  command: { text: string; buttonPayload?: string | null },
  opts: { scoped?: boolean } = {},
): Promise<Record<string, any> | null> {
  if (!neg?.id || !neg?.thread_id) return null;
  if (!(await chatRouterV2Enabled(sb))) return null;
  const url = Deno.env.get("SUPABASE_URL");
  const srv = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !srv) return null;
  const actorIsBuyer = siblingIds.includes(neg.buyer_user_id);
  const actorIsSeller = siblingIds.includes(neg.seller_user_id);
  if (actorIsBuyer === actorIsSeller) {
    return {
      reply: "⚠️ Cette négociation ne peut pas être modifiée depuis cette identité.",
      intent: "negotiation_actor_invalid",
      actions: [],
    };
  }
  const actorId = actorIsBuyer ? neg.buyer_user_id : neg.seller_user_id;
  // Plusieurs négociations ouvertes : on ne devine pas laquelle est visée
  // (le moteur prenait « la plus récente »), on demande de répondre depuis
  // le bon produit ou le bouton du dernier message.
  // Négociation déjà ciblée par son article / son fil (scoped) : aucune ambiguïté à lever.
  if (siblingIds.length > 0 && !opts.scoped) {
    const openNegs = await openNegotiationsForSiblings(sb, siblingIds, { select: "id, updated_at", limit: 2 });
    if (Array.isArray(openNegs) && openNegs.length > 1) {
      return {
        reply: "🤝 Vous avez plusieurs négociations en cours. Répondez depuis la fenêtre du produit concerné, ou touchez le bouton du dernier message de cette négociation.",
        intent: "negotiation_context_required",
        actions: [],
      };
    }
  }
  try {
    const res = await fetch(`${url}/functions/v1/waouh-negotiation-router`, {
      method: "POST",
      headers: { Authorization: `Bearer ${srv}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        text: command.text,
        button_payload: command.buttonPayload ?? null,
        user_id: actorId,
        thread_id: neg.thread_id,
        negotiation_id: neg.id,
      }),
    });
    const data = await res.json().catch(() => null);
    const replyText = typeof data?.reply === "string" && data.reply.trim()
      ? data.reply
      : (typeof data?.message === "string" && data.message.trim() ? data.message : null);
    if (replyText) return { ...data, reply: replyText };
  } catch (e) {
    console.warn("[waouh-webhook] negotiation delegation failed", e);
  }
  return {
    reply: "⚠️ Votre réponse n'a pas pu être traitée pour le moment. Rien n'a été validé : réessayez dans un instant.",
    intent: "negotiation_unavailable",
    actions: [],
  };
}

// Parcours v3 — Lot 1 : négociation ouverte d'UN article pour une personne
// (toutes ses identités). Remplace « la plus récente, tous produits ».
async function findOpenNegotiationForArticle(
  // deno-lint-ignore no-explicit-any
  sb: any,
  articleId: string | null | undefined,
  siblingIds: string[],
  // deno-lint-ignore no-explicit-any
): Promise<any | null> {
  if (!articleId || siblingIds.length === 0) return null;
  const data = await openNegotiationsForSiblings(sb, siblingIds, { articleId, limit: 2 });
  // Plusieurs négociations sur le même article (vendeur avec deux acheteurs) :
  // on ne devine pas, l'appelant garde son chemin historique.
  return Array.isArray(data) && data.length === 1 ? data[0] : null;
}

const DEFAULT_NOT_UNDERSTOOD = "Désolé, je n'ai pas compris. Tapez 'aide' pour les commandes.";

/** Terme de clôture explicite d'une discussion terminée. Pure. */
export function isCloseDiscussionText(text: string): boolean {
  return /^\s*(cl[oô]turer|cl[oô]ture|fermer|ferme|terminer|fin|c['’]?est\s+(fini|termin[ée]))(\s+(la|cette)?\s*(discussion|conversation|chat|commande))?\s*[.!]?\s*$/i
    .test(text || "");
}

/** Remerciement après une vente : lu comme une clôture seulement si une discussion terminée attend. Pure. */
export function isThanksText(text: string): boolean {
  return /^\s*(merci|merci\s+beaucoup|ok\s+merci|super\s+merci|thanks?)\s*[.!]*\s*$/i.test(text || "");
}

const money = (n: number | string | null | undefined) =>
  new Intl.NumberFormat("fr-FR").format(Math.round(Number(n) || 0)) + " FCFA";
const roundTo25 = (n: number) => Math.max(25, Math.round(n / 25) * 25);

/** Bouton d'ouverture directe de la fenêtre article × interlocuteur (payload complet). Pure. */
export function openMatchAction(n: any, role: string, title: string, myTurn: boolean) {
  const cp = role === "buyer" ? n.seller_user_id : n.buyer_user_id;
  const short = title.length > 22 ? title.slice(0, 21) + "…" : title;
  return {
    id: `ouvrir-match:${n.article_id}`,
    label: `${myTurn ? "📩" : "⏳"} ${short}`,
    article_id: n.article_id, thread_id: n.thread_id ?? null, negotiation_id: n.id,
    counterpart_user_id: cp ?? null, role, title,
  };
}

/**
 * Remplace le « je n'ai pas compris » sec : lit la situation réelle de la personne (négociations, résultats de recherche)
 * et propose l'action concrète à taper. Texte WhatsApp (*gras*), identique sur Web et App.
 */
export async function buildSmartFallback(
  // deno-lint-ignore no-explicit-any
  sb: any, user: any, conv: any, text: string,
): Promise<{ reply: string; actions: Array<{ id: string; label: string; [k: string]: any }> }> {
  const echo = String(text || "").trim().replace(/\s+/g, " ").slice(0, 60);
  const intro = echo ? `🤔 Je n'ai pas bien saisi « ${echo} ».` : "🤔 Je n'ai pas bien saisi votre message.";
  const outro = "Besoin de toutes les commandes ? Tapez *aide*.";
  try {
    const ids = await resolveSiblingUserIds(sb, user);
    const open = await openNegotiationsForSiblings(sb, ids, { limit: 6 });
    if (open.length > 0) {
      const articleIds = [...new Set(open.map((n: any) => n.article_id).filter(Boolean))];
      const { data: arts } = await sb.from("waouh_articles").select("id,title,price").in("id", articleIds);
      const byId = new Map((arts || []).map((a: any) => [a.id, a]));
      const rows = open.map((n: any) => {
        const art: any = byId.get(n.article_id);
        const role = ids.includes(n.buyer_user_id) ? "buyer" : "seller";
        const myTurn = String(n.last_actor || "").toLowerCase() !== role;
        return { n, art, role, myTurn, title: String(art?.title || "l'article").trim() };
      });
      if (rows.length === 1) {
        const { n, art, role, myTurn, title } = rows[0];
        const offer = Number(n.last_offer_price || 0);
        const listed = Number(art?.price || 0);
        const mid = role === "seller" && listed > offer && offer > 0 ? roundTo25((listed + offer) / 2)
          : role === "buyer" && listed > 0 ? roundTo25(Math.min(listed, Math.max(offer, listed * 0.9))) : offer;
        if (myTurn) {
          return {
            reply: `${intro}\n\n📩 *${title}* : offre de *${money(offer)}* en attente de *votre* réponse.\n\n✅ *OUI* pour accepter\n❌ *NON* pour refuser\n💬 *Je propose ${mid}* pour contre-proposer\n\n${outro}`,
            actions: [openMatchAction(n, role, title, true)],
          };
        }
        return {
          reply: `${intro}\n\n⏳ *${title}* : votre offre de *${money(offer)}* est chez ${role === "buyer" ? "le vendeur" : "l'acheteur"}. Je vous préviens dès sa réponse.\n\n💬 Changer votre prix : *Je propose ${mid}*\n🔎 Autre produit : *Je cherche …*\n\n${outro}`,
          actions: [openMatchAction(n, role, title, false)],
        };
      }
      const lines = rows.slice(0, 4).map((r: any) =>
        `• *${r.title}* — ${money(r.n.last_offer_price)} (${r.myTurn ? "à vous de répondre" : "en attente de l'autre partie"})`);
      return {
        reply: `${intro}\n\nVous avez *${rows.length} négociations* en cours :\n${lines.join("\n")}\n\n👉 Touchez un article ci-dessous pour ouvrir sa discussion et continuer directement.\n\n${outro}`,
        actions: [...rows].sort((a: any, b: any) => Number(b.myTurn) - Number(a.myTurn)).slice(0, 3)
          .map((r: any) => openMatchAction(r.n, r.role, r.title, r.myTurn)),
      };
    }
    const matches = Array.isArray(conv?.context?.last_matches) ? conv.context.last_matches : [];
    if (matches.length > 0) {
      const lines = matches.slice(0, 3).map((m: any, i: number) => `${i + 1}. *${String(m.title || "Article").trim()}* — ${money(m.price)}`);
      return {
        reply: `${intro}\n\n🔎 Voici vos derniers résultats :\n${lines.join("\n")}\n\n👉 Écrivez *Intéressé 1* pour contacter le vendeur, ou *Je cherche …* pour une nouvelle recherche.\n\n${outro}`,
        actions: matches.slice(0, 3).map((_: any, i: number) => ({ id: `intéressé ${i + 1}`, label: `👉 Intéressé ${i + 1}` })),
      };
    }
  } catch (e) {
    console.warn("[waouh-webhook] smart fallback context failed", e);
  }
  const hasAmount = /\d{3,}/.test(echo);
  const hint = hasAmount
    ? "Je vois un montant, mais aucune négociation n'est ouverte. Cherchez d'abord le produit : *Je cherche un téléphone à Cotonou*, puis *Intéressé 1*."
    : "Dites-moi simplement ce que vous voulez faire :";
  return {
    reply: `${intro}\n\n${hint}\n\n🛒 *Je cherche* un ventilateur à Cotonou, budget 25000\n📦 *Je vends* mes chaussures à 15000 (joignez une photo)\n💬 *Je propose 1300* (après avoir choisi un article)\n\n${outro}`,
    actions: [],
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Meta WhatsApp verification (sprint 2)
  if (req.method === "GET") {
    const url = new URL(req.url);
    const challenge = url.searchParams.get("hub.challenge");
    const verifyToken = url.searchParams.get("hub.verify_token");
    const expected = Deno.env.get("WHATSAPP_VERIFY_TOKEN");
    if (verifyToken && expected && verifyToken === expected) {
      return new Response(challenge ?? "", { headers: corsHeaders });
    }
    return new Response("forbidden", { status: 403, headers: corsHeaders });
  }

  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const body = await req.json();
    const inboundMetaMessage = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0] ?? null;
    const inboundMessageRef = [
      body.message_id,
      body.messageId,
      body.id,
      body.message?.id,
      body._data?.id?._serialized,
      body._data?.id,
      inboundMetaMessage?.id,
    ].find((value) => typeof value === "string" && value.trim().length > 0)?.trim() ?? null;

    const phone = body.phone_number || inboundMetaMessage?.from;
    const webSessionId = body.web_session_id || null;
    const text = body.text || body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body || "";
    const lat = body.lat ?? 6.36;
    const lng = body.lng ?? 2.42;
    const city = body.city ?? "Cotonou";
    const channel = body.channel ?? (webSessionId ? "web" : "whatsapp");
    const attachments = Array.isArray(body.attachments) ? body.attachments : [];
    const passedUserId = body.user_id || null;
    // Indices fournis par waouh-channel-in (article / fil du message).
    const articleHint: string | null = typeof body.article_hint === "string" && body.article_hint ? body.article_hint : null;
    const nativeMessagingRequest = requiresNativeEngineAuthorization(body);

    // 🔒 Le cœur n'est appelable que par les fonctions internes (service role) ou
    // par le moteur natif authentifié. Jamais directement depuis un navigateur.
    if (!nativeMessagingRequest && !isServiceRoleRequest(req)) {
      return new Response(JSON.stringify({ error: "service_role_required" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (nativeMessagingRequest) {
      const expected = await telRuntimeSecret("internal_secret");
      const authorization = req.headers.get("authorization") || "";
      if (!nativeEngineRequestAuthorized(body, authorization, expected)) {
        return new Response(JSON.stringify({ error: "native_messaging_authorization_required" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    if ((!phone && !webSessionId) || (!text && attachments.length === 0)) {
      return new Response(JSON.stringify({ ok: true, skipped: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Find/upsert user (prefer passed id, then web_session_id, then phone)
    let user: any = null;
    if (passedUserId) {
      const { data } = await sb.from("waouh_users").select("*").eq("id", passedUserId).maybeSingle();
      user = data;
    }
    if (!user && webSessionId) {
      const { data } = await sb.from("waouh_users").select("*").eq("web_session_id", webSessionId).maybeSingle();
      user = data;
    }
    if (!user && phone && !phone.startsWith("web:")) {
      const { data } = await sb.from("waouh_users").select("*").eq("phone_number", phone).maybeSingle();
      user = data;
    }
    if (!user) {
      const { data: created } = await sb.from("waouh_users").insert({
        phone_number: phone && !phone.startsWith("web:") ? phone : null,
        web_session_id: webSessionId,
        channel, city,
        location: `SRID=4326;POINT(${lng} ${lat})` as any,
      }).select().single();
      user = created;
    }

    // Pré-détection règles déterministes (avant AI)
    const lower = (text || "").toLowerCase();
    // Tolérant aux fautes : intéressé / interesse / interressé / interesé / interrese …
    const INTEREST_RE = /\bint[eé]r{1,2}[eé]ss?[eé]?[se]?\b/i;
    const interestedKw = INTEREST_RE.test(lower)
      || /\b(je\s+veux|je\s+prends|d'accord|ok|oui|acheter|contacte|contact)\b/i.test(lower);
    // Numéro associé : #1, n°1, intéressé 1, choix 1, article 1
    const numFromMarker   = lower.match(/(?:n[°o]\s*|#)(\d{1,2})/i);
    const numFromInterest = INTEREST_RE.test(lower) ? lower.match(/\b(\d{1,2})\b/) : null;
    const numFromChoice   = lower.match(/(?:choix|article)\s*(\d{1,2})/i);
    const numMatch = numFromMarker || numFromInterest || numFromChoice;
    const payKw = /(payer|paiement|payement|momo|mobile money|j'ach[èe]te maintenant|\bje paye\b|\bje paie\b)/i.test(lower);
    const receivedKw = /(j.?ai\s+(bien\s+)?re[cç]u|re[cç]u\s+l.?article|livraison\s+re[cç]ue|confirmer\s+la\s+r[ée]ception)/i.test(lower);
    const sellKw = /\b(?:je\s+)?(?:vends?|vend|vendre|vente|publier|annonce)\b/i.test(lower);
    const buyKw = /\b(?:je\s+)?(?:cherche|recherche|besoin|acheter|ach[èe]te)\b/i.test(lower);
    const negotiateKw = /\b(?:n[ée]gocier|negocier|n[ée]gociation|marchander|proposer\s+un\s+prix)\b/i.test(lower);
    const operatorKw: "mtn" | "moov" | "sbin" | null =
      /\bmtn\b/i.test(lower) ? "mtn" :
      /\bmoov\b/i.test(lower) ? "moov" :
      /\bsbin\b/i.test(lower) ? "sbin" : null;
    const operatorOnlyPay = !!operatorKw && /^(mtn|moov|sbin)$/i.test(lower.trim());
    // Détection numéro Mobile Money (à exclure du parsing montant)
    const phoneCtx = /(num[ée]ro|num[ée]ro\s*:|num\b|tel|t[ée]l|whatsapp|momo|mtn|moov|mobile money)/i.test(lower);
    let paymentPhone: string | null = null;
    if (phoneCtx || payKw) {
      const phoneMatch = text.match(/(?:\+?229\s?)?\s*(0?\d(?:[\s.\-]?\d){7,12})/);
      if (phoneMatch) {
        const digits = phoneMatch[0].replace(/\D/g, "");
        if (digits.length >= 8) paymentPhone = digits;
      }
    }
    // N'extrait un montant QUE s'il est explicitement marqué FCFA/CFA ou précédé d'un mot d'offre
    const explicitOffer = lower.match(/(?:propose|offre|offre\s+de|contre[\s-]?offre|prix|pour|à)\s*(\d{2,3}(?:[\s.,]?\d{3})+|\d{3,9})\s*(?:f|fcfa|cfa)?/i);
    const fcfaOffer = lower.match(/(\d{2,3}(?:[\s.,]?\d{3})+|\d{3,9})\s*(?:fcfa|cfa|f\s*cfa)\b/i);
    // Nombre seul (« 400 ») = contre-offre rapide quand on a une négo en cours
    const bareNumber = (() => {
      const cleaned = lower.trim().replace(/[\s.,]/g, "");
      if (/^\d{3,9}$/.test(cleaned)) return [cleaned, cleaned] as unknown as RegExpMatchArray;
      return null;
    })();
    const offerMatch = (!payKw && (explicitOffer || fcfaOffer || bareNumber)) || null;

    // Charge la conversation existante AVANT la détection d'intent (utile pour le fallback contextuel "1" seul)
    const { data: conv } = await sb.from("waouh_conversations")
      .select("*")
      .eq("phone_number", phone || `web:${webSessionId}`)
      .maybeSingle();

    // 🛰️ v10 — Hydratation Radar IA → Scénario B.
    // Si un acheteur scrapé répond à un template `radar_buyer_outreach` sans
    // contexte article (nouvelle conversation WhatsApp), on reconstruit
    // last_matches + current_article_id depuis waouh_outbound_queue pour que
    // "OUI" déclenche CONFIRM index 1 et que la négo soit créée comme en B.
    let radarHydratedContext: any = (conv?.context as any) ?? {};
    let radarBuyerContext: { signal_id: string | null; hydrated_at: string } | null = null;

    // NEXUS Opportunity Journey — an inbound reply to an Avatar-mediated
    // outreach upgrades the relationship to C5 and, for an external seller,
    // materializes a private WAOUH article + product_meet so the user never
    // leaves the platform to negotiate.
    if (channel === "whatsapp" && phone && !phone.startsWith("web:") && isServiceRoleRequest(req)) {
      try {
        const normalizedReplyPhone = String(phone).replace(/\D/g, "");
        const phoneCandidates = whatsAppPhoneCandidates(normalizedReplyPhone);
        // Propriétaire joint par Bot pour un Deal Room : sa réponse WhatsApp entre dans l'échange (ou STOP).
        const roomGuestReply = await handleRoomGuestInbound(sb, phoneCandidates.length ? phoneCandidates : [normalizedReplyPhone], String(text || ""), String(inboundMessageRef || crypto.randomUUID()));
        if (roomGuestReply) return new Response(JSON.stringify({ ok: true, handled: "deal_room_guest", reply: roomGuestReply }), { headers: { "Content-Type": "application/json" } });
        const outreachBase = () => sb.from("waouh_outbound_queue").select("id,to_phone,payload,created_at,status", {count:"exact"})
          .eq("template", "nexus_discovery_outreach")
          .in("to_phone",phoneCandidates.length ? phoneCandidates : [normalizedReplyPhone])
          .in("status", ["sent", "delivered", "read"]);
        let outreachQuery = outreachBase();
        const replyReference = String(text || "").match(/\bWA-([a-f0-9]{8})\b/i)?.[1]?.toLowerCase();
        if (replyReference && classifyAvatarReply(text) !== "stop") outreachQuery = outreachQuery.like("payload->>journey_id",replyReference+"-%");
        else if (body.quoted_message_id && classifyAvatarReply(text) !== "stop") outreachQuery = outreachQuery.eq("payload->>provider_message_id",String(body.quoted_message_id));
        let outreachResult = await outreachQuery.order("created_at", {ascending:false}).limit(200);
        if (!replyReference && body.quoted_message_id && !outreachResult.data?.length && !outreachResult.error) {
          // Some WAHA engines quote a bare stanza ID instead of the serialized message ID.
          // Fall back to contact scope and require a WA reference if several journeys remain.
          outreachResult = await outreachBase().order("created_at", {ascending:false}).limit(200);
        }
        const { data: outreachRows, count: outreachCount, error: outreachError } = outreachResult;
        if (outreachError) throw outreachError;
        if (Number(outreachCount) > 200 && !replyReference && classifyAvatarReply(text) !== "stop") return new Response(JSON.stringify({ok:true,handled:"avatar_reply_needs_reference",reply:"Précisez la référence WA de votre échange pour éviter de mélanger vos missions."}),{headers:{"Content-Type":"application/json"}});

        const replyJourneyIds = [...new Set((outreachRows ?? []).map((r: any) => r.payload?.journey_id).filter(Boolean))];
        const { data: liveReplyJourneys } = replyJourneyIds.length ? await sb.from("waouh_opportunity_journeys")
          .select("id,owner_id,stage").in("id", replyJourneyIds).not("stage", "in", /^SUIVI\s+WA-/i.test(String(text || "").trim()) ? '("cancelled")' : '("completed","cancelled")') : { data: [] };
        const liveIds = new Set((liveReplyJourneys ?? []).map((r: any) => r.id));
        let candidates = (outreachRows ?? []).filter((r: any) => liveIds.has(r.payload?.journey_id) && (!r.payload?.waha_session || r.payload.waha_session === CENTRAL_WAHA_SESSION));
        if (body.quoted_message_id) {
          const quoted = candidates.filter((r: any) => r.payload?.provider_message_id === body.quoted_message_id);
          if (quoted.length) candidates = quoted;
        }
        if (classifyAvatarReply(text) === "stop" && (outreachRows ?? []).length) {
          await revokeAvatarContacts(sb, (outreachRows ?? []).map((r: any) => r.payload?.contact_id).filter(Boolean));
          for (const j of liveReplyJourneys ?? []) {
            const invitation = await createExchangeInvite(sb, j);
            await handleExternalExchange(sb,"nexus.guest.stop",{token:invitation.url.split("#")[1],request_id:crypto.randomUUID()});
            await avatarNotice(sb, j.owner_id, `avatar-optout:${j.id}`, "Ce contact a demandé l’arrêt des messages. Les relances sont arrêtées.", j);
          }
          return new Response(JSON.stringify({ ok: true, handled: "avatar_optout", reply: "Les messages et relances liés à ces missions sont arrêtés." }), { headers: { "Content-Type": "application/json" } });
        }
        const nexusOutbound = selectReplyJourney(candidates, String(text || "")) as any;
        if (!nexusOutbound && candidates.length) {
          for (const j of liveReplyJourneys ?? []) await avatarNotice(sb, j.owner_id,
            `ambiguous-reply:${j.id}:${inboundMessageRef || new Date().toISOString().slice(0,10)}`,
            "Une réponse concerne plusieurs missions possibles. Précisez la référence WA de l’échange avant de poursuivre.", { journey_id: j.id });
          return new Response(JSON.stringify({ ok: true, handled: "avatar_reply_needs_reference", reply: "Plusieurs échanges sont possibles. Précisez la référence WA-xxxxxxxx figurant dans le message auquel vous répondez." }), { headers: { "Content-Type": "application/json" } });
        }

        const nexusPayload = nexusOutbound?.payload && typeof nexusOutbound.payload === "object"
          ? nexusOutbound.payload as Record<string, any>
          : null;
        const nexusSignalId = String(nexusPayload?.signal_id || "").trim();
        const nexusFabricId = String(nexusPayload?.fabric_id || (nexusSignalId ? "external:" + nexusSignalId : "")).trim();
        const nexusOwnerAuthId = String(nexusPayload?.initiated_by_auth_user || "").trim();
        const nexusContactId = String(nexusPayload?.contact_id || "").trim();
        const nexusMandateId = String(nexusPayload?.mandate_id || "").trim();

        if (nexusSignalId && nexusFabricId && nexusOwnerAuthId) {
          const { data: signal } = await sb.from("waouh_external_commerce_signals")
            .select("*").eq("id", nexusSignalId).maybeSingle();
          const { data: journey } = await sb.from("waouh_opportunity_journeys")
            .select("*")
            .eq("owner_id", nexusOwnerAuthId)
            .eq("fabric_id", nexusFabricId)
            .eq("id", nexusPayload!.journey_id)
            .not("stage", "in", /^SUIVI\s+WA-/i.test(String(text || "").trim()) ? '("cancelled")' : '("completed","cancelled")')
            .order("updated_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (signal && journey) {
            try {
              const commandReply = await handleWhatsAppExchangeCommand(sb, journey, "counterparty", String(text || ""), String(inboundMessageRef || crypto.randomUUID()));
              if (commandReply) return new Response(JSON.stringify({ ok: true, handled: "external_exchange_command", reply: commandReply }), { headers: { "Content-Type": "application/json" } });
            } catch (error) {
              return new Response(JSON.stringify({ ok: true, handled: "external_exchange_command_help", reply: String((error as Error).message).slice(0,600) }), { headers: { "Content-Type": "application/json" } });
            }
            await appendExternalReply(sb,journey,String(text || ""),"whatsapp",String(inboundMessageRef || crypto.randomUUID()));
            if (["negotiating","agreed","executing"].includes(journey.stage)) {
              await avatarNotice(sb,journey.owner_id,`external-reply:${inboundMessageRef || crypto.randomUUID()}`,`Réponse WhatsApp : ${String(text || "").slice(0,180)}`,journey);
              return new Response(JSON.stringify({ok:true,handled:"external_exchange_reply",reply:"Votre réponse a été transmise à votre interlocuteur WAOUH. Continuez ici ou dans le lien invité."}),{headers:{"Content-Type":"application/json"}});
            }
          }
          if (signal && journey && !["negotiating", "agreed", "executing"].includes(journey.stage)) {
            const disposition = classifyAvatarReply(text);
            if (disposition !== "positive" && journey.stage !== "negotiating") {
              const terminal = disposition === "negative" || disposition === "stop";
              await sb.from("waouh_opportunity_journeys").update({
                stage: terminal ? "cancelled" : "negotiating", last_response_at: new Date().toISOString(),
                last_action: terminal ? "counterparty_declined" : "reply_needs_clarification",
                last_message: terminal ? "La contrepartie ne souhaite pas poursuivre cette piste." : "Réponse reçue. Une précision est nécessaire avant de négocier.",
                metadata: { ...journey.metadata, reply_disposition: disposition, reply_preview: String(text || "").slice(0,180) },
                ...(terminal ? { completed_at: new Date().toISOString() } : {}),
              }).eq("id", journey.id);
              if (disposition === "stop" && nexusContactId) await sb.from("waouh_entity_contacts")
                .update({ verification_status: "revoked", contactability_level: "C0", consent_state: "revoked" }).eq("id", nexusContactId);
              await avatarNotice(sb, journey.owner_id, `avatar-reply:${journey.id}:${inboundMessageRef || disposition}`,
                terminal ? "Cette piste a refusé. Avatar poursuit les autres opportunités autorisées." : "Réponse reçue : précisez les conditions dans votre parcours Avatar.", journey);
              if (!terminal) wakeExternalAvatar(journey);
              return new Response(JSON.stringify({ ok: true, handled: "avatar_reply", disposition, reply: terminal ? "Votre refus a été enregistré. Cette piste est arrêtée." : "Votre réponse est transmise. Précisez le prix total, la quantité, la livraison et le paiement avec PROPOSER et la référence WA de cet échange." }), { headers: { "Content-Type": "application/json" } });
            }
            const replyAt = new Date().toISOString();
            if (nexusContactId) {
              try {
                const { data: contactMetrics } = await sb.from("waouh_entity_contacts")
                  .select("reply_count,avg_reply_delay_seconds").eq("id", nexusContactId).maybeSingle();
                const oldCount = Number(contactMetrics?.reply_count || 0);
                const oldAvg = Number(contactMetrics?.avg_reply_delay_seconds || 0);
                const sentAtMs = nexusOutbound?.created_at ? Date.parse(nexusOutbound.created_at) : NaN;
                const delaySeconds = Number.isFinite(sentAtMs) ? Math.max(0, (Date.now() - sentAtMs) / 1000) : 0;
                const nextAvg = delaySeconds > 0
                  ? ((oldAvg * oldCount) + delaySeconds) / (oldCount + 1)
                  : oldAvg;
                await sb.from("waouh_entity_contacts").update({
                  reply_count: oldCount + 1,
                  avg_reply_delay_seconds: nextAvg || null,
                  last_success_at: replyAt,
                  verification_status: "reachable",
                  is_whatsapp_reachable: true,
                  contactability_level: "C5",
                  verified_at: replyAt,
                  updated_at: replyAt,
                }).eq("id", nexusContactId);
              } catch (metricsError) {
                console.warn("[nexus-opportunity-reply] contact metrics", metricsError);
              }
            }
            await sb.rpc("waouh_append_conversation_bus_event", {
              p_owner_id: nexusOwnerAuthId,
              p_event_type: "nexus.counterparty_reply",
              p_channel: "whatsapp",
              p_direction: "in",
              p_fabric_id: nexusFabricId,
              p_journey_id: journey.id,
              p_mandate_id: nexusMandateId || journey.mandate_id || null,
              p_article_id: journey.article_id || null,
              p_thread_id: journey.thread_id || null,
              p_negotiation_id: journey.negotiation_id || null,
              p_deal_id: journey.deal_id || null,
              p_external_ref: inboundMessageRef ? `reply:${inboundMessageRef}` : null,
              p_payload: {
                reply_preview: String(text || "").slice(0, 180),
                contact_id: nexusContactId || null,
                signal_id: nexusSignalId,
              },
            });
            if (nexusMandateId || journey.mandate_id) {
              const mandateId = nexusMandateId || journey.mandate_id;
              if(inboundMessageRef) {
                const {error:receiptError}=await sb.rpc("waouh_record_mandate_reply",{p_mandate:mandateId,p_journey:journey.id,p_inbound_ref:String(inboundMessageRef)});
                if(receiptError) throw receiptError;
              }
            }
            await sb.from("waouh_external_commerce_signals")
              .update({
                contactability_level: "C5",
                updated_at: new Date().toISOString(),
                contact_summary: {
                  ...(signal.contact_summary || {}),
                  reply_received: true,
                  reply_received_at: new Date().toISOString(),
                  reply_channel: "whatsapp",
                },
              })
              .eq("id", signal.id);
            await sb.from("waouh_contact_packs").update({
              contactability_level: "C5",
              readiness_level: "R5",
              readiness_score: 100,
              actionability_score: 100,
              next_best_action: "NEGOTIATE",
              best_channel: "whatsapp",
              last_verified_at: replyAt,
              updated_at: replyAt,
            }).eq("fabric_id", nexusFabricId);
            let journeyArticleId: string | null = journey.article_id ?? null;
            let journeyThreadId: string | null = journey.thread_id ?? null;
            let journeyNegotiationId: string | null = journey.negotiation_id ?? null;

            if (["SELL","ANNOUNCE"].includes(String(signal.intent || "").toUpperCase())) {
              const { data: ownerActor } = await sb.from("waouh_users")
                .select("*").eq("auth_user_id", nexusOwnerAuthId)
                .order("updated_at", { ascending: false })
                .limit(1).maybeSingle();

              let externalActor: any = null;
              const { data: knownExternal } = await sb.from("waouh_users")
                .select("*").eq("phone_number", normalizedReplyPhone)
                .order("updated_at", { ascending: false })
                .limit(1).maybeSingle();
              externalActor = knownExternal;
              if (!externalActor) {
                const { data: createdExternal } = await sb.from("waouh_users").insert({
                  phone_number: normalizedReplyPhone,
                  display_name: signal.actor_name || signal.actor_handle || "Contact NEXUS",
                  city: signal.city || null,
                  country: signal.country_code || "BJ",
                  channel: "whatsapp",
                  is_verified: false,
                }).select("*").single();
                externalActor = createdExternal;
              }

              if (ownerActor?.id && externalActor?.id) {
                const canonicalExternalArticle = "nexus_external:" + signal.id;
                let { data: article } = await sb.from("waouh_articles")
                  .select("*").eq("ai_canonical_key", canonicalExternalArticle)
                  .limit(1).maybeSingle();

                if (!article) {
                  const rawCategory = String(signal.category || "autre").toLowerCase();
                  const allowedCategories = new Set([
                    "smartphone","ordinateur","vetement","vehicule",
                    "electromenager","meuble","autre",
                  ]);
                  const category = allowedCategories.has(rawCategory) ? rawCategory : "autre";
                  const rawCondition = String(signal.condition || "good").toLowerCase();
                  const condition = ["new","like_new","good","fair","poor"].includes(rawCondition)
                    ? rawCondition : "good";
                  const amount = Number(signal.price_min ?? signal.price_max ?? 0);
                  const { data: createdArticle } = await sb.from("waouh_articles").insert({
                    seller_id: externalActor.id,
                    title: signal.product_name || signal.raw_text || "Opportunité NEXUS",
                    description: signal.raw_text || "Opportunité externe médiée par WAOUH",
                    category,
                    brand: signal.brand || null,
                    model: signal.model || null,
                    condition,
                    price: Number.isFinite(amount) ? Math.max(0, amount) : 0,
                    currency: signal.currency || "XOF",
                    photos: Array.isArray(signal.photo_urls) ? signal.photo_urls : [],
                    city: signal.city || null,
                    status: "active",
                    origin: "nexus_external",
                    source_channel: signal.source_key || "nexus",
                    contact_whatsapp: normalizedReplyPhone,
                    ai_canonical_key: canonicalExternalArticle,
                    ai_attributes: {
                      external_signal_id: signal.id,
                      source_url: signal.source_url || null,
                      mediated_by_waouh: true,
                    },
                    ai_quality_score: Number(signal.trust_score || signal.confidence || 0),
                    last_verified_at: new Date().toISOString(),
                  }).select("*").single();
                  article = createdArticle;
                }

                if (article?.id) {
                  journeyArticleId = article.id;
                  const productThread = await resolveProductThread({
                    sb,
                    articleId: article.id,
                    actorUser: ownerActor,
                    role: "buyer",
                    counterpartUserId: externalActor.id,
                    buyerUserId: ownerActor.id,
                    sellerUserId: externalActor.id,
                    source: "nexus_external_reply",
                    create: true,
                  });
                  if (productThread?.id) {
                    journeyThreadId = productThread.id;
                    const { data: existingNeg } = await sb.from("waouh_negotiations")
                      .select("*").eq("thread_id", productThread.id)
                      .in("state", ["proposed","countered"])
                      .order("updated_at", { ascending: false }).limit(1).maybeSingle();
                    if (existingNeg?.id) {
                      journeyNegotiationId = existingNeg.id;
                    } else {
                      const amount = Number(signal.price_min ?? signal.price_max ?? article.price ?? 0);
                      const { data: createdNeg } = await sb.from("waouh_negotiations").insert({
                        thread_id: productThread.id,
                        article_id: article.id,
                        buyer_user_id: ownerActor.id,
                        seller_user_id: externalActor.id,
                        state: "proposed",
                        last_offer_price: Number.isFinite(amount) ? amount : 0,
                        last_actor: "seller",
                        meta: {
                          opened_via: "nexus_external_reply",
                          external_signal_id: signal.id,
                          fabric_id: nexusFabricId,
                        },
                      }).select("*").single();
                      journeyNegotiationId = createdNeg?.id ?? null;
                    }
                    if (journeyNegotiationId) {
                      await bindThreadState(sb, productThread.id, {
                        status: "negotiating",
                        negotiation_id: journeyNegotiationId,
                      });
                    }
                  }
                }
              }
            } else if (
              ["BUY","RFQ"].includes(String(signal.intent || "").toUpperCase()) &&
              journeyArticleId
            ) {
              // Mirror path for a seller mandate: the external buyer replied to
              // an Avatar outreach. Materialize a mediated buyer identity, then
              // reuse the canonical buyer-interest writer on the seller's
              // explicitly selected article.
              let externalBuyer: any = null;
              const { data: knownBuyer } = await sb.from("waouh_users")
                .select("*").eq("phone_number", normalizedReplyPhone)
                .order("updated_at", { ascending: false })
                .limit(1).maybeSingle();
              externalBuyer = knownBuyer;
              if (!externalBuyer) {
                const { data: createdBuyer } = await sb.from("waouh_users").insert({
                  phone_number: normalizedReplyPhone,
                  display_name: signal.actor_name || signal.actor_handle || "Acheteur NEXUS",
                  city: signal.city || null,
                  country: signal.country_code || "BJ",
                  channel: "whatsapp",
                  is_verified: false,
                }).select("*").single();
                externalBuyer = createdBuyer;
              }

              if (externalBuyer?.id) {
                const response = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/waouh-buyer-interest`, {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    article_id: journeyArticleId,
                    buyer_user_id: externalBuyer.id,
                    source: "avatar_external_buyer_reply",
                  }),
                });
                const dealRoom = await response.json().catch(() => ({}));
                if (response.ok && !dealRoom?.error && dealRoom?.thread_id) {
                  journeyArticleId = String(dealRoom.article_id || journeyArticleId);
                  journeyThreadId = String(dealRoom.thread_id);
                  journeyNegotiationId = typeof dealRoom.negotiation_id === "string"
                    ? dealRoom.negotiation_id
                    : null;
                } else {
                  console.warn("[nexus-opportunity-reply] external buyer Deal Room materialization failed", {
                    status: response.status,
                    error: dealRoom?.error || null,
                  });
                }
              }
            }

            const { data: advancedJourney } = await sb.rpc(
              "waouh_append_opportunity_journey_event",
              {
                p_journey_id: journey.id,
                p_stage: journeyThreadId ? "negotiating" : "contact_ready",
                p_contactability_level: "C5",
                p_progress: 68,
                p_last_action: "counterparty_reply_received",
                p_next_action: journeyThreadId
                  ? "Ouvrir le Deal Room et négocier"
                  : "Avatar analyse la réponse et prépare la négociation",
                p_last_message: "Réponse reçue. Votre Avatar vous conduit maintenant vers l’accord.",
                p_event: {
                  channel: "whatsapp",
                  reply_preview: String(text || "").slice(0, 180),
                  article_id: journeyArticleId,
                  thread_id: journeyThreadId,
                  negotiation_id: journeyNegotiationId,
                },
              },
            );
            await sb.from("waouh_opportunity_journeys").update({
              article_id: journeyArticleId,
              thread_id: journeyThreadId,
              negotiation_id: journeyNegotiationId,
              contact_channel: "whatsapp",
              readiness_level: "R5",
              readiness_score: 100,
              actionability_score: 100,
              next_best_action: "NEGOTIATE",
              updated_at: new Date().toISOString(),
            }).eq("id", journey.id);

            const { data: journeyOwner } = await sb.from("waouh_users")
              .select("id,web_session_id")
              .eq("auth_user_id", nexusOwnerAuthId)
              .order("updated_at", { ascending: false })
              .limit(1)
              .maybeSingle();
            if (journeyOwner?.id) {
              await sb.from("waouh_notifications").insert({
                user_id: journeyOwner.id,
                article_id: journeyArticleId,
                thread_id: journeyThreadId,
                notification_type: "nexus_opportunity_reply",
                photos: Array.isArray(signal.photo_urls) ? signal.photo_urls.slice(0, 3) : [],
                payload: {
                  text: "💬 Réponse reçue. Votre Avatar est prêt à poursuivre la négociation dans WAOUH.",
                  reply_preview: String(text || "").slice(0, 180),
                  journey_id: journey.id,
                  fabric_id: nexusFabricId,
                  negotiation_id: journeyNegotiationId,
                  thread_id: journeyThreadId,
                  workflow_state: "negotiating",
                  contactability_level: "C5",
                  actions: journeyThreadId
                    ? [{ id: "ouvrir-deal-room:" + journeyThreadId, label: "🤝 Continuer la négociation" }]
                    : [],
                },
                channel: "waouh_app",
                delivery_status: "delivered",
                delivered_at: new Date().toISOString(),
                web_session_id: journeyOwner.web_session_id ?? null,
                dedupe_key: "nexus-reply:" + journey.id + ":" + String(nexusOutbound?.id ?? "inbound"),
              });
            }

            if (journeyArticleId && journeyThreadId && journeyNegotiationId) {
              radarHydratedContext = {
                ...radarHydratedContext,
                current_article_id: journeyArticleId,
                last_matches: [{
                  id: journeyArticleId,
                  title: signal.product_name || "Opportunité NEXUS",
                  price: Number(signal.price_min ?? signal.price_max ?? 0),
                  seller_id: null,
                  photos: Array.isArray(signal.photo_urls) ? signal.photo_urls : [],
                  source: "nexus_external",
                }],
                nexus_opportunity_context: {
                  journey_id: journey.id,
                  fabric_id: nexusFabricId,
                  negotiation_id: journeyNegotiationId,
                  thread_id: journeyThreadId,
                },
              };
              if (conv) {
                (conv as any).context = radarHydratedContext;
                (conv as any).current_article_id = journeyArticleId;
                (conv as any).last_intent = "SELL";
              }
            }
            console.log("[nexus-opportunity-reply]", {
              journey_id: advancedJourney?.id ?? journey.id,
              fabric_id: nexusFabricId,
              article_id: journeyArticleId,
              thread_id: journeyThreadId,
              negotiation_id: journeyNegotiationId,
            });
            wakeExternalAvatar(journey);
            if (body.external_exchange_only) return new Response(JSON.stringify({ok:true,handled:"external_contact_established",reply:"Contact établi. Précisez vos conditions avec PROPOSER et la référence WA de cet échange ; aucun accord n’est encore confirmé."}),{headers:{"Content-Type":"application/json"}});
          }
        }
      } catch (e) {
        console.warn("[nexus-opportunity-reply] failed", e);
        if (body.external_exchange_only) return new Response(JSON.stringify({ok:false,error:"external_reply_failed"}),{status:502});
      }
    }
    if (body.external_exchange_only) return new Response(JSON.stringify({ok:true,handled:false}),{headers:{"Content-Type":"application/json"}});

    if (
      channel === "whatsapp" &&
      phone &&
      !phone.startsWith("web:") &&
      !radarHydratedContext?.current_article_id &&
      !(Array.isArray(radarHydratedContext?.last_matches) && radarHydratedContext.last_matches.length > 0)
    ) {
      try {
        const radarCtx = await findRadarOutreachContext(sb, phone);
        if (radarCtx) {
          console.log("[radar-buyer-hydrate]", {
            phone, article_id: radarCtx.article.id, signal_id: radarCtx.radarSignalId,
          });
          radarHydratedContext = {
            ...radarHydratedContext,
            last_matches: [{
              id: radarCtx.article.id,
              title: radarCtx.article.title,
              price: radarCtx.article.price,
              seller_id: radarCtx.article.seller_id,
              photos: radarCtx.article.photos,
              market_price_min: radarCtx.article.market_price_min,
              market_price_max: radarCtx.article.market_price_max,
              source: "chat",
            }],
            current_article_id: radarCtx.article.id,
            radar_buyer_context: {
              signal_id: radarCtx.radarSignalId,
              hydrated_at: new Date().toISOString(),
            },
          };
          radarBuyerContext = radarHydratedContext.radar_buyer_context;
          // Patch conv en mémoire pour que les détections aval (lastMatches,
          // current_article_id) voient l'hydratation sans round-trip DB.
          if (conv) {
            (conv as any).context = radarHydratedContext;
            (conv as any).current_article_id = radarCtx.article.id;
            (conv as any).last_intent = "BUY";
          }
        }
      } catch (e) {
        console.warn("[radar-buyer-hydrate] failed", e);
      }
    }

    // 🛰️ v11 — Hydratation Radar IA → Scénario B miroir (App buyer ↔ WA seller).
    // Si un vendeur Radar IA scrapé répond à `radar_seller_outreach` sans
    // contexte article, on reconstruit last_matches + current_article_id
    // depuis waouh_outbound_queue + waouh_radar_signals.promoted_article_id.
    // Sans ça, l'inbound "OUI" / "Je propose X" du vendeur tombe sur
    // "Aucune négociation en cours" (symétrique du bug v10 côté acheteur).
    let radarSellerContext: { signal_id: string | null; hydrated_at: string; negotiation_id: string | null } | null = null;
    if (
      channel === "whatsapp" &&
      phone &&
      !phone.startsWith("web:") &&
      !radarHydratedContext?.current_article_id &&
      !(Array.isArray(radarHydratedContext?.last_matches) && radarHydratedContext.last_matches.length > 0)
    ) {
      try {
        const sellerCtx = await findRadarSellerOutreachContext(sb, phone);
        if (sellerCtx) {
          console.log("[radar-seller-hydrate]", {
            phone,
            article_id: sellerCtx.article.id,
            signal_id: sellerCtx.radarSignalId,
            negotiation_id: sellerCtx.negotiationId,
          });
          radarHydratedContext = {
            ...radarHydratedContext,
            last_matches: [{
              id: sellerCtx.article.id,
              title: sellerCtx.article.title,
              price: sellerCtx.article.price,
              seller_id: sellerCtx.article.seller_id,
              photos: sellerCtx.article.photos,
              market_price_min: sellerCtx.article.market_price_min,
              market_price_max: sellerCtx.article.market_price_max,
              source: "chat",
            }],
            current_article_id: sellerCtx.article.id,
            radar_seller_context: {
              signal_id: sellerCtx.radarSignalId,
              hydrated_at: new Date().toISOString(),
              negotiation_id: sellerCtx.negotiationId,
            },
          };
          radarSellerContext = radarHydratedContext.radar_seller_context;
          if (conv) {
            (conv as any).context = radarHydratedContext;
            (conv as any).current_article_id = sellerCtx.article.id;
            // last_intent = "SELL" pour activer le fallback "OUI" / chiffre seul
            // côté vendeur (symétrique au "BUY" hydraté plus haut).
            (conv as any).last_intent = (conv as any).last_intent || "SELL";
          }
        }
      } catch (e) {
        console.warn("[radar-seller-hydrate] failed", e);
      }
    }

    // Détection OUI/NON simple (réponse à une négociation en cours)
    const yesKw = /^(oui|ok|d['']accord|j['']accepte|accepte|deal|ça\s+marche|ca\s+marche)\s*[.!]?$/i.test(lower.trim());
    const noKw  = /^(non|refuse|refus[ée]|pas\s+d['']accord|nope)\s*[.!]?$/i.test(lower.trim());

    let intent: any = {};
    // CONFIRM_RECEIVED et PAY sont désactivés : pas de paiement dans le nouveau parcours.
    // Après « Demande envoyée » : « 1 » = accepter le prix, « 2 » = proposer le sien (menu numéroté du message).
    const menuDigit = lower.trim().match(/^([12])$/);
    const afterRequestSent = !!menuDigit && conv?.last_intent === "CONFIRM" && !!conv?.current_article_id;
    if (isCloseDiscussionText(text) || isThanksText(text)) intent = { intent: "CLOSE" };
    else if (afterRequestSent && menuDigit![1] === "1") intent = { intent: "DECIDE_YES" };
    else if (afterRequestSent && menuDigit![1] === "2") intent = { intent: "NEGOTIATE" };
    else if (numMatch && interestedKw) intent = { intent: "CONFIRM", article_index: parseInt(numMatch[1], 10) };
    else if (INTEREST_RE.test(lower)) intent = { intent: "CONFIRM", article_index: 1 };
    else if (sellKw) intent = { intent: "SELL" };
    else if (buyKw) intent = { intent: "BUY" };
    else if (offerMatch) intent = { intent: "NEGOTIATE" };
    else if (yesKw)  intent = { intent: "DECIDE_YES" };
    else if (noKw)   intent = { intent: "DECIDE_NO" };
    else if (negotiateKw) intent = { intent: "NEGOTIATE" };
    else {
      // Fallback contextuel : un simple "1", "2"… juste après une liste de résultats = CONFIRM
      const digitsOnly = lower.trim().match(/^(\d{1,2})$/);
      const lastMatches = Array.isArray((conv?.context as any)?.last_matches) ? (conv?.context as any).last_matches : [];
      if (digitsOnly && conv?.last_intent === "BUY" && lastMatches.length > 0) {
        intent = { intent: "CONFIRM", article_index: parseInt(digitsOnly[1], 10) };
      } else {
        intent = await ai(
          "Tu es WAOUH, assistant commerce IA. Détecte l'intention parmi: SELL, BUY, NEGOTIATE, PAY, CONFIRM, RATE, HELP, UNKNOWN. Retourne JSON {intent}.",
          text
        );
      }
    }


    let reply = DEFAULT_NOT_UNDERSTOOD;
    let returnedArticleId: string | null = null;
    // v13 — contrepartie renvoyée au client pour isoler la fenêtre de chat
    // (1 fenêtre = 1 article × 1 interlocuteur).
    let returnedCounterpartId: string | null = null;
    let returnedTransactionId: string | null = null;
    let replyAttachments: Array<{ url: string; type: string; caption?: string }> = [];
    // 🖼️ v14 — Fiches produit structurées (1 fiche = 1 article + SES photos).
    // Consommées par les surfaces riches (web / mobile) ; WhatsApp continue
    // d'utiliser `reply` (texte) + `attachments` (images).
    let replyResults: Array<Record<string, any>> = [];
    let returnedActions: Array<{ id: string; label: string }> = [];
    // Parcours v3 — toute réponse liée à un produit porte son fil et sa
    // négociation : le client ouvre la Deal Room sans attendre de sondage.
    let returnedThreadId: string | null = null;
    let returnedNegotiationId: string | null = null;
    let returnedStage: string | null = null;
    const catalogV3 = await chatCatalogV3Enabled(sb);
    const fastPathOn = await chatInterestFastPathEnabled(sb);
    const noOpenDealReply = () => {
      if (catalogV3) return renderCatalog("no_open_deal").text;
      if (!fastPathOn) return "🤔 Aucune négociation en cours. Recherchez d'abord un produit puis dites *intéressé 1*.";
      return channel === "whatsapp"
        ? "🤔 Aucune discussion ouverte. Recherchez un produit puis répondez *intéressé 1* (le numéro de l'annonce)."
        : "🤔 Aucune discussion ouverte. Recherchez un produit puis touchez « Je suis intéressé » sur sa fiche.";
    };

    let nextContext: any = radarHydratedContext ?? (conv?.context ?? {});

    const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(Math.round(n)) + " FCFA";
    const waouhSep = "━━━━━━━━━━━━━━━━━━";
    const waouhHeader = (t: string) => `${waouhSep}\n*${t}*\n${waouhSep}`;
    const waouhFooter = (t = "WAOUH — Achetez · Vendez · Négociez en confiance") => `${waouhSep}\n_✨ ${t}_`;
    const fmtDistance = (km: number | null) => {
      if (km == null) return "";
      if (km < 1) return `📏 *à ${Math.round(km * 1000)} m de vous*`;
      return `📏 *à ${km.toString().replace(".", ",")} km de vous*`;
    };
    // Distance Haversine côté JS (fallback si pas de RPC PostGIS)
    const haversineKm = (la1?: number | null, lo1?: number | null, la2?: number | null, lo2?: number | null) => {
      if (la1 == null || lo1 == null || la2 == null || lo2 == null) return null;
      const toRad = (d: number) => (d * Math.PI) / 180;
      const dLat = toRad(la2 - la1);
      const dLng = toRad(lo2 - lo1);
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(la1)) * Math.cos(toRad(la2)) * Math.sin(dLng / 2) ** 2;
      return Math.round(2 * 6371 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
    };
    // Petite phrase analytique IA sur le prix (best-effort, fail-soft)
    const marketNote = async (title: string, price: number, min: number, max: number, city: string): Promise<string> => {
      try {
        const r = await ai(
          `Tu es analyste prix marché Bénin. Rends UNE SEULE phrase concise (max 22 mots) qui qualifie le prix proposé par rapport au marché local (cher/correct/bonne affaire) avec un chiffre approximatif. JSON: {"note": string}`,
          `Produit: ${title}\nPrix proposé: ${price} FCFA\nFourchette marché: ${min} – ${max} FCFA\nVille: ${city}`

        );
        return typeof r?.note === "string" ? r.note.trim() : "";
      } catch { return ""; }
    };

    // Helper : envoie une notification système ET un message direct dans le chat de l'autre partie.
    // Accepte soit to_user_id (chemin chat classique), soit to_phone (partner/radar sans compte existant).
    // Double check Bénin sur le numéro avant lookup. Si le target a phone + web_session, miroir whatsapp + web.
    async function pushToOther(opts: {
      to_user_id?: string | null;
      to_phone?: string | null;
      to_web_session_id?: string | null;
      mirror_web_sessions?: Array<{ user_id: string; web_session_id: string }>;
      source?: "chat" | "partner" | "radar";
      template: string;
      payload: any;
      image_url?: string | null;
      directText: string;
      directAtts?: Array<{ url: string; type: string; caption?: string }>;
      directMeta?: any;
      transaction_id?: string | null;
      dedupe_key?: string | null;
      event_type?: string | null;
    }) {
      // 1) Résoudre la cible
      let target: any = null;
      if (opts.to_user_id) {
        const { data } = await sb.from("waouh_users")
          .select("id, phone_number, web_session_id, channel")
          .eq("id", opts.to_user_id).maybeSingle();
        target = data;
      }
      if (!target && opts.to_phone) {
        const resolved = await resolveWaouhUserByPhone(sb, opts.to_phone);
        if (resolved) target = resolved;
      }
      // Fallback "vendeur invité" : pas de compte trouvé mais on a un numéro normalisable
      if (!target && opts.to_phone) {
        const canon = normalizeBeninPhone(opts.to_phone);
        if (canon) {
          target = { id: null, phone_number: canon, web_session_id: opts.to_web_session_id ?? null, channel: "whatsapp" };
        }
      }
      if (!target) return;
      // Ne pas se renvoyer le message à soi-même (par id user, par phone, OU par web_session_id)
      if (target.id && user?.id && target.id === user.id) return;
      const outboundPhone = opts.to_phone ? normalizeBeninPhone(opts.to_phone) : (target.phone_number ? normalizeBeninPhone(target.phone_number) : null);
      if (outboundPhone && phone) {
        const tgtCanon = normalizeBeninPhone(outboundPhone);
        const meCanon = normalizeBeninPhone(phone);
        if (tgtCanon && meCanon && tgtCanon === meCanon) return;
      }
      const targetWs = target.web_session_id || opts.to_web_session_id || null;
      if (targetWs && webSessionId && targetWs === webSessionId) return;


      const webSession = target.web_session_id || opts.to_web_session_id || null;
      const articleIdCol = (opts.directMeta as any)?.article_id ?? null;
      // v12 — always tag the mirrored message with the originator so the
      // seller's WaouhMatchChatWindow can split history per interested buyer.
      const counterpartForMeta = user?.id ?? (opts.directMeta as any)?.counterpart_user_id ?? null;
      let insertedMsgId: string | null = null;
      // Chat v2 (chat_writer_v2) : quand la négociation a un thread et que la
      // cible en est partie, contrepartie/rôle viennent du thread (ici
      // buyer_user_id valait l'expéditeur même quand c'était le vendeur).
      // Cible hors thread (vendeur invité, partenaire) => ancien chemin.
      if (target.id && await chatWriterV2Enabled(sb)) {
        const v2ThreadId = await resolveThreadIdForEvent({
          sb,
          threadId: (opts.directMeta as any)?.thread_id ?? (opts.payload as any)?.thread_id ?? null,
          negotiationId: (opts.directMeta as any)?.negotiation_id ?? (opts.payload as any)?.neg_id ?? null,
        });
        if (v2ThreadId) {
          const written = await recordChatMessage({
            sb,
            threadId: v2ThreadId,
            recipientUserId: target.id,
            text: opts.directText,
            attachments: opts.directAtts ?? [],
            intent: (opts.directMeta as any)?.intent ?? opts.template,
            template: opts.template,
            payloadExtra: {
              ...(opts.directMeta ?? {}),
              from_user_id: user?.id ?? null,
              transaction_id: opts.transaction_id ?? opts.directMeta?.transaction_id ?? null,
              source: opts.source ?? "chat",
            },
            enqueueWhatsapp: false,
          });
          if (written.ok) insertedMsgId = written.recipientMessageId;
        }
      }
      if (target.id && !insertedMsgId) {
        try {
          const { data: msg } = await sb.from("waouh_messages").insert({
            user_id: target.id,
            channel: webSession ? "web" : "system",
            direction: "out",
            text: opts.directText,
            web_session_id: webSession,
            article_id: articleIdCol,
            attachments: opts.directAtts ?? [],
            meta: { ...(opts.directMeta ?? {}), counterpart_user_id: counterpartForMeta, buyer_user_id: counterpartForMeta, transaction_id: opts.transaction_id ?? opts.directMeta?.transaction_id ?? null, source: opts.source ?? "chat" },
          }).select("id").maybeSingle();
          insertedMsgId = msg?.id ?? null;
        } catch (e) { console.warn("[pushToOther] msg", e); }
      }



      const quickActions: Array<{ id: string; label: string }> = Array.isArray(opts.payload?.actions)
        ? opts.payload.actions.slice(0, 3)
        : [];
      const basePayload = { ...(opts.payload || {}), text: opts.directText, actions: quickActions, message_id: insertedMsgId, transaction_id: opts.transaction_id ?? null, source: opts.source ?? "chat" };

      // 2) Enqueue WhatsApp si on a un numéro
      if (outboundPhone) {
        try {
          await sb.rpc("waouh_enqueue_outbound_v2", {
            p_to_phone: outboundPhone,
            p_to_user_id: target.id,
            p_template: opts.template,
            p_payload: basePayload,
            p_web_session_id: webSession,
            p_image_url: opts.image_url ?? null,
            p_channel: "whatsapp",
            p_message_id: insertedMsgId,
            p_transaction_id: opts.transaction_id ?? null,
            p_dedupe_key: opts.dedupe_key ? `wa:${opts.dedupe_key}` : null,
            p_event_type: opts.event_type ?? null,
          });
        } catch (e) { console.warn("[pushToOther] enqueue wa", e); }
      }
      // 3) Enqueue web en miroir si on a une session web (et qu'on n'a pas déjà envoyé que web)
      if (webSession && outboundPhone) {
        try {
          await sb.rpc("waouh_enqueue_outbound_v2", {
            p_to_phone: null,
            p_to_user_id: target.id,
            p_template: opts.template,
            p_payload: basePayload,
            p_web_session_id: webSession,
            p_image_url: opts.image_url ?? null,
            p_channel: "web",
            p_message_id: insertedMsgId,
            p_transaction_id: opts.transaction_id ?? null,
            p_dedupe_key: opts.dedupe_key ? `web:${opts.dedupe_key}` : null,
            p_event_type: opts.event_type ?? null,
          });
        } catch (e) { console.warn("[pushToOther] enqueue web mirror", e); }
      } else if (webSession && !target.phone_number) {
        // Cas pur web (pas de numéro) : 1 seul enqueue web pour cohérence avec le dispatcher
        try {
          await sb.rpc("waouh_enqueue_outbound_v2", {
            p_to_phone: null,
            p_to_user_id: target.id,
            p_template: opts.template,
            p_payload: basePayload,
            p_web_session_id: webSession,
            p_image_url: opts.image_url ?? null,
            p_channel: "web",
            p_message_id: insertedMsgId,
            p_transaction_id: opts.transaction_id ?? null,
            p_dedupe_key: opts.dedupe_key ? `web:${opts.dedupe_key}` : null,
            p_event_type: opts.event_type ?? null,
          });
        } catch (e) { console.warn("[pushToOther] enqueue web", e); }
      }
      // 4) Miroir vers les sessions web supplémentaires (ex: compte partner ayant enregistré l'entreprise)
      const extras = opts.mirror_web_sessions || [];
      const alreadySent = new Set<string>();
      if (webSession) alreadySent.add(webSession);
      for (const extra of extras) {
        if (!extra?.web_session_id || alreadySent.has(extra.web_session_id)) continue;
        alreadySent.add(extra.web_session_id);
        try {
          // Insère le message dans le chat web du partner pour l'affichage immédiat
          let mirrorMsgId: string | null = null;
          try {
            const { data: msg } = await sb.from("waouh_messages").insert({
              user_id: extra.user_id,
              channel: "web",
              direction: "out",
              text: opts.directText,
              web_session_id: extra.web_session_id,
              attachments: opts.directAtts ?? [],
              meta: { ...(opts.directMeta ?? {}), counterpart_user_id: counterpartForMeta, buyer_user_id: counterpartForMeta, transaction_id: opts.transaction_id ?? null, source: opts.source ?? "chat", mirror: "partner_web" },
            }).select("id").maybeSingle();
            mirrorMsgId = msg?.id ?? null;
          } catch (e) { console.warn("[pushToOther] mirror msg", e); }
          await sb.rpc("waouh_enqueue_outbound_v2", {
            p_to_phone: null,
            p_to_user_id: extra.user_id,
            p_template: opts.template,
            p_payload: { ...basePayload, message_id: mirrorMsgId },
            p_web_session_id: extra.web_session_id,
            p_image_url: opts.image_url ?? null,
            p_channel: "web",
            p_message_id: mirrorMsgId,
            p_transaction_id: opts.transaction_id ?? null,
            p_dedupe_key: opts.dedupe_key ? `web:${opts.dedupe_key}:${extra.web_session_id}` : null,
            p_event_type: opts.event_type ?? null,
          });
        } catch (e) { console.warn("[pushToOther] enqueue web extra", e); }
      }
    }


    if (intent.intent === "SELL") {
      const product = await ai(
        `Tu es WAOUH. Extrais d'un message vendeur la fiche produit en JSON: {title, category (smartphone/ordinateur/vetement/vehicule/electromenager/meuble/autre), brand, model, condition (new/like_new/good/fair/poor), price (number, FCFA), description, market_price_min, market_price_max, confidence (0-1)}.`,
        text
      );
      const productCategory = normalizeCategory(product.category);
      // 💰 Prix : un montant EXPLICITE (suivi de FCFA/CFA/XOF ou précédé de "à/prix")
      // prime sur l'extraction IA, qui confond parfois des chiffres collés au
      // nom du produit ("Zorblax7777") avec le prix réel.
      const explicitPriceMatch = String(text || "").match(
        /(?:^|[\s(])(?:à|a|au prix de|prix\s*:?)?\s*(\d{3,}(?:[ .,]\d{3})*)\s*(?:fcfa|cfa|xof|f\b)/i
      );
      let explicitPrice: number | null = null;
      if (explicitPriceMatch) {
        const n = parseInt(explicitPriceMatch[1].replace(/[ .,]/g, ""), 10);
        if (!Number.isNaN(n) && n >= 100) explicitPrice = n;
      }
      let inferredPrice: number | null = explicitPrice
        ?? (typeof product.price === "number" && product.price > 0 ? product.price : null);
      if (!inferredPrice) {
        const m = String(text || "").match(/(\d{2,}(?:[ .]\d{3})*)\s*(?:fcfa|cfa|xof|f\b)?/i);
        if (m) {
          const n = parseInt(m[1].replace(/[ .]/g, ""), 10);
          if (!Number.isNaN(n) && n >= 100) inferredPrice = n;
        }
      }
      // 🏷️ Titre : on nettoie les segments prix/ville pour éviter des titres
      // comme « un Téléphone X à 25000 FCFA à Cotonou ».
      const cleanTitle = (t: string) => String(t || "")
        .replace(/^\s*(je\s+vends?|vends?|à vendre)\s*:?\s*/i, "")
        .replace(/^\s*(un|une|des|le|la|les|mon|ma|mes)\s+/i, "")
        .replace(/\s*(?:à|a|au prix de|prix\s*:?)\s*\d[\d .,]*\s*(?:fcfa|cfa|xof|f\b)[^,\n]*/gi, "")
        .replace(/\s*(?:à|a)\s+(?:cotonou|porto-novo|parakou|abomey[- ]calavi|bohicon|natitingou|lokossa|ouidah|djougou)\b.*$/i, "")
        .replace(/\s{2,}/g, " ")
        .replace(/[,;:\-\s]+$/, "")
        .trim()
        .slice(0, 60);
      const fallbackTitle = cleanTitle(String(text || "").split(/[,\n]/)[0] || "") || "Annonce";
      // Publier dès qu'on a un prix ET un titre exploitable (IA ou fallback).
      // La confidence Gemini est peu fiable pour les produits locaux/de niche
      // (« Mixa », « Kpakpato », marques peu connues) et bloquait à tort.
      const resolvedTitle = cleanTitle(product.title || "") || fallbackTitle;
      const accepted = !!inferredPrice && !!resolvedTitle;
      if (!accepted) {

        reply = !inferredPrice
          ? "🤔 Il me manque le prix. Ex : *Je vends iPhone 12 à 120000 FCFA*."
          : "🤔 Je n'ai pas compris le produit. Précisez son nom. Ex : *Je vends iPhone 12 à 120000 FCFA*.";

      } else {
        const finalPrice = inferredPrice!;
        const photoUrls = attachments
          .filter((a: any) => /^image\//i.test(String(a?.type || "image/jpeg")))
          .map((a: any) => a?.url)
          .filter((u: any) => typeof u === "string" && /^https?:\/\//i.test(u));
        // Sans position GPS (refusée ou absente), on publie quand même avec la ville.
        const hasPoint = Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && !(Number(lat) === 0 && Number(lng) === 0);
        // La ville écrite dans l’annonce prime : elle dit où se trouve l’article.
        const sellCity = cityFromListing(text) || user!.city || (typeof city === "string" && city.trim() ? city.trim() : null);
        const { data: art, error: artError } = await sb.from("waouh_articles").insert({
          seller_id: user!.id,
          title: resolvedTitle,
          description: product.description,
          category: productCategory,
          brand: product.brand, model: product.model,
          condition: product.condition || "good",
          price: finalPrice, currency: "XOF",
          city: sellCity,
          ...(hasPoint ? { location: `SRID=4326;POINT(${Number(lng)} ${Number(lat)})` as any } : {}),
          photos: photoUrls,
          market_price_min: product.market_price_min,
          market_price_max: product.market_price_max,
          origin: channel === "whatsapp" ? "whatsapp" : "chat",
          source_channel: channel === "whatsapp" ? "whatsapp" : "waouh_app",
          contact_whatsapp: user?.phone_number ?? null,
        }).select().single();
        if (artError || !art?.id) console.error("[SELL] article insert failed", artError?.code, artError?.message);
        returnedArticleId = art?.id ?? null;
        replyAttachments = photoUrls.map((url: string) => ({ url, type: "image/jpeg" }));
        const photoLine = photoUrls.length > 0 ? `\n📸 ${photoUrls.length} photo${photoUrls.length > 1 ? "s" : ""} jointe${photoUrls.length > 1 ? "s" : ""}` : "";
        // Analyse marché RÉELLE (catalogue unifié + interne + radar + web) — fail-soft
        let marketBlock = "";
        try {
          const cmp = await Promise.race([
            compareMarketPrice(sb, {
              article_id: art?.id ?? null,
              query: `${resolvedTitle} ${product.brand || ""} ${product.model || ""}`.trim(),
              city: user!.city, category: productCategory,
              brand: product.brand ?? null, model: product.model ?? null,
              askedPrice: finalPrice,askedCurrency:'XOF',
            }),
            new Promise<null>((res) => setTimeout(() => res(null), 6000)),
          ]);
          if (cmp && (cmp as any).replyBlock) marketBlock = (cmp as any).replyBlock;
        } catch (e) { console.error("[SELL price-compare]", e); }
        if (!marketBlock) {
          marketBlock = "📊 Comparaison de prix indisponible pour cette annonce.";
        }
        reply = !art?.id
          ? "Votre annonce n’a pas pu être publiée. Réessayez dans un instant."
          : `${waouhHeader("✅ Annonce publiée")}\n\n📦 *${resolvedTitle}*\n💰 *Prix* : ${fmt(finalPrice)}\n🏙️ *Ville* : ${sellCity || "—"}${photoLine}\n\n${marketBlock}\n\n🔔 Les acheteurs intéressés dans votre zone seront notifiés automatiquement.\n\n${waouhFooter()}`;
        // Une seule bulle WhatsApp pour la confirmation de publication, sans boutons.
        returnedActions = [];

        // 🔔 Dispatch in-app + WhatsApp confirmation notification (same photos)
        if (art?.id) {
          const sbUrl = Deno.env.get("SUPABASE_URL")!;
          const sbKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
          fetch(`${sbUrl}/functions/v1/waouh-notify-dispatch`, {
            method: "POST",
            headers: { Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              kind: "sale_published",
              article_id: art.id,
              recipient: "seller",
              // The chat reply is already delivered via the original channel
              // (WAHA for WhatsApp, in-chat for the app), so skip duplicate WA send.
              skip_whatsapp: true,
            }),
          }).catch((e) => console.warn("[sell] notify-dispatch failed", e));

          // 🎯 Match buyer profiles and fan-out alerts via the unified dispatcher
          fetch(`${sbUrl}/functions/v1/waouh-notify-buyers`, {
            method: "POST",
            headers: { Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({ article_id: art.id }),
          }).catch((e) => console.warn("[sell] notify-buyers failed", e));
        }


        // 🛰️ Radar IA: contacter les acheteurs (signaux BUY) qui correspondent
        try {
          let bq = sb.from("waouh_radar_signals")
            .select("id,product,category,price,city,contact_phone,raw_text")
            .eq("intent", "BUY")
            .not("contact_phone", "is", null);
          if (productCategory) bq = bq.or(`category.ilike.%${productCategory}%,raw_text.ilike.%${productCategory}%`);
          const { data: buyerSignals } = await bq.order("captured_at", { ascending: false }).limit(10);
          for (const b of (buyerSignals || [])) {
            const e164 = normalizeBeninPhone(b.contact_phone || b.raw_text);
            if (!e164) continue;
            const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
            const { data: recent } = await sb.from("waouh_outbound_queue")
              .select("id").eq("to_phone", e164).eq("template", "radar_buyer_outreach")
              .gte("created_at", since).limit(1).maybeSingle();
            if (recent) continue;
            await sb.rpc("waouh_enqueue_outbound_v2", {
              p_to_phone: e164,
              p_to_user_id: null,
              p_template: "radar_buyer_outreach",
              p_payload: {
                text: `🎯 WAOUH a trouvé pour vous : *${resolvedTitle}* à ${fmt(finalPrice)} (${user!.city}). Répondez *OUI* pour être mis en relation avec le vendeur.`,
                article_id: art?.id,
                radar_signal_id: b.id,
              },
              p_image_url: photoUrls[0] || null,
              p_channel: "whatsapp",
            });
          }
        } catch (e) { console.warn("[radar buyer outreach]", e); }
      }
    } else if (intent.intent === "BUY") {
      const criteria = await ai(
        "Extrais les critères d'achat en JSON: {keywords (array de mots-clés produit, ex: ['lenovo','ordinateur']), category (smartphone/ordinateur/vetement/vehicule/electromenager/meuble/autre), price_max (number FCFA), condition_min, radius_km}.",
        text
      );
      // ⚠️ La catégorie n'est plus devinée depuis le texte brut (source de
      // faux filtres : "terrain" → meuble). Uniquement la valeur IA, et
      // seulement si elle est reconnue. Sinon null = pas de filtre.
      const criteriaCategory = normalizeCategorySafe(criteria.category);
      const rawKws: string[] = Array.isArray(criteria.keywords) ? criteria.keywords.filter((k: any) => typeof k === "string" && k.length > 1) : [];
      // Fallback: si l'IA n'a rien extrait, on tokenise le message brut pour
      // éviter de retourner toute la base. "je cherche Zara" -> ["zara"].
      const kws: string[] = rawKws.length > 0 ? rawKws : extractFallbackKeywords(text);
      console.log("[BUY]", { text, ai_keywords: rawKws, kws, category: criteriaCategory, price_max: criteria.price_max });

      // Garde anti-recherche-ouverte: aucun token significatif ET aucune catégorie
      // ET aucun prix -> court-circuit, on demande de préciser. Empêche le
      // dispatch de notifications "Nouvel acheteur" non sollicitées.
      if (kws.length === 0 && !criteriaCategory && !criteria.price_max) {
        reply = `🤔 Pour mieux vous aider, précisez votre recherche.\n\nEx :\n• « je cherche iPhone 12 à Cotonou »\n• « je cherche un sac Zara »\n• « je cherche un canapé moins de 50000 FCFA »`;
        nextContext = { ...nextContext, last_matches: [] };
        returnedActions = [];
        // skip toute la suite (queries + dispatch radar)
        // en sortant proprement de la branche BUY via un flag
        (intent as any).__short_circuit = true;
      }
      // Variantes tolérantes (accents, pluriels, multi-mots) — utilisées pour
      // l'ensemble des recherches ilike ci-dessous. Améliore le rappel.
      const kwVariants = expandKeywordVariants(kws).map(escapeIlikeToken).filter((k) => k.length >= 2);
      // A signed-in buyer may have multiple WAOUH profiles. Exclude their own listings
      // before ranking or storing numbered choices.
      const ownSellerIds = new Set<string>();
      if (user?.id) ownSellerIds.add(user.id);
      if (user?.auth_user_id) {
        const { data: ownProfiles, error: ownProfilesError } = await sb.from("waouh_users")
          .select("id")
          .eq("auth_user_id", user.auth_user_id);
        if (ownProfilesError) throw ownProfilesError;
        for (const profile of ownProfiles ?? []) ownSellerIds.add(profile.id);
      }
      // Recherche filtrée
      let q = sb.from("waouh_articles")
        .select("id,title,price,city,brand,condition,category,seller_id,photos,market_price_min,market_price_max")
        .eq("status", "active")
        // Une annonce expirée ne peut plus ouvrir d'échange : ne jamais la proposer.
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);
      if (ownSellerIds.size > 0) {
        q = q.or(`seller_id.is.null,seller_id.not.in.(${[...ownSellerIds].join(",")})`);
      }
      // La catégorie n'est un filtre dur que si c'est le SEUL signal dispo.
      if (criteriaCategory && kwVariants.length === 0) q = q.eq("category", criteriaCategory);
      if (criteria.price_max) q = q.lte("price", criteria.price_max);
      if (kwVariants.length > 0) {
        const orFilter = kwVariants.map((k) => `title.ilike.%${k}%,brand.ilike.%${k}%,model.ilike.%${k}%,description.ilike.%${k}%`).join(",");
        q = q.or(orFilter);
      }
      let { data: matches } = (intent as any).__short_circuit
        ? { data: [] as any[] }
        : await q.order("created_at", { ascending: false }).limit(30);

      // 🏪 Recherche dans le Catalogue Unifié (partenaires + chat + radar + externes)
      // NB: on retire le filtre `.eq('source','partner')` pour exposer TOUTES les
      // offres actives — beaucoup de produits partenaires étaient invisibles quand
      // leur source était classée autrement (ex: import Google Sheets, radar promu).
      let partnerMatches: any[] = [];
      if (!(intent as any).__short_circuit) try {
        let pq = sb.from("waouh_unified_catalog")
          .select("id,titre,description,categorie,prix_min,prix_max,ville,quartier,vendeur_nom,vendeur_phone,vendeur_whatsapp,photos,source,source_ref_id,partner_id,business_id")
          .eq("type", "offer")
          .eq("is_active", true);
        if (criteria.price_max) pq = pq.lte("prix_min", criteria.price_max);
        if (kwVariants.length > 0) {
          // ⚠️ vendeur_nom retiré du OR : chercher "zara" ne doit pas remonter
          // TOUT le catalogue d'un vendeur nommé Zara.
          const orFilter = kwVariants
            .map((k) => `titre.ilike.%${k}%,description.ilike.%${k}%,categorie.ilike.%${k}%,sous_categorie.ilike.%${k}%,tags.cs.{${k}}`)
            .join(",");
          pq = pq.or(orFilter);
        }
        const { data: pm } = await pq.order("priority_rank", { ascending: false }).limit(25);
        partnerMatches = pm || [];
      } catch (e) { console.warn("[unified catalog search]", e); }


      // 🛰️ Radar IA: chercher aussi des signaux SELL (annonces externes captées)
      let radarSellers: any[] = [];
      if (!(intent as any).__short_circuit) try {
        let rq = sb.from("waouh_radar_signals")
          .select("id,product,category,price,city,contact_phone,contact_handle,raw_url,raw_text")
          .eq("intent", "SELL");
        if (criteriaCategory && criteriaCategory !== "autre") rq = rq.or(`category.ilike.%${criteriaCategory}%,raw_text.ilike.%${criteriaCategory}%`);
        if (criteria.price_max) rq = rq.lte("price", criteria.price_max);
        if (kwVariants.length > 0) {
          const orFilter = kwVariants.map((k) => `raw_text.ilike.%${k}%`).join(",");
          rq = rq.or(orFilter);
        }
        const { data: rs } = await rq.order("captured_at", { ascending: false }).limit(8);
        radarSellers = rs || [];
      } catch (e) { console.warn("[radar SELL search]", e); }

      // 🛰️ SerpAPI / annonces externes (waouh_external_listings) — non promues encore.
      // Normalisées au même schéma que radarSellers pour la suite du pipeline.
      let externalListings: any[] = [];
      if (!(intent as any).__short_circuit) try {
        let eq = sb.from("waouh_external_listings")
          .select("id,title,description,category,price,city,seller_phone,seller_name,image_url,source_url,promoted_article_id")
          .eq("status", "active")
          .is("promoted_article_id", null);
        if (criteriaCategory && criteriaCategory !== "autre") {
          eq = eq.or(`category.ilike.%${criteriaCategory}%,title.ilike.%${criteriaCategory}%`);
        }
        if (criteria.price_max) eq = eq.lte("price", criteria.price_max);
        if (kwVariants.length > 0) {
          const orFilter = kwVariants.map((k) => `title.ilike.%${k}%,description.ilike.%${k}%`).join(",");
          eq = eq.or(orFilter);
        }
        const { data: el } = await eq.order("scraped_at", { ascending: false }).limit(8);
        // Normalise vers la forme « radar signal » attendue par le reste du flow
        externalListings = (el || []).map((e: any) => ({
          id: `ext:${e.id}`,
          external_listing_id: e.id,
          product: { title: e.title, name: e.title, price: e.price },
          category: e.category,
          price: e.price,
          city: e.city,
          contact_phone: e.seller_phone,
          contact_handle: e.seller_name,
          raw_url: e.source_url,
          raw_text: e.description || e.title,
          image_url: e.image_url,
          _from_external: true,
        }));
      } catch (e) { console.warn("[external listings search]", e); }

      // Fusionne — radarSellers garde priorité chronologique
      radarSellers = [...radarSellers, ...externalListings].slice(0, 8);

      // 🎯 Post-filter local strict + tri par pertinence.
      // Un mot-clé doit apparaître comme MOT ENTIER (pas sous-chaîne) dans un
      // champ produit. Le tri privilégie ensuite les titres qui contiennent le
      // plus de mots-clés de la requête.
      const strictKws = kws.filter((k) => typeof k === "string" && k.length >= 3);
      if (strictKws.length > 0) {
        // ⚠️ Les descriptions scrapées contiennent du texte de navigation
        // ("› Terrains à Vendre…") : si AU MOINS un résultat matche dans le
        // TITRE (score >= 3), on écarte les matchs description-seule.
        const rank = <T,>(rows: T[], get: (r: T) => { title: any; rest: any[] }) => {
          const scored = rows
            .map((r) => {
              const { title, rest } = get(r);
              return { r, s: scoreRelevance(title, rest, strictKws) };
            })
            .filter((x) => x.s > 0);
          const hasTitleHit = scored.some((x) => x.s >= 3);
          // L'objet cherché d'abord : « ordinateur portable » écarte téléphones et accessoires
          // dès qu'au moins une offre correspond vraiment.
          const exact = scored.filter((x) => titleMatchesRequest(get(x.r).title, strictKws));
          if (exact.length) return exact.sort((a, b) => b.s - a.s).map((x) => x.r);
          return scored
            .filter((x) => (hasTitleHit ? x.s >= 3 : true))
            .sort((a, b) => b.s - a.s)
            .map((x) => x.r);
        };

        matches = rank(matches || [], (m: any) => ({
          title: m.title,
          rest: [m.brand, m.model, m.description, m.category],
        }));
        partnerMatches = rank(partnerMatches, (p: any) => ({
          title: p.titre,
          rest: [p.description, p.categorie, p.sous_categorie, Array.isArray(p.tags) ? p.tags.join(" ") : ""],
        }));
        // ⚠️ `city` retiré du haystack radar : une ville ne doit jamais valider
        // un résultat produit.
        radarSellers = rank(radarSellers, (r: any) => ({
          title: r.product?.title || r.product?.name || "",
          rest: [r.raw_text, r.category],
        }));
      } else if (criteriaCategory) {
        // Pas de mot-clé exploitable : on ne garde que la catégorie reconnue.
        matches = (matches || []).filter((m: any) => m.category === criteriaCategory);
        partnerMatches = partnerMatches.filter((p: any) =>
          matchesAnyKeyword([p.categorie, p.sous_categorie], [criteriaCategory])
        );
        radarSellers = radarSellers.filter((r: any) =>
          matchesAnyKeyword([r.category, r.raw_text], [criteriaCategory])
        );
      }

      // 🧹 DÉDOUBLONNAGE catalogue unifié ↔ articles.
      // waouh_unified_catalog contient des MIROIRS des annonces chat/radar
      // (source='chat'|'radar' + source_ref_id = waouh_articles.id). Sans ce
      // filtre, une seule annonce s'affiche 2x (dont une à tort en
      // « ✅ Partenaire vérifié »). Source de vérité = waouh_articles.
      const articleIdSet = new Set((matches || []).map((m: any) => m.id));
      partnerMatches = partnerMatches.filter((p: any) => {
        if (p.source_ref_id && articleIdSet.has(p.source_ref_id)) return false; // doublon exact
        if (p.source && p.source !== "partner" && p.source_ref_id) return false; // miroir chat/radar
        return true;
      });
      // Dédoublonnage secondaire (titre+prix+ville) au cas où le miroir n'a pas de source_ref_id
      {
        const seen = new Set(
          (matches || []).map((m: any) => `${String(m.title || "").toLowerCase().trim()}|${Number(m.price || 0)}|${String(m.city || "").toLowerCase()}`)
        );
        partnerMatches = partnerMatches.filter((p: any) => {
          const key = `${String(p.titre || "").toLowerCase().trim()}|${Number(p.prix_min || p.prix_max || 0)}|${String(p.ville || "").toLowerCase()}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      }
      // Radar : écarte les signaux déjà promus/affichés (même titre+prix)
      {
        const shown = new Set([
          ...(matches || []).map((m: any) => `${String(m.title || "").toLowerCase().trim()}|${Number(m.price || 0)}`),
          ...partnerMatches.map((p: any) => `${String(p.titre || "").toLowerCase().trim()}|${Number(p.prix_min || p.prix_max || 0)}`),
        ]);
        radarSellers = radarSellers.filter((r: any) => {
          const t = String(r.product?.title || r.product?.name || "").toLowerCase().trim();
          if (!t) return true;
          const key = `${t}|${Number(r.price || 0)}`;
          if (shown.has(key)) return false;
          shown.add(key);
          return true;
        });
      }







      await sb.from("waouh_buyer_profiles").insert({
        user_id: user!.id, query_text: text,
        category: criteriaCategory, keywords: kws,
        price_max: criteria.price_max, radius_km: criteria.radius_km ?? 30,
        location: `SRID=4326;POINT(${lng} ${lat})` as any,
        origin: channel === "whatsapp" ? "whatsapp" : "chat",
      });

      // Filter before rendering and persisting last_matches so numeric selections
      // always address the same visible offer. A budget is not a model number.
      const searchPlan=freeDiscoveryPlan(text,{});
      const searchScope={mode:"find_sellers" as const,city:searchPlan.city??city,budgetMax:searchPlan.budget_max};
      matches=(matches??[]).filter((m:any)=>freeDiscoveryResultFits(text,m,searchScope));
      partnerMatches=partnerMatches.filter((p:any)=>freeDiscoveryResultFits(text,
        {...p,title:p.titre,price_min:p.prix_min,price_max:p.prix_max,city:p.ville},searchScope));
      radarSellers=radarSellers.filter((r:any)=>freeDiscoveryResultFits(text,
        {...r,title:r.product?.title??r.product?.name,description:r.raw_text},searchScope));

      const totalCount = (matches?.length || 0) + radarSellers.length + partnerMatches.length;
      if ((intent as any).__short_circuit) {
        // reply déjà défini ci-dessus (message de précision). Skip totalement le rendu.
      } else if (totalCount === 0) {
        reply = `🔍 Aucune annonce ne correspond pour l'instant. Profil sauvegardé : vous serez notifié dès qu'un vendeur publie un produit correspondant !`;
        nextContext = { ...nextContext, last_matches: [] };
      } else {
        // Limiter explicitement à top 5 cumulés (priorité: partenaires d'abord)
        const partnerTop = partnerMatches.slice(0, 5);
        const remainingAfterPartners = Math.max(0, 5 - partnerTop.length);
        const matchesTop = (matches || []).slice(0, remainingAfterPartners);
        const radarTop = radarSellers.slice(0, Math.max(0, 5 - partnerTop.length - matchesTop.length));
        // 🏪 Liste partenaires — SANS nom ni contact (échangés seulement après accord)
        const partnerList = partnerTop.map((p: any, i: number) => {
          const idx = i + 1;
          const photos: string[] = Array.isArray(p.photos) ? p.photos.filter((u: any) => typeof u === "string") : [];
          const photoLine = photos.length > 0 ? `\n📸 ${photos.length} photo${photos.length > 1 ? "s" : ""}` : "";
          const priceTxt = p.prix_min && p.prix_max && p.prix_min !== p.prix_max
            ? `${fmt(Number(p.prix_min))} – ${fmt(Number(p.prix_max))}`
            : priceLabel(p.prix_min || p.prix_max, fmt);
          const loc = [p.ville, p.quartier].filter(Boolean).join(" · ") || "?";
          return `*${idx}. ${p.titre}*\n💰 *${priceTxt}*\n🏙️ ${loc}${photoLine}\n✅ Partenaire vérifié`;
        }).join(`\n\n${waouhSep}\n\n`);
        // Extras calculés dans la boucle officielle et réutilisés par les fiches
        const conditionLabels: Record<string, string> = {
          new: "Neuf",
          like_new: "Comme neuf",
          good: "Bon état",
          fair: "État correct",
          used: "D’occasion",
          refurbished: "Reconditionné",
        };
        const officialExtras: Record<number, { market_line: string; dist_km: number | null }> = {};
        // Liste officielle (chat) — avec analyse marché IA + distance live
        const officialList = (await Promise.all(matchesTop.map(async (m: any, i: number) => {

          const idx = partnerTop.length + i + 1;
          const photos: string[] = Array.isArray(m.photos) ? m.photos.filter((u: any) => typeof u === "string") : [];
          const photoLine = photos.length > 0 ? `\n📸 ${photos.length} photo${photos.length > 1 ? "s" : ""}` : "";
          // Analyse marché RÉELLE (fast mode, sans web pour latence) — fail-soft
          let marketLine = "";
          try {
            const cmp = await Promise.race([
              compareMarketPrice(sb, {
                article_id: m.id,
                query: `${m.title || ""} ${m.brand || ""} ${m.model || ""}`.trim(),
                city: m.city, category: m.category,
                askedPrice: Number(m.price || 0),askedCurrency:m.currency??'XOF',
                fastMode: true,
              }),
              new Promise<null>((res) => setTimeout(() => res(null), 2500)),
            ]);
            if (cmp) marketLine = "\n" + shortMarketLine(cmp as any, Number(m.price || 0));
          } catch {}
          if (!marketLine) {
            marketLine = "\n📊 Comparaison de prix indisponible";
          }
          // Distance live vendeur ↔ acheteur via RPC PostGIS
          let distLine = "";
          let distKmOfficial: number | null = null;
          if (m.seller_id) {
            try {
              const { data: d } = await sb.rpc("waouh_point_distance_km", { p_user: m.seller_id, p_lat: lat, p_lng: lng });
              if (typeof d === "number") {
                distKmOfficial = Math.round(d * 10) / 10;
                distLine = `\n${fmtDistance(distKmOfficial)}`;
              }
            } catch {}
          }
          officialExtras[idx] = { market_line: marketLine.replace(/^\n/, "").trim(), dist_km: distKmOfficial };
          return `*${idx}. ${m.title}*\n💰 *${priceLabel(m.price, fmt)}*\n🏙️ ${m.city ?? "?"} · ${conditionLabels[m.condition] ?? "État à vérifier"}${distLine}${photoLine}${marketLine}`;
        }))).join(`\n\n${waouhSep}\n\n`);

        const radarList = radarTop.map((r: any, i: number) => {
          const idx = partnerTop.length + matchesTop.length + i + 1;
          const title = r.product?.title || r.product?.name || (r.raw_text || "").slice(0, 60) || "Annonce externe";
          const price = r.price ? fmt(Number(r.price)) : "Prix à négocier";
          const city = r.city || "?";
          const photos = extractProductPhotos(r);
          const photoLine = photos.length > 0 ? `\n📸 ${photos.length} photo${photos.length > 1 ? "s" : ""}` : "";
          return `*${idx}. ${title}*\n💰 *${price}*\n🏙️ ${city}${photoLine}\n📡 Source : Radar IA`;
        }).join(`\n\n${waouhSep}\n\n`);
        // Envoyer TOUTES les photos publiques (jusqu'à 4 par produit, plafond 12) avec caption.
        // Toute URL http(s) est acceptée (Supabase Storage public, CDN partenaire, source externe rehébergée).
        // Le rehosting des photos WAHA est censé être fait en amont (rehostPhotos).
        const isPublicImageUrl = (u: any): u is string =>
          typeof u === "string"
          && /^https?:\/\//i.test(u)
          && !/^data:/i.test(u)
          && !/^blob:/i.test(u);
        // 🖼️ Captions préfixées par le numéro affiché dans la liste texte
        // (« *1.* iPhone 12 — 250 000 FCFA · Cotonou ») pour que l'acheteur
        // puisse relier immédiatement une photo à son article, même si plusieurs
        // partenaires vendent des produits similaires. On limite à 2 photos /
        // produit pour rester lisible sur WhatsApp.
        const fmtPrice = (v: any) => (v ? fmt(Number(v)) : "");
        const captionFor = (idx: number, title: string, price: any, city: any, k: number, total: number) => {
          const bits = [
            `*${idx}.* ${title || "Produit"}`,
            price ? fmtPrice(price) : "",
            city ? String(city) : "",
          ].filter(Boolean).join(" · ");
          return total > 1 ? `${bits}  (photo ${k + 1}/${total})` : bits;
        };
        const collectAtts = (items: any[], startIndex: number, titleField: string, priceField: string, cityField: string) =>
          items.flatMap((p: any, i: number) => {
            const photos: string[] = Array.isArray(p.photos) ? p.photos.filter(isPublicImageUrl) : [];
            const take = photos.slice(0, 2);
            return take.map((url: string, k: number) => ({
              url,
              type: "image/jpeg",
              caption: captionFor(startIndex + i, p[titleField], p[priceField], p[cityField], k, take.length),
            }));
          });
        replyAttachments = [
          ...collectAtts(partnerTop, 1, "titre", "prix_min", "ville"),
          ...collectAtts(matchesTop, partnerTop.length + 1, "title", "price", "city"),
          ...radarTop.flatMap((r: any, i: number) => {
            const photos = extractProductPhotos(r).slice(0, 2);
            const title = r.product?.title || r.product?.name || "Annonce Radar IA";
            const idx = partnerTop.length + matchesTop.length + i + 1;
            return photos.map((url: string, k: number) => ({
              url,
              type: "image/jpeg",
              caption: captionFor(idx, title, r.price, r.city, k, photos.length),
            }));
          }),
        ].slice(0, 12);
        // 🖼️ Fiches produit structurées — 1 fiche = 1 article + SES photos.
        // ⚠️ INVARIANT: même ordre que la liste texte et que last_matches
        // (partnerTop → matchesTop → radarTop) pour que « intéressé N » vise
        // exactement la fiche n°N.
        replyResults = [
          ...partnerTop.map((p: any, i: number) => ({
            index: i + 1,
            id: p.id,
            title: p.titre,
            price: Number(p.prix_min || p.prix_max || 0) || null,
            price_min: p.prix_min ? Number(p.prix_min) : null,
            price_max: p.prix_max ? Number(p.prix_max) : null,
            city: p.ville ?? null,
            quartier: p.quartier ?? null,
            distance_km: null,
            source: "partner",
            badge: "✅ Partenaire vérifié",
            market_line: null,
            photos: (Array.isArray(p.photos) ? p.photos.filter(isPublicImageUrl) : []).slice(0, 6),
            action: `intéressé ${i + 1}`,
          })),
          ...matchesTop.map((m: any, i: number) => {
            const idx = partnerTop.length + i + 1;
            return {
              index: idx,
              id: m.id,
              title: m.title,
              price: Number(m.price || 0) || null,
              price_min: null,
              price_max: null,
              city: m.city ?? null,
              quartier: null,
              condition: m.condition ?? null,
              distance_km: officialExtras[idx]?.dist_km ?? null,
              source: "waouh",
              badge: "🛒 Annonce WAOUH",
              market_line: officialExtras[idx]?.market_line || null,
              photos: (Array.isArray(m.photos) ? m.photos.filter(isPublicImageUrl) : []).slice(0, 6),
              action: `intéressé ${idx}`,
              // v3 : boutons de fiche (ouvrent la Deal Room en un aller-retour).
              ...(catalogV3 && m.id ? { actions: articleEntryActionsV3(m.id, Number(m.price || 0) || null), seller_id: m.seller_id ?? null } : {}),
            };
          }),
          ...radarTop.map((r: any, i: number) => {
            const idx = partnerTop.length + matchesTop.length + i + 1;
            return {
              index: idx,
              id: r.id,
              title: r.product?.title || r.product?.name || (r.raw_text || "").slice(0, 60) || "Annonce externe",
              price: r.price ? Number(r.price) : null,
              price_min: null,
              price_max: null,
              city: r.city ?? null,
              quartier: null,
              distance_km: null,
              source: "radar",
              badge: "📡 Radar IA",
              market_line: null,
              photos: extractProductPhotos(r).filter(isPublicImageUrl).slice(0, 6),
              action: `intéressé ${idx}`,
            };
          }),
        ];

        const radarHint = radarTop.length > 0
          ? `\n\n🛰️ *${radarTop.length} annonce${radarTop.length > 1 ? "s" : ""}* détectée${radarTop.length > 1 ? "s" : ""} via Radar IA. Ouvrez un échange ou confiez la prise de contact à Bot.`
          : "";
        const totalShown = partnerTop.length + matchesTop.length + radarTop.length;
        const interestList = Array.from({ length: totalShown }, (_, i) => `*intéressé ${i + 1}*`).join(", ");
        reply = `${waouhHeader(`🎯 Top ${totalShown} annonce${totalShown > 1 ? "s" : ""} trouvée${totalShown > 1 ? "s" : ""}`)}\n\n${[partnerList, officialList, radarList].filter(Boolean).join(`\n\n${waouhSep}\n\n`)}\n\n${waouhSep}\n\n💡 Pour discuter avec un vendeur, répondez : ${interestList}.${radarHint}\n\n${waouhFooter()}`;
        // Pas de boutons : tout passe par texte (intéressé 1, intéressé 2, …)
        returnedActions = [];
        // ⚠️ INVARIANT: last_matches DOIT refléter exactement l'ordre affiché
        // (partnerTop → matchesTop → radarTop), sinon « intéressé N » ouvre la
        // négociation sur un autre produit que celui listé au numéro N.
        const combinedMatches = [
          ...partnerTop.map((p: any) => ({ id: p.id, title: `🏪 ${p.titre}`, price: Number(p.prix_min || p.prix_max || 0), seller_id: null, partner_id: p.partner_id, business_id: p.business_id, vendeur_phone: p.vendeur_phone, vendeur_whatsapp: p.vendeur_whatsapp, photos: p.photos, source: "partner" })),
          ...matchesTop.map((m: any) => ({ id: m.id, title: m.title, price: m.price, seller_id: m.seller_id, photos: m.photos, market_price_min: m.market_price_min, market_price_max: m.market_price_max })),
        ];
        nextContext = { ...nextContext, last_matches: combinedMatches };

        // 🛰️ v11 — Promotion Radar IA synchrone + inclusion dans last_matches.
        // Sans ça, l'acheteur App ne peut pas répondre "intéressé N" sur un
        // hit Radar (CONFIRM index hors-liste → "Aucune négociation").
        // On promeut EXACTEMENT radarTop, dans l'ordre affiché.
        const radarPromotedArticles: any[] = [];
        for (const r of radarTop) {
          let entry: any = {
            // Placeholder positionnel : même si la promotion échoue, l'index
            // reste aligné sur le numéro affiché dans la liste.
            id: null,
            title: r.product?.title || r.product?.name || "Annonce Radar IA",
            price: r.price ?? null,
            seller_id: null,
            photos: extractProductPhotos(r),
            source: "radar",
            radar_signal_id: r.id,
            unavailable: true,
          };
          try {
            const art = r._from_external
              ? await promoteExternalListing(sb, r, criteriaCategory ?? undefined)
              : await promoteRadarSeller(sb, r, criteriaCategory ?? undefined);
            if (art?.id) {
              entry = {
                id: art.id,
                title: art.title,
                price: art.price,
                seller_id: art.seller_id,
                photos: art.photos,
                market_price_min: art.market_price_min,
                market_price_max: art.market_price_max,
                source: "radar",
                radar_signal_id: r.id,
              };
            }
          } catch (e) { console.warn("[radar promote sync]", e); }
          radarPromotedArticles.push(entry);
        }
        if (radarPromotedArticles.length > 0) {
          nextContext = { ...nextContext, last_matches: [...combinedMatches, ...radarPromotedArticles] };
        }

        // Discovery never sends a vendor message. Contact is executed by the
        // explicit mandate / Deal Room flow, with its limits and consent policy.

      }
    } else if (intent.intent === "CONFIRM" && intent.article_index) {
      const idx = intent.article_index - 1;
      const last = Array.isArray(nextContext?.last_matches) ? nextContext.last_matches : [];
      let pick: any = last[idx];
      // Fallback : si la liste est perdue, retomber sur l'article courant
      if (!pick) {
        const fallbackArticleId = nextContext?.current_article_id || conv?.current_article_id || null;
        if (fallbackArticleId) {
          const { data: art } = await sb.from("waouh_articles")
            .select("id,title,price,seller_id,photos,market_price_min,market_price_max")
            .eq("id", fallbackArticleId).maybeSingle();
          if (art) pick = art;
        }
      }
      if (!pick) {
        reply = "🤔 Je n'ai plus la liste. Refaites votre recherche : « Je cherche … »";
      } else if (!pick.id) {
        // Placeholder positionnel (promotion Radar échouée) : l'index reste
        // correct mais l'annonce n'est pas encore disponible.
        reply = `⏳ L'annonce n°${intent.article_index} (${pick.title}) est en cours de vérification. Choisissez un autre numéro ou réessayez dans un instant.`;
      } else {
        let alreadyOnArticle = (nextContext?.current_article_id || conv?.current_article_id) === pick.id;
        const askPrice = Number(pick.price || 0);
        // Lot 1 : « déjà ouverte » seulement si la négociation existe vraiment.
        // Avant, le seul contexte de conversation suffisait : réponse figée,
        // sans fil ni bouton (capture 2), même quand rien n'avait été créé.
        // deno-lint-ignore no-explicit-any
        let existingOpenNeg: any = null;
        if (alreadyOnArticle && fastPathOn) {
          const confirmSiblings = await resolveSiblingUserIds(sb, user);
          existingOpenNeg = await findOpenNegotiationForArticle(sb, pick.id, confirmSiblings);
          if (!existingOpenNeg?.thread_id) alreadyOnArticle = false;
        }
        if (alreadyOnArticle) {
          returnedArticleId = pick.id;
          returnedCounterpartId = pick.seller_id ?? existingOpenNeg?.seller_user_id ?? null;
          returnedThreadId = existingOpenNeg?.thread_id ?? null;
          returnedNegotiationId = existingOpenNeg?.id ?? null;
          returnedStage = existingOpenNeg ? "negotiation" : null;
          const currentOffer = Number(existingOpenNeg?.last_offer_price || askPrice || 0);
          const buyerWaits = String(existingOpenNeg?.last_actor || "") === "buyer";
          returnedActions = existingOpenNeg && !buyerWaits
            ? (catalogV3
              ? negotiationActionsV3(existingOpenNeg.id, { amount: currentOffer })
              : registryNegotiationActions(existingOpenNeg.id))
            : [];
          reply = catalogV3
            ? renderCatalog(buyerWaits ? "awaiting_counterparty" : "deal_already_open", { title: pick.title, amount: currentOffer, role: "buyer" }).text
            : `${waouhHeader("✅ Mise en relation déjà ouverte")}\n\n📦 *${pick.title}*\n💰 *Prix* : ${fmt(askPrice)}\n\nRépondez *OUI* pour accepter, *NON* pour refuser, ou écrivez (Ex : *Je propose ${fmt(askPrice)}*) pour négocier.\n\n${waouhFooter()}`;
        } else {
        const pickSource: "chat" | "partner" | "radar" =
          pick.source === "partner" ? "partner" :
          pick.source === "radar" || pick.radar ? "radar" : "chat";
        const vendorContacts = await resolveVendorContacts(sb, pick);
        if (!pick.seller_id) {
          if (vendorContacts.phone) {
            const stub = await ensureWaouhVendorStub(sb, vendorContacts.phone, {
              display_name: pick.vendeur_nom || pick.title || "Vendeur partenaire",
              city: pick.city || pick.ville || null,
              stub_origin: pickSource,
            });
            if (stub?.id) pick.seller_id = stub.id;
          }
        }
        // 🔒 Bug 2 fix — Promotion catalog→article AVANT la création de la
        // négociation. Sans ça, pick.id est un UUID de waouh_unified_catalog
        // qui ne respecte pas la FK waouh_negotiations.article_id →
        // waouh_articles.id et fait répondre "Aucune négociation en cours"
        // à l'offre suivante (scénarios B2/C2).
        let promotionFailed = false;
        if (pickSource === "partner") {
          try {
            const promo = await promoteCatalogToArticle(sb, pick.id, {
              seller_id: pick.seller_id ?? null,
              category: pick.categorie || pick.category || null,
            });
            if (promo.article_id) {
              pick = { ...pick, id: promo.article_id };
            } else {
              console.error("[interest] catalog promotion failed", promo.reason);
              promotionFailed = true;
            }
          } catch (e) {
            console.error("[interest] catalog promotion error", e);
            promotionFailed = true;
          }
        }
        if (promotionFailed) {
          reply = "🤔 Cet article ne peut pas être négocié pour l'instant. Réessayez dans un instant.";
          returnedActions = [];
        } else {
        const { data: seller } = pick.seller_id
          ? await sb.from("waouh_users").select("id,phone_number,display_name,web_session_id,city,auth_user_id").eq("id", pick.seller_id).maybeSingle()
          : { data: null };
        // 🔒 v8 — Empêche le vendeur d'ouvrir une négociation sur son propre article
        // (cas seller WhatsApp = LID différent du compte App seller). Sans ça,
        // une néga miroir est créée avec buyer=vendeur, ce qui détourne les
        // contre-offres et le "achat conclu" vers lui au lieu du vrai acheteur.
        const buyerSiblingIds = await resolveSiblingUserIds(sb, user as any);
        if (pick.seller_id && buyerSiblingIds.includes(pick.seller_id)) {
          reply = "🤔 Vous êtes le vendeur de cet article. Vous ne pouvez pas vous y intéresser vous-même. Attendez qu'un acheteur se manifeste.";
          returnedActions = [];
        } else {
        const { data: artPhoto } = pick.seller_id
          ? await sb.from("waouh_articles").select("photos").eq("id", pick.id).maybeSingle()
          : { data: null };
        const fallbackPhoto = Array.isArray(pick.photos) && pick.photos.length > 0 ? pick.photos[0] : null;
        const firstPhoto = Array.isArray(artPhoto?.photos) && artPhoto!.photos.length > 0 ? artPhoto!.photos[0] : fallbackPhoto;
        // Distance live acheteur ↔ vendeur (RPC PostGIS)
        let distKm: number | null = null;
        if (pick.seller_id) {
          try {
            const { data: d } = await sb.rpc("waouh_point_distance_km", { p_user: pick.seller_id, p_lat: lat, p_lng: lng });
            if (typeof d === "number") distKm = Math.round(d * 10) / 10;
          } catch {}
        }
        // 🛰️ v11 — Si le pick a été promu depuis Radar IA (côté vendeur WA),
        // on retrouve le signal source pour le marquer comme converti
        // (symétrique au v10 acheteur). Le radar_signal_id provient soit du
        // pick (synchrone promu plus haut) soit de la ligne waouh_articles
        // (origin = 'radar', origin_signal_id).
        let pickRadarSignalId: string | null = pick.radar_signal_id ?? null;
        if (!pickRadarSignalId && pickSource === "radar") {
          try {
            const { data: a } = await sb.from("waouh_articles")
              .select("origin, origin_signal_id")
              .eq("id", pick.id).maybeSingle();
            if (a?.origin === "radar" && a?.origin_signal_id) {
              pickRadarSignalId = a.origin_signal_id;
            }
          } catch {}
        }
        // Canonical Deal Room first: every WhatsApp-origin negotiation is bound
        // to the same product_meet identity used by Web and Flutter.
        const productThread = await resolveProductThread({
          sb,
          articleId: pick.id,
          actorUser: user!,
          role: "buyer",
          counterpartUserId: pick.seller_id,
          sellerUserId: pick.seller_id,
          source: pickSource,
          create: true,
        });
        if (!productThread?.id) throw new Error("product_thread_required");

        const { data: existingNeg } = await sb.from("waouh_negotiations")
          .select("id,thread_id,state")
          .eq("article_id", pick.id)
          .eq("buyer_user_id", user!.id)
          .eq("seller_user_id", pick.seller_id)
          .in("state", ["proposed", "countered"])
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        let neg: any = existingNeg;
        if (existingNeg?.id) {
          if (!existingNeg.thread_id) {
            await sb.from("waouh_negotiations")
              .update({ thread_id: productThread.id })
              .eq("id", existingNeg.id);
          }
        } else {
          const { data: createdNeg, error: negErr } = await sb.from("waouh_negotiations").insert({
            article_id: pick.id,
            buyer_user_id: user!.id,
            seller_user_id: pick.seller_id,
            thread_id: productThread.id,
            state: "proposed",
            last_offer_price: askPrice,
            last_actor: "system",
            meta: {
              source: pickSource,
              stage: "awaiting_buyer_decision",
              rounds: 0,
              canonical_thread: true,
              radar_signal_id: radarBuyerContext?.signal_id ?? pickRadarSignalId ?? null,
            },
          }).select().single();
          if (negErr) throw negErr;
          neg = createdNeg;
        }
        if (neg?.id) {
          await bindThreadState(sb, productThread.id, {
            status: "negotiating",
            negotiation_id: neg.id,
          });
          try {
            await sb.rpc("waouh_record_commerce_event", {
            p_event_type: "whatsapp_negotiation_opened",
            p_entity_type: "negotiation",
            p_entity_id: neg.id,
            p_thread_id: productThread.id,
            p_article_id: pick.id,
            p_negotiation_id: neg.id,
            p_actor_user_id: user!.id,
            p_actor_role: "buyer",
            p_previous_state: null,
            p_next_state: "proposed",
            p_payload: { source: pickSource },
          })
          } catch (_) { /* ledger is best-effort for legacy recovery */ }
        }
        // 🛰️ v10 — Si la négo provient d'un outreach Radar IA, marquer le
        // signal comme converti pour éviter de re-contacter l'acheteur sur
        // la même annonce et alimenter les métriques admin.
        if (radarBuyerContext?.signal_id && neg?.id) {
          try {
            await sb.from("waouh_radar_signals")
              .update({ status: "converted", converted_negotiation_id: neg.id, updated_at: new Date().toISOString() })
              .eq("id", radarBuyerContext.signal_id);
          } catch (e) { console.warn("[radar-buyer-hydrate] mark converted failed", e); }
        }
        // 🛰️ v11 — Miroir : marquer le signal SELL converti quand l'acheteur
        // App ouvre une négo sur une annonce promue depuis Radar IA.
        if (pickRadarSignalId && neg?.id && pickRadarSignalId !== radarBuyerContext?.signal_id) {
          try {
            await sb.from("waouh_radar_signals")
              .update({ status: "converted", converted_negotiation_id: neg.id, updated_at: new Date().toISOString() })
              .eq("id", pickRadarSignalId);
            console.log("[radar-seller-hydrate] mark converted", { signal_id: pickRadarSignalId, neg_id: neg.id });
          } catch (e) { console.warn("[radar-seller-hydrate] mark converted failed", e); }
        }
        returnedArticleId = pick.id;
        returnedCounterpartId = seller?.id ?? pick.seller_id ?? null;
        returnedTransactionId = null;
        const sellerCanon = seller?.phone_number ? normalizeBeninPhone(seller.phone_number) : null;
        const phonesToPush: string[] = [];
        const seenP = new Set<string>();
        for (const p of [sellerCanon, ...vendorContacts.phones]) {
          if (p && !seenP.has(p)) { seenP.add(p); phonesToPush.push(p); }
        }
        const vendorPhoneForPush = phonesToPush[0] || null;
        const distLineSeller = distKm != null ? `\n${fmtDistance(distKm)}` : "";
        const sellerText = `${waouhHeader("📩 Nouvel acheteur intéressé")}\n\n📦 *${pick.title}*\n💰 *Prix affiché* : ${fmt(askPrice)}${distLineSeller}\n🏙️ *Acheteur* : ${user!.city || "?"}\n\nL'acheteur va indiquer s'il *accepte ce prix* ou s'il *propose un autre montant*.\n⏳ *Vous serez notifié dès qu'il aura répondu* — pas besoin d'agir pour l'instant.\n\n${waouhFooter()}`;
        if (seller?.id || phonesToPush.length > 0 || vendorContacts.web_sessions.length > 0) {
          try {
            await pushToOther({
              to_user_id: seller?.id ?? null,
              to_phone: vendorPhoneForPush,
              mirror_web_sessions: vendorContacts.web_sessions,
              source: pickSource,
              template: "match_seller",
              payload: {
                article_id: pick.id, title: pick.title, price: askPrice,
                buyer_user_id: user!.id, neg_id: neg?.id, photo: firstPhoto,
                actions: [],
              },
              image_url: firstPhoto,
              directText: sellerText,
              directAtts: firstPhoto ? [{ url: firstPhoto, type: "image/jpeg", caption: pick.title }] : [],
              directMeta: { intent: "match_seller", article_id: pick.id, negotiation_id: neg?.id, source: pickSource },
              transaction_id: null,
              dedupe_key: `match:${neg?.id ?? pick.id}:${seller?.id ?? "anon"}:${pickSource}`,
              event_type: "seller_new_interest",
            });
            for (const extraPhone of phonesToPush.slice(1)) {
              try {
                await sb.rpc("waouh_enqueue_outbound_v2", {
                  p_to_phone: extraPhone,
                  p_to_user_id: null,
                  p_template: "match_seller",
                  p_payload: {
                    article_id: pick.id, title: pick.title, price: askPrice,
                    buyer_user_id: user!.id, neg_id: neg?.id, photo: firstPhoto,
                    actions: [], text: sellerText,
                  },
                  p_channel: "whatsapp",
                  p_image_url: firstPhoto,
                  p_dedupe_key: `wa:match:${neg?.id ?? pick.id}:${pickSource}:${extraPhone}`,
                  p_event_type: "seller_new_interest",
                });
              } catch (e) { console.warn("[interest-push] extra phone enqueue failed", extraPhone, e); }
            }
          } catch (e) { console.error("[interest-push] enqueue failed", e); }
        } else {
          console.warn("[interest-push] no seller, no vendor phone", { pick_id: pick.id, source: pickSource });
        }
        // Inbox notification (📩 Nouvel acheteur intéressé) — affichée en tête
        // de WaouhMatchChatList et ouverte par WaouhMatchChatWindow avec
        // exactement le même texte riche + photo qu'envoyé sur WhatsApp.
        try {
          let sellerWebSession: string | null = null;
          if (seller?.id) {
            const { data: su } = await sb
              .from("waouh_users")
              .select("web_session_id")
              .eq("id", seller.id)
              .maybeSingle();
            sellerWebSession = (su as any)?.web_session_id ?? null;
          }
          const photosArr: string[] = Array.isArray(pick.photos)
            ? (pick.photos as any[]).filter(Boolean)
            : (firstPhoto ? [firstPhoto] : []);
          const dayBucket = new Date().toISOString().slice(0, 10);
          await sb.from("waouh_notifications").insert({
            user_id: seller?.id ?? null,
            web_session_id: sellerWebSession,
            article_id: pick.id,
            notification_type: "new_buyer",
            photos: photosArr,
            dedupe_key: `new_buyer:${pick.id}:${seller?.id ?? "anon"}:${user!.id}:${dayBucket}`,
            payload: {
              text: sellerText,
              recipient: "seller",
              title: pick.title,
              price: askPrice,
              city: pick.city ?? null,
              photos: photosArr,
              buyer_user_id: user!.id,
              counterpart_user_id: user!.id,
              negotiation_id: neg?.id ?? null,
              contact: { channel: "whatsapp", whatsapp: vendorPhoneForPush },
            },
            channel: vendorPhoneForPush ? "whatsapp" : "waouh_app",
            delivered_at: new Date().toISOString(),
            delivery_status: "delivered",
          });
        } catch (e: any) {
          if (e?.code !== "23505" && !/duplicate/i.test(e?.message || "")) {
            console.error("[interest] notif insert error", e);
          }
        }
        replyAttachments = firstPhoto ? [{ url: firstPhoto, type: "image/jpeg", caption: pick.title }] : [];
        // Fiche unique de l'article choisi — continuité visuelle du parcours
        replyResults = [{
          index: 1,
          id: pick.id,
          title: pick.title,
          price: Number(askPrice || pick.price || 0) || null,
          city: pick.city ?? null,
          distance_km: distKm ?? null,
          source: "waouh",
          badge: "🤝 Mise en relation en cours",
          market_line: null,
          photos: Array.isArray(pick.photos)
            ? pick.photos.filter((u: any) => typeof u === "string" && /^https?:\/\//.test(u)).slice(0, 6)
            : (firstPhoto ? [firstPhoto] : []),
          action: null,
        }];

        returnedActions = [];
        if (fastPathOn) {
          returnedThreadId = productThread.id;
          returnedNegotiationId = neg?.id ?? null;
          returnedStage = neg?.id ? "negotiation" : "interest";
        }
        // Lot 1 : l'acheteur décide avec des boutons (mêmes identifiants que
        // les commandes texte OUI / Je propose / NON).
        if (fastPathOn && neg?.id) {
          returnedActions = catalogV3
            ? negotiationActionsV3(neg.id, { amount: askPrice })
            : registryNegotiationActions(neg.id);
        }
        const distLineBuyer = distKm != null ? `\n${fmtDistance(distKm)}` : "";
        if (catalogV3) {
          reply = renderCatalog("request_sent", { title: pick.title, amount: askPrice }).text;
        } else reply = `${waouhHeader("✅ Demande envoyée au vendeur")}\n\n📦 *${pick.title}*\n💰 *Prix du vendeur* : ${fmt(askPrice)}${distLineBuyer}\n${firstPhoto ? "📸 *Photo transmise au vendeur*\n" : ""}\n*Que souhaitez-vous faire ?*\n1️⃣ Répondez *OUI* pour accepter ce prix (${fmt(askPrice)}).\n2️⃣ Ou proposez votre prix : *Je propose ${fmt(Math.round(askPrice * 0.9))}*.\n\nLe vendeur attend votre décision.\n\n${waouhFooter()}`;
        } // end if (!promotionFailed)
        } // end if (!seller is buyer sibling)
        }
      }

    } else if (intent.intent === "NEGOTIATE" || (offerMatch && conv?.current_article_id) || (offerMatch && fastPathOn && articleHint)) {
      const amount = offerMatch ? parseInt(offerMatch[1].replace(/[\s.,]/g, ""), 10) : null;
      // 🔒 v8 — Multi-identités : résoudre les siblings (App + WA, LID + phone)
      // pour retrouver la négo même si l'expéditeur WA n'est pas le même
      // waouh_users que celui stocké sur la négo (cas vendeur App répondant
      // depuis son WhatsApp).
      const negSiblingIds = await resolveSiblingUserIds(sb, user as any);
      // Lot 1 : négociation de l'article en cours d'abord ; la recherche
      // globale ne sert plus que sans aucun contexte d'article explicite.
      const negContextArticleId: string | null = articleHint ?? conv?.current_article_id ?? null;
      // deno-lint-ignore no-explicit-any
      let neg: any = fastPathOn
        ? await findOpenNegotiationForArticle(sb, negContextArticleId, negSiblingIds)
        : null;
      const negScoped = !!neg;
      if (!neg && !(fastPathOn && articleHint)) {
        neg = (await openNegotiationsForSiblings(sb, negSiblingIds, { limit: 1 }))[0] ?? null;
      }
      if (neg && fastPathOn) {
        returnedThreadId = neg.thread_id ?? null;
        returnedNegotiationId = neg.id;
        returnedStage = "negotiation";
      }
      const negDelegated = neg
        ? await delegateToNegotiationRouter(sb, neg, negSiblingIds, amount
          ? { text: `je propose ${amount}` }
          : { text: String(text || ""), buttonPayload: `contre-proposition:${neg.id}` }, { scoped: negScoped })
        : null;
      if (!neg && fastPathOn && amount && negContextArticleId) {
        // Capture 1 : un prix sur un article connu OUVRE la négociation au lieu
        // de répondre « Aucune négociation en cours ».
        const opened = await openBuyerDeal({
          sb,
          articleId: negContextArticleId,
          buyerUserId: user!.id,
          source: channel === "whatsapp" ? "whatsapp_offer" : "chat_offer",
          offer: amount,
          supabaseUrl: Deno.env.get("SUPABASE_URL")!,
          serviceRole: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
          notifySeller: "on_create",
          rejectUnavailable: true,
          catalogV3,
        });
        const openedTitle = opened.article?.title ?? "l'article";
        if (opened.ok) {
          returnedArticleId = negContextArticleId;
          returnedCounterpartId = opened.sellerUserId;
          returnedThreadId = opened.threadId;
          returnedNegotiationId = opened.negotiationId;
          returnedStage = "negotiation";
          reply = catalogV3
            ? renderCatalog(opened.created ? "deal_opened" : "deal_already_open", { title: openedTitle, amount: opened.offerPrice, sellerNotified: opened.sellerNotified }).text
            : `💬 Offre de *${fmt(opened.offerPrice || amount)}* transmise pour *${openedTitle}*. Vous serez notifié de la réponse.`;
        } else if (opened.code === "self") {
          reply = catalogV3 ? renderCatalog("self_article").text : "🤔 Vous êtes le vendeur de cet article. Attendez qu'un acheteur se manifeste.";
        } else if (opened.code === "article_unavailable") {
          reply = catalogV3 ? renderCatalog(unavailableKey(opened.article?.status)).text : "⏳ Cet article n'est plus disponible. Relancez une recherche pour voir des articles proches.";
        } else {
          reply = catalogV3 ? renderCatalog("technical_error").text : "⚠️ Votre offre n'a pas pu être transmise. Rien n'a été validé : réessayez dans un instant.";
        }
      } else if (!neg) {
        reply = noOpenDealReply();
      } else if (negDelegated) {
        reply = negDelegated.reply;
        returnedActions = Array.isArray(negDelegated.actions) ? negDelegated.actions : [];
        if (Array.isArray(negDelegated.attachments)) replyAttachments = negDelegated.attachments;
        returnedArticleId = negDelegated.article_id ?? neg.article_id;
        returnedTransactionId = negDelegated.transaction_id ?? null;
        returnedCounterpartId = negSiblingIds.includes(neg.buyer_user_id) ? neg.seller_user_id : neg.buyer_user_id;
        if (fastPathOn && negDelegated.thread_id) returnedThreadId = negDelegated.thread_id;
      } else if (amount) {
        const isBuyer = negSiblingIds.includes(neg.buyer_user_id);
        const otherId = isBuyer ? neg.seller_user_id : neg.buyer_user_id;
        await sb.from("waouh_negotiations").update({
          state: "countered", last_offer_price: amount, last_actor: isBuyer ? "buyer" : "seller",
        }).eq("id", neg.id);
        returnedTransactionId = null;
        if (otherId) {
          const refPrice = Number(neg.last_offer_price || 0);
          const counterText = `${waouhHeader(isBuyer ? "💬 Nouvelle offre de l'acheteur" : "💬 Contre-offre du vendeur")}\n\n💰 *Montant proposé* : ${fmt(amount)}${refPrice ? `\n📊 *Précédent* : ${fmt(refPrice)}` : ""}\n\nRépondez *OUI* pour accepter, *NON* pour refuser, ou écrivez *Je propose XXX FCFA* pour une autre offre.\n\n${waouhFooter()}`;
          await pushToOther({
            to_user_id: otherId,
            template: "negotiation_open",
            payload: { neg_id: neg.id, article_id: neg.article_id, offer: amount, price: amount, actions: [], target_role: isBuyer ? "seller" : "buyer", from_user_id: isBuyer ? neg.buyer_user_id : neg.seller_user_id },
            directText: counterText,
            directMeta: { intent: "negotiation_open", negotiation_id: neg.id, article_id: neg.article_id, counterpart_user_id: isBuyer ? neg.buyer_user_id : neg.seller_user_id },
            transaction_id: null,
            // Fenêtre de 5 min : un retry est dédupliqué, mais une même offre répétée plus tard (après contre-offre) est bien notifiée.
            dedupe_key: `neg:${neg.id}:offer:${amount}:${otherId}:${Math.floor(Date.now() / 300_000)}`,
            event_type: "negotiation_counter",
          });
        }
        returnedArticleId = neg.article_id;
        returnedCounterpartId = otherId ?? null;
        reply = `💬 ${isBuyer ? "Offre" : "Contre-offre"} de *${fmt(amount)}* transmise. Vous serez notifié de la réponse.`;
      } else {
        reply = `💬 Indiquez votre prix : « *Je propose ${fmt(neg.last_offer_price || 0)}* »`;
      }
    } else if (intent.intent === "DECIDE_YES" || intent.intent === "DECIDE_NO") {
      // Réponse OUI/NON à une négociation en cours (acheteur OU vendeur)
      const decSiblingIds = await resolveSiblingUserIds(sb, user as any);
      const decContextArticleId: string | null = articleHint ?? conv?.current_article_id ?? null;
      // deno-lint-ignore no-explicit-any
      let neg: any = fastPathOn
        ? await findOpenNegotiationForArticle(sb, decContextArticleId, decSiblingIds)
        : null;
      const decScoped = !!neg;
      if (!neg && !(fastPathOn && articleHint)) {
        neg = (await openNegotiationsForSiblings(sb, decSiblingIds, { limit: 1 }))[0] ?? null;
      }
      if (neg && fastPathOn) {
        returnedThreadId = neg.thread_id ?? null;
        returnedNegotiationId = neg.id;
        returnedStage = "negotiation";
      }
      const decDelegated = neg
        ? await delegateToNegotiationRouter(sb, neg, decSiblingIds, {
          text: String(text || ""),
          buttonPayload: `${intent.intent === "DECIDE_YES" ? "accepter" : "refuser"}:${neg.id}`,
        }, { scoped: decScoped })
        : null;
      if (!neg) {
        reply = noOpenDealReply();
        if (fastPathOn && decContextArticleId && intent.intent === "DECIDE_YES") {
          // « OUI » sur un article connu sans négociation : on propose l'entrée
          // directe plutôt qu'une impasse.
          const { data: ctxArt } = await sb.from("waouh_articles")
            .select("id,title,price,seller_id").eq("id", decContextArticleId).maybeSingle();
          if (ctxArt?.id && !decSiblingIds.includes(ctxArt.seller_id)) {
            returnedArticleId = ctxArt.id;
            returnedActions = articleEntryActionsV3(ctxArt.id, Number(ctxArt.price || 0) || null);
          }
        }
      } else if (decDelegated) {
        reply = decDelegated.reply;
        returnedActions = Array.isArray(decDelegated.actions) ? decDelegated.actions : [];
        if (Array.isArray(decDelegated.attachments)) replyAttachments = decDelegated.attachments;
        returnedArticleId = decDelegated.article_id ?? neg.article_id;
        returnedTransactionId = decDelegated.transaction_id ?? null;
        returnedCounterpartId = decSiblingIds.includes(neg.buyer_user_id) ? neg.seller_user_id : neg.buyer_user_id;
        if (fastPathOn && decDelegated.thread_id) returnedThreadId = decDelegated.thread_id;
        if (fastPathOn && decDelegated.deal_id) returnedStage = "agreement";
      } else {
        const isBuyer = decSiblingIds.includes(neg.buyer_user_id);
        const myRole: "buyer" | "seller" = isBuyer ? "buyer" : "seller";
        const otherId = isBuyer ? neg.seller_user_id : neg.buyer_user_id;
        // Garde-fou : on ne peut pas accepter sa propre offre
        if (neg.last_actor === myRole) {
          reply = "⏳ Vous attendez la réponse de l'autre partie. Patientez quelques instants.";
        } else if (intent.intent === "DECIDE_YES") {
          const agreed = Number(neg.last_offer_price || 0);
          await sb.from("waouh_negotiations").update({
            state: "accepted", last_offer_price: agreed, last_actor: myRole, closed_at: new Date().toISOString(),
            meta: { ...(neg.meta || {}), agreed_price: agreed, accepted_by: myRole },
          }).eq("id", neg.id);
          const { data: art } = await sb.from("waouh_articles").select("title,photos").eq("id", neg.article_id).maybeSingle();
          const title = art?.title || "Article";
          const photo = Array.isArray(art?.photos) && art!.photos.length ? art!.photos[0] : null;
          // Notifier l'autre partie
          if (otherId) {
            const otherIsSeller = isBuyer; // l'autre = vendeur si moi = acheteur
            const otherText = `${waouhHeader("🎉 Accord conclu")}\n\n📦 *${title}*\n💰 *Prix final* : ${fmt(agreed)}\n\n${otherIsSeller ? "L'acheteur accepte votre prix. Contactez-le pour organiser la remise." : "Le vendeur accepte votre offre. Contactez-le pour organiser la remise."}\n\n${waouhFooter()}`;
            await pushToOther({
              to_user_id: otherId,
              template: "deal_accepted",
              payload: { neg_id: neg.id, article_id: neg.article_id, price: agreed, actions: [] },
              directText: otherText,
              directAtts: photo ? [{ url: photo, type: "image/jpeg", caption: title }] : [],
              directMeta: { intent: "deal_accepted", negotiation_id: neg.id, article_id: neg.article_id },
              transaction_id: null,
              dedupe_key: `deal_accepted:${neg.id}:${otherId}`,
              event_type: "deal_accepted",
            });
          }
          reply = `${waouhHeader("🎉 Accord conclu")}\n\n📦 *${title}*\n💰 *Prix final* : ${fmt(agreed)}\n\nL'autre partie a été notifiée. Vous pouvez maintenant vous contacter pour organiser la remise.\n\n${waouhFooter()}`;
          returnedArticleId = neg.article_id;
          returnedCounterpartId = otherId ?? null;
        } else {
          // DECIDE_NO
          await sb.from("waouh_negotiations").update({
            state: "refused", last_actor: myRole, closed_at: new Date().toISOString(),
          }).eq("id", neg.id);
          if (otherId) {
            const otherText = `${waouhHeader("❌ Négociation terminée")}\n\n${isBuyer ? "L'acheteur n'a pas accepté la dernière offre." : "Le vendeur n'a pas accepté votre offre."}\nVous pouvez relancer une recherche à tout moment.\n\n${waouhFooter()}`;
            await pushToOther({
              to_user_id: otherId,
              template: "deal_refused",
              payload: { neg_id: neg.id, article_id: neg.article_id, actions: [] },
              directText: otherText,
              directMeta: { intent: "deal_refused", negotiation_id: neg.id, article_id: neg.article_id },
              transaction_id: null,
              dedupe_key: `deal_refused:${neg.id}:${otherId}`,
              event_type: "deal_refused",
            });
          }
          returnedArticleId = neg.article_id;
          returnedCounterpartId = otherId ?? null;
          reply = `❌ Négociation terminée. L'autre partie a été notifiée.`;
        }
      }
    } else if (intent.intent === "CLOSE") {
      // Clôture explicite d'une discussion terminée (fin de livraison / paiement).
      const closeIds = await resolveSiblingUserIds(sb, user as any);
      let closedTitle: string | null = null;
      let closedThread: string | null = null;
      if (closeIds.length > 0) {
        const finished: any[] = [];
        for (let i = 0; i < closeIds.length; i += 40) {
          const list = closeIds.slice(i, i + 40).join(",");
          const { data } = await sb.from("waouh_chat_threads")
            .select("id,article_id,status,metadata,updated_at,buyer_user_id,seller_user_id")
            .eq("status", "concluded")
            .gte("updated_at", new Date(Date.now() - 7 * 86400_000).toISOString())
            .or(`buyer_user_id.in.(${list}),seller_user_id.in.(${list})`)
            .order("updated_at", { ascending: false })
            .limit(10);
          finished.push(...(data || []));
        }
        finished.sort((x, y) => String(y.updated_at).localeCompare(String(x.updated_at)));
        const pending = finished.find((t: any) => !t?.metadata?.closed_by?.[user!.id]);
        if (pending) {
          closedThread = pending.id;
          await sb.from("waouh_chat_threads").update({
            metadata: { ...(pending.metadata || {}), closed_by: { ...(pending.metadata?.closed_by || {}), [user!.id]: new Date().toISOString() } },
            updated_at: new Date().toISOString(),
          }).eq("id", pending.id);
          if (pending.article_id) {
            const { data: art } = await sb.from("waouh_articles").select("title").eq("id", pending.article_id).maybeSingle();
            closedTitle = art?.title ?? null;
          }
        }
      }
      if (closedThread) {
        returnedThreadId = closedThread;
        returnedStage = "closed";
        reply = `${waouhHeader("✅ Discussion fermée")}\n\n${closedTitle ? `📦 *${closedTitle}*\n` : ""}Merci de votre confiance, la transaction est terminée.\n\n🛒 Un autre besoin ? *Je cherche …*\n📦 Quelque chose à vendre ? *Je vends …*\n\n${waouhFooter()}`;
      } else if (isThanksText(text)) {
        reply = `Avec plaisir ! 😊 Dites-moi si vous voulez *chercher* ou *vendre* autre chose.`;
      } else {
        reply = `Aucune discussion terminée à fermer pour le moment.\n\nPour une négociation en cours, répondez *OUI*, *NON* ou *Je propose X*.\n\n🛒 Nouveau besoin ? *Je cherche …*`;
      }
    } else if (intent.intent === "HELP") {
      reply = `${waouhHeader("🤖 WAOUH — Commandes")}\n\n• *Je vends ...* — publier une annonce\n• *Je cherche ...* — trouver un produit\n• *intéressé 1* — contacter un vendeur\n• *Je propose X FCFA* — négocier\n• *OUI* / *NON* — répondre au vendeur ou à l'acheteur\n\n${waouhFooter()}`;
    }


    // Aucune branche n'a répondu : réponse guidée selon la situation réelle (plus de « tapez aide » sec).
    if (reply === DEFAULT_NOT_UNDERSTOOD) {
      const guided = await buildSmartFallback(sb, user, conv, text);
      reply = guided.reply;
      if (returnedActions.length === 0) returnedActions = guided.actions;
    }

    // Save conversation (avec contexte)
    await sb.from("waouh_conversations").upsert({
      user_id: user!.id,
      phone_number: phone || `web:${webSessionId}`,
      state: intent.intent?.toLowerCase() ?? "idle",
      last_message: text, last_intent: intent.intent,
      channel,
      context: { ...nextContext, current_article_id: returnedArticleId ?? nextContext?.current_article_id ?? conv?.current_article_id ?? null, current_transaction_id: returnedTransactionId ?? nextContext?.current_transaction_id ?? conv?.current_transaction_id ?? null },
      current_article_id: returnedArticleId ?? conv?.current_article_id ?? null,
      current_transaction_id: returnedTransactionId ?? conv?.current_transaction_id ?? null,
    }, { onConflict: "phone_number" } as any);

    // Fire-and-forget: déclenche l'envoi immédiat des notifications en attente (WhatsApp)
    fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/waouh-outbound-dispatch`, {
      method: "POST",
      headers: { Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({ limit: 20 }),
    }).catch(() => {});

    return new Response(JSON.stringify({ ok: true, intent: intent.intent, reply, attachments: replyAttachments, results: replyResults, article_id: returnedArticleId, counterpart_user_id: returnedCounterpartId, transaction_id: returnedTransactionId, actions: returnedActions, thread_id: returnedThreadId, negotiation_id: returnedNegotiationId, stage: returnedStage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});