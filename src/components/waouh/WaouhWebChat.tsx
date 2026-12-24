import { sourceDisplayName } from "@/lib/waouh/sourcePresentation";
import { createNexusMandate } from "@/lib/waouh/nexus";
import { buildWaouhAuthRedirect } from "@/lib/waouhAccessPolicy";
import { useWaouhResync } from "@/lib/waouh/resync";
import { waouhDateTime } from '@/lib/waouh/dateTime';
import { WaouhChatSearchWindow, type ChatSearch } from "@/components/waouh/WaouhChatSearchWindow";
import { isChatSearchGoal } from "@/lib/waouh/chatSearchGoal";
import { cardFabricId, interestRoomPath, isTypedInterest, typedInterest } from "@/lib/waouh/interestNavigation";
import { GUIDED_ASK_EVENT, takeGuidedAsk } from "@/lib/waouh/guidedAsk";
import { assertChatResponse, normalizeChatReply, mergeChatRows, reconcileChatResponse } from "@/lib/chatReply";
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { WaouhMessageText } from "./WaouhMessageText";
import { useLocation, useNavigate } from "react-router-dom";


import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { MessageCircle, Send, X, Loader2, Camera, Paperclip, Sparkles, Search, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useWaouhGeolocation } from "@/hooks/useWaouhGeolocation";
import { WaouhCityBadge } from "./WaouhCityBadge";
import { WaouhTransactionCard } from "./WaouhTransactionCard";
import { WaouhAuthGate } from "./WaouhAuthGate";
import type { QuickAction } from "./WaouhQuickActions";
import { WaouhSellWizard } from "./WaouhSellWizard";
import { ChatImage } from "@/app-mobile/components/ChatImage";
import { WaouhProductResults, compactResultsText, type WaouhResultCard } from "@/components/waouh/WaouhProductCard";
import { WaouhAgentBlocks } from "@/components/waouh/WaouhAgentBlocks";
import { WaouhAgentCenter } from "@/components/waouh/WaouhAgentCenter";
import { WaouhCommerceAgentBar } from "@/components/waouh/WaouhCommerceAgentBar";
import { WaouhSmartComposerBar } from "@/components/waouh/WaouhSmartComposerBar";
import { WaouhMuseAvatar, type WaouhMuseMode, type WaouhMusePhase } from "@/components/waouh/WaouhMuseAvatar";
import { invokeWaouhAgentic } from "@/lib/waouh/agenticClient";
import type { AgenticAction, WaouhMessageBlock } from "@/lib/waouh/agenticContracts";
import type { WaouhWorkspaceAgentState } from "@/lib/waouh/workspaceState";

import { NativeSellSheet } from "./NativeSellSheet";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { WaouhAvatarBriefingCard, WaouhAvatarOrb } from "@/components/waouh/WaouhAvatarBriefingCard";
import { WaouhAvatarGuideBar } from "@/components/waouh/WaouhAvatarGuideBar";
import { fetchAuthIdentityIds } from "@/lib/waouh/identityIds";
import { avatarBubbleInfo, avatarRevealDelayMs, openAvatarBriefing, parseAvatarBriefing, shouldAutoOpenNow, type AvatarPrefs, type BriefingAction } from "@/lib/waouh/avatarGuide";
import { commerceRequestFromButton, sendCommerceAction } from "@/lib/waouh/commerceAction";

import { userFacingErrorText } from "@/lib/userFacingError";
import { WaouhAttentionBadge } from "@/components/waouh/WaouhAttentionBadge";
import { readWaouhSmartEnvelope, waouhSmartActions } from "@/lib/waouh/smartPayload";
type Att = { url: string; type: string; caption?: string };
type WaouhAction = {
  id: string;
  label: string;
  url?: string;
  kind?: "navigate" | "reply" | "commerce" | "approve" | "contact" | "retry" | "dismiss";
  payload?: Record<string, unknown>;
  requires_confirmation?: boolean;
};
const stripLegacy = (t: string) =>
  (t || "")
    .replace(/\n*👉\s*Appuyez sur \*?Payer\*?[^\n]*/gi, "")
    .replace(/\n*💳\s*\*?Carte de paiement WAOUH\*?[\s\S]*?(?=\n{2,}|$)/gi, "")
    .replace(/\n*Payer maintenant\s*:?[\s\S]*?(?:Moov[^\n]*|MTN[^\n]*)/gi, "")
    .replace(/\n*Vous pouvez maintenant payer[^\n]*/gi, "")
    .replace(/\n*L'acheteur va lancer le paiement\.?/gi, "")
    .replace(/\n*🔒?\s*Les fonds restent en escrow[^\n]*/gi, "")
    .replace(/\n*[•\-]?\s*\*?Sécurité\*?\s*:\s*escrow[^\n]*/gi, "")
    .replace(/(?:^|\n)\s*1\.\s*(?:✅|💬|❌|💳)?[^\n]*\n\s*2\.\s*(?:✅|💬|❌|💳|MTN|Moov)[^\n]*(?:\n\s*3\.\s*(?:✅|💬|❌|💳|MTN|Moov)[^\n]*)?/gi, "")
    .replace(/\s*\(paiement\s+sécuris[eé][^)]*\)/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

type Msg = {
  id: string;
  direction: "in" | "out";
  text: string;
  created_at: string;
  attachments?: Att[] | null;
  meta?: {
    transaction_id?: string | null;
    intent?: string | null;
    article_id?: string | null;
    counterpart_user_id?: string | null;
    results?: WaouhResultCard[] | null;
    blocks?: WaouhMessageBlock[] | null;
    source_mix?: Record<string, unknown> | null;
  } | null;
};

/** Intents qui doivent basculer la négociation dans une fenêtre dédiée (1 article × 1 interlocuteur). */
export { isChatSearchGoal };

const DEDICATED_INTENTS = new Set([
  "CONFIRM",
  "NEGOTIATE",
  "DECIDE_YES",
  "DECIDE_NO",
  "negotiation_open",
  "match_buyer",
  "match_seller",
  "deal_accepted",
  "deal_refused",
  "contact_exchange",
]);

const SESSION_KEY = "waouh_web_session_id";
const THREAD_CUTOFF_KEY = "waouh_main_thread_started_at";

function getSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = (crypto as any).randomUUID?.() ?? `web_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

const OUTBOX_MAX_AGE_MS = 30 * 60_000;
const OUTBOX_MAX_ITEMS = 5;
type OutboxItem = { id: string; text: string; ts: number };
const outboxKey = (sid: string) => `waouh_outbox_${sid}`;
function readOutbox(sid: string): OutboxItem[] {
  try {
    const raw = localStorage.getItem(outboxKey(sid));
    const list = raw ? (JSON.parse(raw) as OutboxItem[]) : [];
    return Array.isArray(list) ? list.flatMap((item, index) => {
      if (!item || typeof item.text !== "string" || !Number.isFinite(item.ts)) return [];
      return [{ ...item, id: item.id || String(item.ts) + "-" + index }];
    }) : [];
  } catch { return []; }
}
function writeOutbox(sid: string, list: OutboxItem[]) {
  try {
    if (list.length) localStorage.setItem(outboxKey(sid), JSON.stringify(list));
    else localStorage.removeItem(outboxKey(sid));
  } catch { /* stockage indisponible */ }
}
function enqueueOutbox(sid: string, text: string): OutboxItem | null {
  const list = readOutbox(sid);
  if (list.length >= OUTBOX_MAX_ITEMS) return null;
  const item = { id: crypto.randomUUID(), text, ts: Date.now() };
  writeOutbox(sid, [...list, item]);
  return item;
}
const outboxMessage = (item: OutboxItem): Msg => ({
  id: "outbox-" + item.id, direction: "in",
  text: item.text + "\n⏳ En attente de connexion",
  created_at: new Date(item.ts).toISOString(), attachments: [],
});

function getThreadCutoff(): string | null {
  try { return localStorage.getItem(THREAD_CUTOFF_KEY); } catch { return null; }
}

const QUICK_PROMPTS: Record<Exclude<QuickAction, "sell" | "pay">, string> = {
  buy: "Je cherche ",
  negotiate: "Je propose  FCFA pour ",
};


export type WaouhWebChatHandle = {
  triggerQuickAction: (a: QuickAction) => void;
  focusInput: () => void;
  startNewThread: () => void;
  prefill: (text: string) => void;
  sendNow: (text: string) => Promise<void> | void;
  prefillAndSend: (text: string, opts?: { attachments?: Att[] }) => Promise<void> | void;
};

export const WaouhWebChat = forwardRef<WaouhWebChatHandle, { embedded?: boolean; fullscreen?: boolean; variant?: "web" | "native"; composerTopSlot?: React.ReactNode; onAgentStateChange?: (state: WaouhWorkspaceAgentState) => void; hideAgentBar?: boolean }>(({ embedded = false, fullscreen = false, variant = "web", composerTopSlot, onAgentStateChange, hideAgentBar = false }, externalRef) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(embedded || fullscreen);
  // Auth rotates storage at account boundaries; follow it on the next render.
  const sessionId = getSessionId();
  // Cache-first hydration: load last snapshot synchronously so the chat
  // renders fully on first paint, before any network call.
  const MAIN_SNAPSHOT_KEY = `waouh_main_msgs_${sessionId}`;
  const [threadCutoff, setThreadCutoff] = useState<string | null>(() => getThreadCutoff());
  const threadCutoffRef = useRef<string | null>(threadCutoff);
  threadCutoffRef.current = threadCutoff;
  const readMainSnapshot = (): Msg[] => {
    try {
      const raw = localStorage.getItem(MAIN_SNAPSHOT_KEY);
      const all = raw ? (JSON.parse(raw) as Msg[]) : [];
      const cutoff = getThreadCutoff();
      return cutoff ? all.filter((m) => m.created_at >= cutoff) : all;
    } catch { return []; }
  };
  // Écran épuré : le fil s'ouvre vide. L'ancien historique ne se charge que
  // sur demande explicite (« Voir l'historique »).
  void readMainSnapshot;
  const openedAtRef = useRef<string>(new Date().toISOString());
  const [messages, setMessages] = useState<Msg[]>([]);
  const messagesRefForSearch = useRef<Msg[]>(messages);
  messagesRefForSearch.current = messages;
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatSearch, setChatSearch] = useState<ChatSearch | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const chatLocation = useLocation();
  useEffect(() => {
    const p = new URLSearchParams(chatLocation.search);
    if (p.has("room_id") || p.has("fabric_id") || p.has("component_id")) setSearchOpen(false);
  }, [chatLocation.search]);
  const [watchBusy, setWatchBusy] = useState(false);
  useEffect(() => { if (chatSearch?.id) setSearchOpen(true); }, [chatSearch?.id]);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("waouh:chat-search", {
      detail: chatSearch ? { id: chatSearch.id, goal: chatSearch.goal, status: chatSearch.status, count: chatSearch.results.length, open: searchOpen } : null,
    }));
  }, [chatSearch, searchOpen]);
  useEffect(() => {
    const open = () => setSearchOpen(true);
    const close = () => { setSearchOpen(false); setChatSearch(null); };
    const switchToDeal = () => setSearchOpen(false);
    window.addEventListener("waouh:open-match-chat", switchToDeal);
    window.addEventListener("waouh:chat-search-open", open);
    window.addEventListener("waouh:chat-search-close", close);
    return () => {
      window.removeEventListener("waouh:chat-search-open", open);
      window.removeEventListener("waouh:chat-search-close", close);
      window.removeEventListener("waouh:open-match-chat", switchToDeal);
      window.dispatchEvent(new CustomEvent("waouh:chat-search", { detail: null }));
    };
  }, []);
  const searchGoalFor = (outId: string) => {
    const list = messagesRefForSearch.current;
    const at = list.findIndex((x) => x.id === outId);
    for (let i = at - 1; i >= 0; i--) if (list[i].direction === "in" && list[i].text && list[i].text !== "(image)") return list[i].text as string;
    return "Ma recherche";
  };
  const [agentAction, setAgentAction] = useState<AgenticAction | null>(null);
  const sendingRef = useRef(false);
  const flushOutboxRef = useRef<() => void>(() => {});
  const flushingOutboxRef = useRef(false);
  const [pendingAtts, setPendingAtts] = useState<Att[]>([]);
  const [uploading, setUploading] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [sellOpen, setSellOpen] = useState(false);
  const [focusMsgId, setFocusMsgId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const { geo, loading: geoLoading, setCity, refresh } = useWaouhGeolocation();
  const { user, isLoading: authLoading } = useAuth();
  const accountIdRef = useRef(user?.id ?? null);
  const previousAccountIdRef = useRef(user?.id ?? null);
  accountIdRef.current = user?.id ?? null;
  const { toast } = useToast();

  // --- Avatar guide : accueil + point à l'ouverture, « Faire le point », réglages.
  const [avatarPrefs, setAvatarPrefs] = useState<AvatarPrefs | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarSettingsSignal, setAvatarSettingsSignal] = useState(0);

  const runAvatarPoint = async (action: "open" | "now") => {
    if (!user?.id) return;
    const ownerId = user.id;
    setAvatarBusy(true);
    try {
      const result = await openAvatarBriefing(action, sessionId);
      if (accountIdRef.current !== ownerId) return;
      if (!result) { if (action === "now") toast({ title: "L'avatar est momentanément indisponible", description: "Réessayez dans un instant." }); return; }
      if (result.prefs) setAvatarPrefs(result.prefs);
      // Les bulles arrivent dans le fil ; l'affichage séquencé (« l'avatar écrit… ») est géré au rendu.
      if (result.messages.length) setMessages((prev) => mergeMessages(prev, result.messages as unknown as Msg[]));
    } finally {
      setAvatarBusy(false);
    }
  };

  useEffect(() => {
    if (!user?.id || !shouldAutoOpenNow()) return;
    void runAvatarPoint("open");
    // Une ouverture par montage authentifié ; le serveur limite en plus à un accueil par 30 min.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const latestBriefingId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const m: any = messages[i];
      if (m.direction === "out" && m.meta?.intent === "avatar_briefing" && parseAvatarBriefing(m.meta?.avatar_briefing)) return m.id as string;
    }
    return null;
  }, [messages]);

  // L'avatar « écrit » : ses bulles en direct apparaissent l'une après l'autre (historique : d'un coup).
  const revealAtRef = useRef<Map<string, number>>(new Map());
  const [, bumpReveal] = useState(0);
  const revealNow = Date.now();
  for (const m of messages as any[]) {
    if (m?.id && !revealAtRef.current.has(m.id)) {
      revealAtRef.current.set(m.id, revealNow + avatarRevealDelayMs(m.meta, Date.parse(m.created_at), revealNow));
    }
  }
  const visibleMessages = messages.filter((m: any) => (revealAtRef.current.get(m.id) ?? 0) <= revealNow);
  const hiddenBubbleTimes = (messages as any[]).map((m) => revealAtRef.current.get(m.id) ?? 0).filter((t) => t > revealNow);
  const nextRevealAt = hiddenBubbleTimes.length ? Math.min(...hiddenBubbleTimes) : 0;
  const avatarTyping = hiddenBubbleTimes.length > 0;
  // Nombre de bulles de l'avatar reçues : rafraîchit le tableau de mission dès qu'elles arrivent.
  const avatarBubbleCount = (messages as any[]).filter((m) => avatarBubbleInfo(m?.meta)).length;
  useEffect(() => {
    if (!nextRevealAt) return;
    const t = window.setTimeout(() => bumpReveal((n) => n + 1), Math.max(30, nextRevealAt - Date.now()));
    return () => window.clearTimeout(t);
  }, [nextRevealAt]);

  const handleBriefingAction = async (a: BriefingAction) => {
    const id = a.id;
    if (id === "avatar:point") { void runAvatarPoint("now"); return; }
    if (id === "avatar:reglages") { setAvatarSettingsSignal((n) => n + 1); return; }
    if (id === "aide:acheter") { setInput("Je cherche "); setTimeout(() => inputRef.current?.focus(), 0); return; }
    if (id === "aide:vendre") { setSellOpen(true); return; }
    if (id.startsWith("ouvrir-salon:")) { navigate(`/app/chat?room_id=${encodeURIComponent(id.slice("ouvrir-salon:".length))}`); return; }
    if (id.startsWith("ouvrir-deal:")) {
      const detail = {
        article_id: a.article_id, thread_id: a.thread_id ?? null, negotiation_id: a.negotiation_id ?? null,
        counterpart_user_id: null, seller_user_id: null, kind: a.role === "seller" ? "seller" : "buyer",
        title: a.title || "Annonce", price: null, city: null, photo: null, source: "avatar_briefing",
      };
      if (!detail.article_id) { toast({ title: "Échange introuvable", description: "Ouvrez-le depuis vos discussions." }); return; }
      window.dispatchEvent(new CustomEvent("waouh:open-match-chat", { detail }));
      window.setTimeout(() => window.dispatchEvent(new CustomEvent("waouh:open-match-chat", { detail })), 120);
      return;
    }
    // Boutons de suivi (relancer, envoyer l'offre, veille) : action serveur, jamais d'envoi sans ce tap.
    const request = commerceRequestFromButton(id, { thread_id: a.thread_id, article_id: a.article_id });
    if (!request) return;
    setAvatarBusy(true);
    try {
      const response = await sendCommerceAction({ ...request, source: "web_avatar_briefing" }, sessionId);
      if (!response) { toast({ title: "Action indisponible", description: "Réessayez dans un instant." }); return; }
      toast({ title: response.reply.title, description: response.reply.detail });
      window.dispatchEvent(new CustomEvent("waouh:match-updated", { detail: { article_id: a.article_id } }));
    } catch {
      toast({ title: "Rien n'a été envoyé", description: "Réessayez." });
    } finally {
      setAvatarBusy(false);
    }
  };

  /** Dernier message de Bot : il parle, ou il pose une question. */
  const latestBotMessage = useMemo(
    () => [...visibleMessages].reverse().find((item) => item.direction === "out") ?? null,
    [visibleMessages],
  );
  const latestBotMessageId = latestBotMessage?.id ?? null;
  const latestBotExpression: "ask" | "talk" = /\?\s*$/.test(String(latestBotMessage?.text ?? "").trim()) ? "ask" : "talk";

  const commerceAgent = useMemo(() => {
    const reversed = [...messages].reverse();
    const userMessage = reversed.find((message) => message.direction === "in");
    const assistantMessage = reversed.find((message) => message.direction === "out");
    const goal = userMessage?.text && userMessage.text !== "(image)" ? userMessage.text : "";
    const normalizedGoal = goal.toLowerCase();
    const intent = String(assistantMessage?.meta?.intent || "").toLowerCase();
    const rich = assistantMessage ? normalizeChatReply(assistantMessage) : { results: [] as WaouhResultCard[] };

    let mode: WaouhMuseMode = "neutral";
    if (/\b(je\s+vends?|vendre|à\s+vendre|écouler|ecouler|trouver\s+(des\s+)?acheteurs?|clients?|prospects?)\b/i.test(goal) || /sell|match_seller|new_buyer/.test(intent)) {
      mode = "seller";
    } else if (/\b(cherche|recherche|acheter|achète|achete|trouver\s+(un|une|des)?\s*(vendeur|offre|produit))\b/i.test(goal) || /buy|search|match_buyer/.test(intent)) {
      mode = "buyer";
    }

    let phase: WaouhMusePhase = "idle";
    if (sending) phase = /propose|contre|négoci|negoci|accept|refus/.test(normalizedGoal) ? "negotiating" : "searching";
    else if (/negotiat|counter|deal_|decide|contact_exchange/.test(intent)) phase = "negotiating";
    else if (rich.results.length > 0) phase = "comparing";
    else if (goal) phase = "listening";

    const sourceMix =
      assistantMessage?.meta?.source_mix && typeof assistantMessage.meta.source_mix === "object"
        ? Object.keys(assistantMessage.meta.source_mix as Record<string, unknown>)
        : [];
    const sources = [
      ...sourceMix,
      ...rich.results.map((result) => String(result.source || "").trim()).filter(Boolean),
    ];
    const contactLevel = rich.results
      .map((result) => result.contactability_level || result.contactability || null)
      .find(Boolean) || null;

    return {
      goal,
      mode,
      phase,
      resultCount: rich.results.length,
      sources,
      contactLevel,
    };
  }, [messages, sending]);

  useEffect(() => {
    onAgentStateChange?.(commerceAgent);
  }, [commerceAgent, onAgentStateChange]);

  // Resolved waouh_users.id list for this device + auth account.
  const [waouhIds, setWaouhIds] = useState<string[]>([]);
  useEffect(() => {
    const nextId = user?.id ?? null;
    if (previousAccountIdRef.current === nextId) return;
    previousAccountIdRef.current = nextId;
    setMessages([]);
    setWaouhIds([]);
    setInput("");
    setPendingAtts([]);
    setChatSearch(null);
    setAvatarPrefs(null);
  }, [user?.id]);

  // Pagination state (lazy chat history)
  const PAGE_INITIAL = 10;
  const PAGE_OLDER = 20;
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const topSentinelRef = useRef<HTMLDivElement>(null);

  // Throttled snapshot persistence — keep last 300 messages.
  useEffect(() => {
    const ownerId = user?.id;
    if (!ownerId) return;
    const t = setTimeout(() => {
      if (accountIdRef.current !== ownerId) return;
      try {
        localStorage.setItem(
          MAIN_SNAPSHOT_KEY,
          JSON.stringify(messages.slice(-300))
        );
      } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [messages, MAIN_SNAPSHOT_KEY, user?.id]);



  // Merge helper: dedupe by id, preserve optimistic temp-* until persisted, re-sort ASC.
  const mergeMessages = mergeChatRows<Msg>;

  // Direct fallback when the edge function is unavailable.
  const fetchPageDirect = async (ids: string[], before: string | null, limit: number) => {
    const msgOrs: string[] = [];
    if (user?.id && ids.length) msgOrs.push(`user_id.in.(${ids.join(",")})`);
    else msgOrs.push(`web_session_id.eq.${sessionId}`);
    let q = supabase
      .from("waouh_messages")
      .select("id,thread_id,direction,text,created_at,attachments,meta")
      .is("thread_id", null)
      .or(msgOrs.join(","))
      .order("created_at", { ascending: false })
      .limit(limit);
    if (before) q = q.lt("created_at", before);
    const cutoff = threadCutoffRef.current;
    if (cutoff) q = q.gte("created_at", cutoff);
    const { data, error } = await q;
    if (error) {
      console.warn("[waouh-chat] direct page load error", error);
      return { messages: [] as any[], hasMore: false };
    }
    const desc = (data || []) as any[];
    return { messages: desc.slice().reverse(), hasMore: desc.length === limit };
  };

  const fetchPage = async (ids: string[], before: string | null, limit: number) => {
    try {
      const { data: hist, error: histErr } = await supabase.functions.invoke("waouh-history", {
        headers: { "x-waouh-session": sessionId },
        body: {
          sessionId,
          scope: "main",
          authUserId: user?.id ?? null,
          limit,
          before,
          since: threadCutoffRef.current,
          includeMeta: !before, // notifications/conversations only on the very first call
        },
      });
      if (!histErr && hist?.ok && Array.isArray(hist.messages)) {
        return {
          messages: hist.messages as any[],
          hasMore: !!hist.hasMore,
        };
      }
    } catch (e) {
      console.warn("[waouh-chat] waouh-history unavailable, fallback to direct query", e);
    }
    return fetchPageDirect(ids, before, limit);
  };

  const loadInitial = async (ids: string[]) => {
    const page = await fetchPage(ids, null, PAGE_INITIAL);
    setHasMore(page.hasMore);
    if (page.messages.length === 0) return;
    setMessages((prev) => mergeMessages(prev, page.messages));
  };

  const loadOlder = async () => {
    if (loadingOlder || !hasMore) return;
    const ownerId = accountIdRef.current;
    const oldest = messages[0]?.created_at ?? openedAtRef.current;
    setLoadingOlder(true);
    const el = scrollRef.current;
    const prevHeight = el?.scrollHeight ?? 0;
    const prevTop = el?.scrollTop ?? 0;
    try {
      const page = await fetchPage(waouhIds, oldest, PAGE_OLDER);
      if (accountIdRef.current !== ownerId) return;
      setHasMore(page.hasMore);
      if (page.messages.length) {
        setMessages((prev) => mergeMessages(prev, page.messages));
        // Preserve scroll position after prepend
        requestAnimationFrame(() => {
          const el2 = scrollRef.current;
          if (!el2) return;
          el2.scrollTop = el2.scrollHeight - prevHeight + prevTop;
        });
      }
    } finally {
      setLoadingOlder(false);
    }
  };




  // Stable realtime subscription — session channel never torn down by waouhIds churn.
  const subscribedUserIdsRef = useRef<Set<string>>(new Set());
  const sessionChannelRef = useRef<any>(null);
  const userChannelsRef = useRef<Map<string, any>>(new Map());

  useEffect(() => {
    if (!open) return;
    let active = true;
    const uid = user?.id ?? null;

    // Kick off both queries in PARALLEL (was sequential: users → history).
    const usersPromise = (async () => {
      if (uid) return fetchAuthIdentityIds(supabase, uid);
      const { data } = await supabase.from("waouh_users").select("id").eq("web_session_id", sessionId).limit(50);
      return Array.from(new Set((data ?? []).map((u: any) => u.id)));
    })();
    // Pas de rechargement automatique de l'historique : fil dégagé à l'ouverture.
    void PAGE_INITIAL;
    setHasMore(true);

    usersPromise.then((ids) => {
      if (!active) return;
      setWaouhIds(ids);
      if (uid) {
        supabase
          .from("waouh_users")
          .update({ auth_user_id: uid })
          .eq("web_session_id", sessionId)
          .is("auth_user_id", null)
          .then(() => {}, () => {});
      }
    });

    const suffix = Math.random().toString(36).slice(2, 8);
    const onInsert = (payload: any) => {
      if (!active || accountIdRef.current !== uid) return;
      const m = payload.new as any;
      if (m.thread_id) return;
      const cutoff = threadCutoffRef.current;
      if (cutoff && m.created_at && m.created_at < cutoff) return;
      setMessages((prev) => mergeMessages(prev, [m]));
    };

    sessionChannelRef.current = supabase
      .channel(`waouh_msgs_s_${sessionId}_${suffix}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "waouh_messages", filter: `web_session_id=eq.${sessionId}` }, onInsert)
      .subscribe();

    return () => {
      active = false;
      if (sessionChannelRef.current) {
        supabase.removeChannel(sessionChannelRef.current);
        sessionChannelRef.current = null;
      }
      userChannelsRef.current.forEach((ch) => supabase.removeChannel(ch));
      userChannelsRef.current.clear();
      subscribedUserIdsRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, sessionId, user?.id]);

  // Incrementally add/remove per-user realtime channels as waouhIds resolves,
  // without disturbing the session channel.
  useEffect(() => {
    if (!open) return;
    const ownerId = accountIdRef.current;
    const onInsert = (payload: any) => {
      if (accountIdRef.current !== ownerId) return;
      const m = payload.new as any;
      if (m.thread_id) return;
      const cutoff = threadCutoffRef.current;
      if (cutoff && m.created_at && m.created_at < cutoff) return;
      setMessages((prev) => mergeMessages(prev, [m]));
    };
    const desired = new Set(waouhIds);
    const current = subscribedUserIdsRef.current;
    waouhIds.forEach((wid) => {
      if (current.has(wid)) return;
      const suffix = Math.random().toString(36).slice(2, 8);
      const ch = supabase
        .channel(`waouh_msgs_u_${wid}_${suffix}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "waouh_messages", filter: `user_id=eq.${wid}` }, onInsert)
        .subscribe();
      userChannelsRef.current.set(wid, ch);
      current.add(wid);
    });
    Array.from(current).forEach((wid) => {
      if (desired.has(wid)) return;
      const ch = userChannelsRef.current.get(wid);
      if (ch) supabase.removeChannel(ch);
      userChannelsRef.current.delete(wid);
      current.delete(wid);
    });
  }, [open, waouhIds]);

  // Scroll ownership: preserve manual navigation/history, follow only when
  // previously near the newest message. Never scroll the outer mobile page.
  const prevMsgLenRef = useRef(0);
  const followTailRef = useRef(true);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const grew = messages.length > prevMsgLenRef.current;
    const firstLoad = prevMsgLenRef.current === 0 && messages.length > 0;
    prevMsgLenRef.current = messages.length;
    if (!grew || loadingOlder || !followTailRef.current) return;
    el.scrollTo({ top: el.scrollHeight, behavior: firstLoad ? "auto" : "smooth" });
  }, [messages, loadingOlder]);

  // IntersectionObserver: load older messages when the top sentinel becomes visible.
  useEffect(() => {
    const node = topSentinelRef.current;
    const root = scrollRef.current;
    // Chargement manuel uniquement (bouton) tant qu'aucun historique n'est affiché.
    // Chargement 100 % manuel via le bouton « Voir l'historique ».
    if (true || !node || !root || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) loadOlder();
      },
      { root, rootMargin: "200px 0px 0px 0px", threshold: 0 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [hasMore, loadingOlder, messages.length, waouhIds.join(",")]);


  // Listen to notification clicks → scroll & highlight target message/transaction
  useEffect(() => {
    const onFocus = (e: Event) => {
      const detail = (e as CustomEvent).detail || {};
      if (!open) setOpen(true);
      const targetId: string | undefined =
        detail.message_id ||
        (detail.transaction_id
          ? messages.find((m) => m.meta?.transaction_id === detail.transaction_id)?.id
          : undefined);
      if (!targetId) return;
      setFocusMsgId(targetId);
      setTimeout(() => {
        const el = msgRefs.current[targetId];
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
      setTimeout(() => setFocusMsgId(null), 2400);
    };
    window.addEventListener("waouh:focus-message", onFocus as EventListener);
    return () => window.removeEventListener("waouh:focus-message", onFocus as EventListener);
  }, [messages, open]);

  const MAX_PHOTOS = 2;
  const handleFiles = async (files: FileList | null) => {
    const list = Array.from(files ?? []);
    if (list.length === 0) return;
    const remaining = MAX_PHOTOS - pendingAtts.length;
    if (remaining <= 0) {
      toast({ title: "Limite atteinte", description: `Maximum ${MAX_PHOTOS} photos par annonce.`, variant: "destructive" });
      return;
    }
    const toUpload = list.slice(0, remaining);
    setUploading(true);
    try {
      for (const file of toUpload) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `web/${sessionId}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("waouh-uploads").upload(path, file, { contentType: file.type });
        if (error) throw error;
        const { data: pub } = supabase.storage.from("waouh-uploads").getPublicUrl(path);
        setPendingAtts((prev) => [...prev, { url: pub.publicUrl, type: file.type }]);
      }
    } catch (err: any) {
      toast({ title: "Upload échoué", description: userFacingErrorText(err, "upload"), variant: "destructive" });
    } finally {
      setUploading(false);
      if (cameraRef.current) cameraRef.current.value = "";
      if (galleryRef.current) galleryRef.current.value = "";
    }
  };

  const queuedSendsRef = useRef<Array<{ key: string; args: Parameters<typeof sendCore> }>>([]);
  const inFlightKeyRef = useRef<string | null>(null);
  const sendCore = async (
    text: string,
    atts: Att[],
    locationOverride?: { lat: number | null; lng: number | null; city: string } | null,
    metaOverride: Record<string, unknown> = {},
    searchHint?: { force?: boolean; goal?: string; kind?: ChatSearch["kind"]; budget?: number | null }
  ) => {
    if (!text && atts.length === 0) return;
    // « Intéressé » (bouton ou texte) ouvre la Deal Room guidée de l'offre visée, sans message intermédiaire.
    if (atts.length === 0) {
      const latest = (list: Msg[]) => [...list].reverse().map((m) => (m.direction === "out" ? normalizeChatReply(m).results : [])).find((rows) => rows.length > 0) ?? [];
      let fabric: string | null = null;
      if (metaOverride.commerce_action === "open_deal") fabric = cardFabricId(metaOverride as Parameters<typeof cardFabricId>[0]);
      else if (isTypedInterest(text)) {
        // Après un rechargement, les offres ne sont plus à l'écran : on relit le dernier résultat du compte.
        const shown = latest(messages);
        fabric = typedInterest(text, shown.length ? shown : latest((await fetchPage([], null, PAGE_INITIAL).catch(() => ({ messages: [] as Msg[] }))).messages));
      }
      if (fabric) { setChatSearch(null); navigate(interestRoomPath(fabric)); return; }
    }
    // Un envoi est déjà en cours : le clic n'est plus perdu, il part juste après (sans doublon).
    if (sendingRef.current) {
      const key = JSON.stringify([text, metaOverride]);
      if (inFlightKeyRef.current !== key && !queuedSendsRef.current.some((q) => q.key === key) && queuedSendsRef.current.length < 3) {
        queuedSendsRef.current.push({ key, args: [text, atts, locationOverride, metaOverride, searchHint] });
      }
      return;
    }
    inFlightKeyRef.current = JSON.stringify([text, metaOverride]);
    // Hors ligne : un message texte simple est gardé dans une file locale (visible « en attente ») et
    // renvoyé à la reconnexion. Pièces jointes / actions : refusés, le texte reste dans le composeur.
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      const plainText = atts.length === 0 && Object.keys(metaOverride).length === 0 && !locationOverride;
      const queued = plainText ? enqueueOutbox(sessionId, text) : null;
      if (queued) {
        setMessages((prev) => [
          ...prev,
          outboxMessage(queued),
        ]);
        toast({ title: "Hors ligne", description: "Message gardé : il sera envoyé dès le retour du réseau." });
        return;
      }
      toast({ title: "Hors ligne", description: "Message non envoyé : reconnectez-vous puis réessayez.", variant: "destructive" });
      throw new Error("offline");
    }
    sendingRef.current = true;
    setSending(true);
    const senderId = accountIdRef.current;
    const now = new Date().toISOString();
    const tempInId = `temp-in-${crypto.randomUUID()}`;
    setMessages((prev) => [
      ...prev,
      { id: tempInId, direction: "in", text: text || "(image)", created_at: now, attachments: atts },
    ]);
    const opensSearch = (!!searchHint?.force && atts.length === 0) || isChatSearchGoal(text, metaOverride, atts.length > 0);
    if (opensSearch) {
      setChatSearch({ id: tempInId, startedAt: now, goal: searchHint?.goal || text, city: (locationOverride?.city && locationOverride.city.trim()) || geo.city || "", status: "running", results: [], text: "", kind: searchHint?.kind, budget: searchHint?.budget ?? null });
    }
    try {
      const effLat = locationOverride?.lat ?? geo.lat;
      const effLng = locationOverride?.lng ?? geo.lng;
      const effCity = (locationOverride?.city && locationOverride.city.trim()) || geo.city;
      const { data, error } = await supabase.functions.invoke("waouh-channel-in-secure", {
        headers: { "x-waouh-session": sessionId },
        body: {
          channel: "web",
          sessionId,
          text,
          attachments: atts,
          lat: effLat,
          lng: effLng,
          city: effCity,
          authUserId: user?.id ?? null,
          ...(Object.keys(metaOverride).length > 0 ? { meta: metaOverride } : {}),
        },
      });
      if (accountIdRef.current !== senderId) return;
      assertChatResponse(data, error);
      const respIntent: string | null = data?.intent ?? null;
      const respArticleId: string | null = data?.article_id ?? null;
      const respCounterpart: string | null = data?.counterpart_user_id ?? null;
      const inputRow = { id: tempInId, direction: "in", text: text || "(image)", created_at: now, attachments: atts } as Msg;
      setMessages((prev) => reconcileChatResponse(prev, data, inputRow));
      if (opensSearch) {
        const reply = [...reconcileChatResponse([] as Msg[], data, inputRow)].reverse().find((m) => m.direction === "out");
        const rich = reply ? normalizeChatReply(reply) : null;
        setChatSearch((cur) => (cur && cur.id === tempInId
          ? {
              ...cur,
              status: "done",
              resultAt: reply?.created_at,
              results: rich?.results ?? [],
              text: rich?.text ?? "",
              // Vente : le repère de prix et l'annonce publiée servent la vue du vendeur.
              priceReference: (data as { price_reference?: unknown })?.price_reference as never ?? undefined,
              articleId: respArticleId ?? undefined,
              sources: data?.source_mix && typeof data.source_mix === "object"
                ? Object.entries(data.source_mix).filter(([, count]) => Number(count) > 0).map(([name]) => sourceDisplayName(name))
                : [],
            }
          : cur));
      }

      // v13 — la négociation ne reste jamais dans le fil principal : on ouvre
      // (ou on ré-active) la fenêtre dédiée (article × interlocuteur).
      const explicitInterest = /^(?:je\s+suis\s+)?int[eé]ress[eé]/i.test(text.trim()) ||
        /^(?:buyer[_ -])?interest(?:ed)?$/i.test(String(metaOverride.action || respIntent || ''));
      const roomId = typeof data?.deal_room_id === 'string' ? data.deal_room_id : '';
      if (explicitInterest && /^[0-9a-f-]{36}$/i.test(roomId)) {
        setChatSearch(null);
        navigate(`/app/chat?room_id=${encodeURIComponent(roomId)}`);
      } else if ((respArticleId && respIntent && DEDICATED_INTENTS.has(respIntent)) || (data?.thread_id && explicitInterest)) {
        setChatSearch(null);
        window.dispatchEvent(
          new CustomEvent("waouh:open-match-chat", {
            detail: {
              article_id: respArticleId,
              counterpart_user_id: respCounterpart,
              thread_id: (data as any)?.thread_id ?? null,
              negotiation_id: (data as any)?.negotiation_id ?? null,
              deal_id: (data as any)?.deal_id ?? null,
              buyer_user_id: (data as any)?.buyer_user_id ?? null,
              seller_user_id: (data as any)?.seller_user_id ?? null,
              kind: data?.role === "seller" || respIntent === "match_seller" ? "seller" : "buyer",
              seed_text: (data as any)?.reply ?? null,
            },
          })
        );
      }

    } catch (e: any) {
      setMessages((prev) => prev.filter((m) => m.id !== tempInId));
      if (opensSearch) setChatSearch((cur) => (cur && cur.id === tempInId ? null : cur));
      toast({ title: "Envoi échoué", description: userFacingErrorText(e, "send"), variant: "destructive" });
      throw e;
    } finally {
      sendingRef.current = false;
      inFlightKeyRef.current = null;
      setSending(false);
      const next = queuedSendsRef.current.shift();
      if (next) window.setTimeout(() => { void sendCoreRef.current(...next.args).catch(() => { /* erreur déjà affichée */ }); }, 0);
    }
  };


  // Renvoi de la file hors ligne : séquentiel, une offre vieille de plus de 30 min n'est jamais renvoyée seule.
  flushOutboxRef.current = async () => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    if (flushingOutboxRef.current || sendingRef.current) return;
    const pendingItems = readOutbox(sessionId);
    if (!pendingItems.length) return;
    flushingOutboxRef.current = true;
    const flushOwnerId = accountIdRef.current;
    // Keep queued messages visible, including after a refresh or a failed retry.
    setMessages((prev) => mergeMessages(prev, pendingItems.map(outboxMessage)));
    let dropped = 0;
    try {
      for (const item of pendingItems) {
        if (accountIdRef.current !== flushOwnerId) break;
        const remove = () => {
          writeOutbox(sessionId, readOutbox(sessionId).filter((entry) => entry.id !== item.id));
          setMessages((prev) => prev.filter((message) => message.id !== "outbox-" + item.id));
        };
        if (Date.now() - item.ts > OUTBOX_MAX_AGE_MS) { dropped++; remove(); continue; }
        if (navigator.onLine === false) break;
        try {
          await sendCore(item.text, []);
          if (accountIdRef.current !== flushOwnerId) break;
          // Remove only after acknowledgement; preserve anything queued meanwhile.
          remove();
        } catch {
          break;
        }
      }
    } finally {
      flushingOutboxRef.current = false;
    }
    if (dropped) toast({ title: "Messages anciens non envoyés", description: "Certains messages écrits hors ligne datent de plus de 30 minutes et n'ont pas été renvoyés." });
  };
  useEffect(() => {
    setMessages((prev) => mergeMessages(prev, readOutbox(sessionId).map(outboxMessage)));
    const run = () => { void flushOutboxRef.current(); };
    window.addEventListener("online", run);
    run();
    return () => window.removeEventListener("online", run);
  }, [sessionId]);

  // Retour réseau / onglet : relit la dernière page du fil et fusionne (les messages manqués apparaissent).
  useWaouhResync(async () => {
    if (!open) return;
    const ownerId = accountIdRef.current;
    const page = await fetchPage([], null, PAGE_INITIAL);
    if (accountIdRef.current !== ownerId) return;
    if (page.messages.length > 0) setMessages((prev) => mergeMessages(prev, page.messages));
  });

  const send = async () => {
    const text = input.trim();
    if ((!text && pendingAtts.length === 0) || sending || sendingRef.current || uploading) return;
    // Guest paywall: after 10 messages without auth, force login
    if (!user) {
      const GUEST_KEY = "waouh_guest_msg_count";
      const count = parseInt(localStorage.getItem(GUEST_KEY) || "0", 10) || 0;
      if (count >= 10) {
        toast({ title: "Connectez-vous pour continuer", description: "Vous avez atteint la limite de 10 messages invité." });
        window.location.href = "/app/auth";
        return;
      }
      localStorage.setItem(GUEST_KEY, String(count + 1));
    } else {
      localStorage.removeItem("waouh_guest_msg_count");
    }
    const atts = pendingAtts;
    setInput("");
    setPendingAtts([]);
    try {
      await sendCore(text, atts);
    } catch {
      setInput(text);
      setPendingAtts(atts);
    }
  };

  // Recherche guidée (Acheter, Trouver, Service, Prestation, Opportunité, Vendre…) : la demande
  // déposée par l'accueil part par ce même moteur. Une demande n'est envoyée qu'une fois ;
  // si un envoi est en cours, elle attend la fin de celui-ci.
  const sendCoreRef = useRef(sendCore);
  sendCoreRef.current = sendCore;
  const guidedAccountId = user?.id ?? null;
  useEffect(() => {
    const run = () => {
      // La demande part au nom du compte : on attend que la session soit connue.
      if (authLoading || !guidedAccountId || sendingRef.current) return;
      const ask = takeGuidedAsk();
      if (!ask) return;
      if (ask.kind === "vendre" || !ask.text) { setSellOpen(true); return; }
      void sendCoreRef.current(
        ask.text,
        [],
        ask.city ? { lat: null, lng: null, city: ask.city } : null,
        {},
        { force: ask.force, goal: ask.goal, kind: ask.kind, budget: ask.budget },
      ).catch(() => { /* sendCore affiche déjà l'erreur */ });
    };
    run();
    window.addEventListener(GUIDED_ASK_EVENT, run);
    return () => window.removeEventListener(GUIDED_ASK_EVENT, run);
  }, [sending, authLoading, guidedAccountId]);

  const handleAgentAction = async (action: AgenticAction, payload: Record<string, unknown>) => {
    if (!user) {
      toast({ title: "Connexion requise", description: "Connectez-vous pour piloter vos missions et validations." });
      setAuthOpen(true);
      return;
    }
    setAgentAction(action);
    try {
      await invokeWaouhAgentic(action, payload);
      toast({ title: "Action enregistrée", description: "Le journal WAOUH et la mission seront actualisés." });
    } catch (error) {
      toast({ title: "Action impossible", description: userFacingErrorText(error, "send"), variant: "destructive" });
    } finally {
      setAgentAction(null);
    }
  };

  const handleQuickAction = (a: QuickAction) => {
    if (a === "sell") { setSellOpen(true); return; }
    if (a === "pay") return; // Plus de paiement dans le nouveau parcours
    const prompt = QUICK_PROMPTS[a as Exclude<QuickAction, "sell" | "pay">];
    if (!prompt) return;
    setInput((cur) => (cur ? cur : prompt));
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const startNewThread = () => {
    const ts = new Date().toISOString();
    try {
      localStorage.setItem(THREAD_CUTOFF_KEY, ts);
      localStorage.setItem(MAIN_SNAPSHOT_KEY, "[]");
    } catch {}
    threadCutoffRef.current = ts;
    setThreadCutoff(ts);
    setMessages([]);
    setHasMore(false);
    setInput("");
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  useImperativeHandle(externalRef, () => ({
    triggerQuickAction: handleQuickAction,
    focusInput: () => inputRef.current?.focus(),
    startNewThread,
    prefill: (text: string) => {
      setInput(text);
      setTimeout(() => inputRef.current?.focus(), 0);
    },
    sendNow: async (text: string) => {
      try { await sendCore(text, []); } catch { /* sendCore affiche déjà l'erreur */ }
    },
    prefillAndSend: async (text: string, opts?: { attachments?: Att[] }) => {
      // Reset thread + send immediately. Bypasses the textarea so no manual tap is needed.
      startNewThread();
      const atts = opts?.attachments ?? [];
      try {
        // Slight defer to let the new-thread cutoff settle in state.
        await new Promise((r) => setTimeout(r, 30));
        await sendCore(text, atts);
      } catch (e) {
        // sendCore already surfaces a toast; nothing more to do.
      }
    },
  }));



  const Panel = (
    <Card
      className={cn(
        "flex min-h-0 flex-col bg-background overflow-hidden",
        fullscreen
          ? "w-full h-full min-h-0 rounded-none border-0 shadow-none pb-[env(safe-area-inset-bottom)]"
          : embedded
            ? "w-full h-[70vh] max-h-[100dvh] rounded-lg border shadow-2xl"
            : "fixed bottom-20 right-4 w-[92vw] sm:w-[400px] h-[70vh] max-h-[100dvh] rounded-2xl z-50 border shadow-2xl"
      )}
    >
      {variant !== "native" && !fullscreen && (
        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <MessageCircle className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold leading-tight truncate">WAOUH Commerce Agent</div>
              <div className="text-xs opacity-90 truncate">Bot · NEXUS · Signal Fabric</div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <WaouhCityBadge geo={geo} loading={geoLoading} onSetCity={setCity} onRefresh={refresh} compact />
            {!embedded && !fullscreen && (
              <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 h-8 w-8" onClick={() => setOpen(false)}>
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      {!hideAgentBar && (
        <WaouhCommerceAgentBar
          goal={commerceAgent.goal}
          mode={commerceAgent.mode}
          phase={commerceAgent.phase}
          resultCount={commerceAgent.resultCount}
          sources={commerceAgent.sources}
          contactLevel={commerceAgent.contactLevel}
          compact={!fullscreen}
        />
      )}

      {user?.id && (
        <WaouhAvatarGuideBar
          prefs={avatarPrefs}
          busy={avatarBusy}
          settingsOpenSignal={avatarSettingsSignal}
          refreshSignal={avatarBubbleCount}
          onPoint={() => void runAvatarPoint("now")}
          onPrefsChange={setAvatarPrefs}
        />
      )}

      <div ref={scrollRef}
        onScroll={(event) => {
          const el = event.currentTarget;
          followTailRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
        }}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-2 sm:p-3 space-y-1.5 sm:space-y-2 waouh-chat-bg">
        {hasMore && (
          <div ref={topSentinelRef} className="flex items-center justify-center py-1">
            <button type="button" onClick={() => void loadOlder()} disabled={loadingOlder} className="rounded-full px-3 py-1 text-[11px] text-muted-foreground hover:bg-muted/60 transition-colors">
              {loadingOlder ? <Loader2 className="w-3 h-3 animate-spin" /> : "Voir l'historique"}
            </button>
          </div>
        )}
        {messages.length === 0 && (
          <div className="mx-auto my-3 max-w-xl rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-emerald-50/60 to-cyan-50/60 p-5 text-center shadow-sm">
            <div className="text-base font-black text-emerald-950">Que voulez-vous acheter ou vendre ?</div>
            <div className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
              Décrivez votre besoin, votre budget et votre ville. Je vous aide à trouver la bonne offre.
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2 text-[11px]">
              <button type="button" onClick={() => { setInput("Trouve-moi les meilleures offres près de moi pour "); inputRef.current?.focus(); }} className="rounded-full border bg-white px-3 py-1.5 font-bold text-slate-700 shadow-sm hover:bg-slate-50">Trouver autour de moi</button>
            </div>
            {geo.city && <div className="mt-3 text-[10px] text-muted-foreground">Zone actuelle : {geo.city}</div>}
          </div>
        )}

        {visibleMessages.map((m) => {
          const isLatestBot = m.id === latestBotMessageId;
          const briefing = m.direction === "out" && (m as any).meta?.intent === "avatar_briefing" ? parseAvatarBriefing((m as any).meta?.avatar_briefing) : null;
          if (briefing) {
            return (
              <div key={m.id} className="flex items-start justify-start">
                <WaouhAvatarBriefingCard
                  briefing={briefing}
                  collapsed={m.id !== latestBriefingId}
                  busy={avatarBusy}
                  onAction={(a) => void handleBriefingAction(a)}
                />
              </div>
            );
          }
          const rich = normalizeChatReply(m);
          const smart = readWaouhSmartEnvelope((m as any).meta);
          const legacyActions = Array.isArray((m as any).meta?.actions)
            ? ((m as any).meta.actions as WaouhAction[])
            : [];
          const smartFallbackActions: WaouhAction[] = waouhSmartActions((m as any).meta, 3)
            .filter((action) => action.id !== "open_context" || smart?.domain !== "chat")
            .map((action) => ({
              // Les références de l'échange (article, fil, rôle) ne sont que dans l'action d'origine.
              ...legacyActions.find((legacy) => legacy.id === action.id),
              id: action.id,
              label: action.label,
              url: action.route || undefined,
              kind: action.kind,
              payload: action.payload,
              requires_confirmation: action.requires_confirmation,
            }));
          // Smart actions are normalized by the server/DB and carry the
          // predictive ordering. Legacy actions remain a compatibility fallback.
          const bubbleActions = smartFallbackActions.length > 0 ? smartFallbackActions : legacyActions;
          return (
          <div
            key={m.id}
            ref={(el) => { msgRefs.current[m.id] = el; }}
            className={cn(
              "transition-all rounded-xl",
              focusMsgId === m.id && "ring-2 ring-emerald-400 ring-offset-2 ring-offset-background bg-emerald-50/40"
            )}
          >
            <div className={cn("flex items-start gap-2", m.direction === "in" ? "justify-end" : "justify-start")}>
              {m.direction === "out" && (
                <WaouhMuseAvatar
                  mode={commerceAgent.mode}
                  phase={sending ? "searching" : commerceAgent.phase}
                  expression={isLatestBot && !sending ? latestBotExpression : isLatestBot ? undefined : "idle"}
                  animated={isLatestBot}
                  size="sm"
                  className={cn("mt-0.5", isLatestBot ? "block" : "hidden sm:block")}
                />
              )}
              <div
                className={cn(
                  "chat-bubble min-w-0",
                  m.direction === "in"
                    ? "chat-bubble-out max-w-[90%] sm:max-w-[86%] lg:max-w-[680px]"
                    : rich.results.length > 0 || rich.blocks.length > 0
                      ? "chat-bubble-in waouh-bot-bubble w-full max-w-[min(100%,720px)] rounded-3xl border-slate-200 bg-white/95 p-3 shadow-sm"
                      : "chat-bubble-in waouh-bot-bubble max-w-[92%] sm:max-w-[88%] lg:max-w-[680px] rounded-3xl border-slate-200 bg-white/95 shadow-sm"
                )}
              >
                {m.direction === "out" && (
                  <div className="mb-1.5 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.12em] text-emerald-700">
                    <Sparkles className="h-3 w-3" /> WAOUH
                  </div>
                )}
                {/* Photos à plat : masquées quand des fiches produit structurées existent
                    (chaque photo est alors rattachée à SON article). */}
                {Array.isArray(m.attachments) && m.attachments.length > 0 && !rich.results.length && (

                  <div className={cn("grid gap-2 mb-2 not-prose", m.attachments.length === 1 ? "grid-cols-1" : m.attachments.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
                    {m.attachments.map((a, i) => (
                      <ChatImage
                        key={i}
                        src={a.url}
                        caption={a.caption || undefined}
                        gallery={m.attachments!.map((x) => ({ url: x.url, caption: x.caption || undefined }))}
                        index={i}
                        className={cn("border border-border", m.attachments.length === 1 ? "max-h-[64dvh] bg-black/[0.03]" : "aspect-square")}
                        imgClassName={m.attachments.length === 1 ? "max-h-[64dvh] object-contain" : "object-cover"}
                      />
                    ))}
                  </div>
                )}
                {rich.text && rich.text !== "(image)" && (
                  <WaouhMessageText
                    text={m.direction === "in" ? rich.text : rich.results.length ? compactResultsText(stripLegacy(rich.text)) : stripLegacy(rich.text)}
                    isUser={m.direction === "in"}
                    hasResults={rich.results.length > 0}
                  />
                )}

                {waouhDateTime(m.created_at) && <time className="mt-1 block text-right text-xs opacity-70" dateTime={m.created_at}>{waouhDateTime(m.created_at)}</time>}
                {m.id.startsWith("outbox-") && (
                  <Button type="button" size="sm" variant="secondary"
                    className="mt-2" disabled={sending || !navigator.onLine}
                    onClick={() => flushOutboxRef.current()}
                    aria-label="Réessayer l'envoi du message">
                    Réessayer
                  </Button>
                )}

                {rich.results.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setChatSearch({ id: `view-${m.id}`, resultAt: m.created_at, goal: searchGoalFor(m.id as string), city: "", status: "done", results: rich.results, text: rich.text })}
                    className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-3 py-3 text-left shadow-sm active:scale-[.99]"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white"><Search className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-black text-slate-950">{rich.results.length} résultat{rich.results.length > 1 ? "s" : ""}</span>
                      <span className="block text-[11px] font-semibold text-slate-500">Ouvrir la recherche</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-blue-600" />
                  </button>
                )}

                {rich.blocks.length > 0 && (
                  <WaouhAgentBlocks blocks={rich.blocks} onAction={handleAgentAction} busy={!!agentAction} />
                )}

                {m.direction === "out" && <WaouhAttentionBadge priority={smart?.priority} className="not-prose" />}

                {m.direction === "out" && bubbleActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 not-prose">
                    {bubbleActions.slice(0, 3).map((a, i) => (
                      <Button
                        key={i}
                        size="sm"
                        variant="secondary"
                        className={cn(
                          "h-8 rounded-xl px-3 text-[11px] font-black",
                          i === 0 ? "bg-slate-950 text-white hover:bg-slate-800" : ""
                        )}
                        onClick={async () => {
                          // Message guide : ouvre directement la fenêtre article × interlocuteur.
                          if (a.id.startsWith("ouvrir-match:")) {
                            const x = a as any;
                            const detail = {
                              article_id: x.article_id || a.id.slice("ouvrir-match:".length),
                              counterpart_user_id: x.counterpart_user_id ?? null,
                              seller_user_id: null,
                              kind: x.role === "seller" ? "seller" : "buyer",
                              title: x.title || "Annonce", price: null, city: null, photo: null,
                              thread_id: x.thread_id ?? null, source: "smart_fallback",
                            };
                            window.dispatchEvent(new CustomEvent("waouh:open-match-chat", { detail }));
                            window.setTimeout(() => window.dispatchEvent(new CustomEvent("waouh:open-match-chat", { detail })), 120);
                            return;
                          }
                          // Boutons d'une bulle de l'avatar : mêmes actions que l'ancienne carte (jamais d'envoi sans ce tap).
                          if (avatarBubbleInfo((m as any).meta)) {
                            await handleBriefingAction({ ...(a as any), id: a.id, label: a.label });
                            return;
                          }
                          if (a.kind === "commerce") {
                            const request = commerceRequestFromButton(a.id, {
                              thread_id: (m as any).meta?.thread_id ?? null,
                              negotiation_id: (m as any).meta?.negotiation_id ?? null,
                              deal_id: (m as any).meta?.deal_id ?? null,
                              article_id: (m as any).meta?.article_id ?? null,
                            });
                            if (request) {
                              try {
                                const response = await sendCommerceAction({
                                  ...request,
                                  source: "web_smart_message",
                                }, sessionId);
                                if (response) {
                                  toast({
                                    title: response.reply.title,
                                    description: response.reply.detail,
                                  });
                                  window.dispatchEvent(new CustomEvent("waouh:match-updated", {
                                    detail: { article_id: (m as any).meta?.article_id ?? null },
                                  }));
                                  return;
                                }
                              } catch {
                                toast({
                                  title: "Action non validée",
                                  description: "Réessayez dans quelques instants.",
                                });
                                return;
                              }
                            }
                          }
                          if (a.url && (!a.kind || a.kind === "navigate" || a.kind === "contact")) {
                            if (a.url.startsWith("/app/")) {
                              navigate(a.url);
                              return;
                            }
                            // In Capacitor, opening wa.me kicks the user to WhatsApp.
                            // Keep the user inside the app by ignoring WhatsApp deep-links.
                            try {
                              const { Capacitor } = await import("@capacitor/core");
                              if (Capacitor.isNativePlatform() && /(?:wa\.me|api\.whatsapp\.com|whatsapp:)/i.test(a.url)) {
                                toast({ title: "Action désactivée dans l'app", description: "Continuez la conversation ici." });
                                return;
                              }
                            } catch {}
                            window.open(a.url, "_blank");
                            return;
                          }
                          const isDealCommand = /^(?:payer-mobile|paiement-livraison|confirmer-disponibilite|confirmer-paiement-cash|confirmer-paiement-mobile|annuler):/i.test(a.id);
                          const kw = isDealCommand ? a.label
                            : /accept/i.test(a.id) ? "OUI"
                            : /refuse/i.test(a.id) ? "NON"
                            : /counter|negociat/i.test(a.id) ? "Je propose "
                            : a.id.startsWith("intéressé") ? a.id
                            : a.label;
                          if (kw.endsWith(" ")) {
                            setInput(kw);
                            setTimeout(() => inputRef.current?.focus(), 0);
                          } else {
                            void sendCore(kw, [], null, {
                              button_payload: a.id,
                              article_id: (m as any).meta?.article_id ?? null,
                              thread_id: (m as any).meta?.thread_id ?? null,
                              negotiation_id: (m as any).meta?.negotiation_id ?? null,
                              deal_id: (m as any).meta?.deal_id ?? null,
                              counterpart_user_id: (m as any).meta?.counterpart_user_id ?? null,
                              role: (m as any).meta?.role ?? null,
                            }).catch(() => {});
                          }
                        }}
                      >{a.label}</Button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {m.meta?.transaction_id && m.meta?.intent !== "contact_exchange" && m.meta?.intent !== "negotiation_open" && m.meta?.intent !== "match_seller" && (
              <div className="flex justify-start mt-1">
                <WaouhTransactionCard transactionId={m.meta.transaction_id} />
              </div>
            )}

          </div>
        ); })}
        {avatarTyping && (
          <div className="flex items-start gap-2" data-testid="avatar-typing" role="status" aria-label="L'avatar écrit">
            <WaouhAvatarOrb size={22} />
            <div className="chat-bubble chat-bubble-in waouh-bot-bubble rounded-3xl border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-sm">
              <span className="inline-flex items-center gap-1" aria-hidden>
                {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500" style={{ animationDelay: `${i * 140}ms` }} />)}
              </span>
            </div>
          </div>
        )}
        {sending && (
          <div className="flex items-start gap-2">
            <WaouhMuseAvatar mode={commerceAgent.mode} phase="searching" size="sm" />
            <div className="max-w-[90%] rounded-3xl border border-cyan-100 bg-gradient-to-r from-cyan-50 to-emerald-50 px-3.5 py-2.5 text-xs text-slate-700 shadow-sm">
              <div className="flex items-center gap-2 font-black text-cyan-950">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Je prépare votre réponse…
              </div>
              <div className="mt-1 text-[10px] font-semibold text-slate-500">Un instant, je rassemble les informations utiles.</div>
            </div>
          </div>
        )}
      </div>

      {pendingAtts.length > 0 && (
        <div className="px-2 pt-2 flex gap-2 border-t bg-muted/20 shrink-0">
          {pendingAtts.map((a, i) => (
            <div key={i} className="relative">
              <img src={a.url} className="w-14 h-14 rounded-md object-cover border" alt="" />
              <button
                type="button"
                onClick={() => setPendingAtts((p) => p.filter((_, j) => j !== i))}
                className="absolute -top-1 -right-1 bg-destructive text-white rounded-full w-4 h-4 text-[10px] leading-none"
              >×</button>
            </div>
          ))}
        </div>
      )}

      {variant !== "native" && (
        <div className="flex items-center bg-background pr-2">
          <div className="min-w-0 flex-1">
            <WaouhSmartComposerBar
              mode={commerceAgent.mode}
              phase={commerceAgent.phase}
              resultCount={commerceAgent.resultCount}
              disabled={sending}
              onPrompt={(value) => {
                setInput(value);
                setTimeout(() => inputRef.current?.focus(), 0);
              }}
              onSell={() => setSellOpen(true)}
            />
          </div>
          <WaouhAgentCenter compact />
        </div>
      )}
      {variant === "native" && composerTopSlot}

      <form
        onSubmit={(e) => { e.preventDefault(); send(); }}
        className="flex items-end gap-1.5 p-1.5 sm:gap-2 sm:p-2 border-t bg-background shrink-0"
      >
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFiles(e.target.files)} />
        <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
        <Button
          type="button" size="icon" variant="ghost"
          onClick={() => cameraRef.current?.click()}
          disabled={uploading || sending || pendingAtts.length >= MAX_PHOTOS}
          aria-label="Prendre une photo"
          title="Prendre une photo"
          className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
        </Button>
        <Button
          type="button" size="icon" variant="ghost"
          onClick={() => galleryRef.current?.click()}
          disabled={uploading || sending || pendingAtts.length >= MAX_PHOTOS}
          aria-label="Choisir depuis la galerie"
          title={`Galerie (${pendingAtts.length}/${MAX_PHOTOS})`}
          className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
        >
          <Paperclip className="w-4 h-4" />
        </Button>
        <Textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={commerceAgent.mode === "seller" ? "Que voulez-vous vendre ou à quels acheteurs ?" : commerceAgent.mode === "buyer" ? "Précisez produit, budget ou zone…" : "Que voulez-vous acheter ou vendre ?" }
          disabled={sending}
          rows={1}
          className="flex-1 resize-none min-h-[40px] max-h-32 text-base sm:text-sm"
        />
        <Button type="submit" size="icon" aria-label="Envoyer le message" disabled={uploading || sending || (!input.trim() && pendingAtts.length === 0)}>
          <Send className="w-4 h-4" />
        </Button>
      </form>

      <WaouhAuthGate open={authOpen} onOpenChange={setAuthOpen} sessionId={sessionId} />
      {variant === "native" ? (
        <NativeSellSheet
          open={sellOpen}
          onOpenChange={setSellOpen}
          sessionId={sessionId}
          defaultCity={geo.city}
          onSubmit={async (text, atts) => { await sendCore(text, atts); }}
        />
      ) : (
        <WaouhSellWizard
          open={sellOpen}
          onOpenChange={setSellOpen}
          sessionId={sessionId}
          defaultCity={geo.city}
          onSubmit={async (text, atts, loc) => { await sendCore(text, atts, loc ?? null); }}
        />
      )}
      <WaouhChatSearchWindow
        search={searchOpen ? chatSearch : null}
        onClose={() => setSearchOpen(false)}
        requireAuth={(next = "/app/chat") => {
          if (user) { setSearchOpen(false); return true; }
          navigate(buildWaouhAuthRedirect(next));
          return false;
        }}
        watchBusy={watchBusy}
        onWatch={!chatSearch ? undefined : async () => {
          if (watchBusy) return;
          if (!user) { navigate(buildWaouhAuthRedirect("/app/chat")); return; }
          setWatchBusy(true);
          const selling = chatSearch.kind === "vendre" || !!chatSearch.priceReference;
          try {
            const response = await createNexusMandate({
              mode: selling ? "sell" : "buy", goal: chatSearch.goal,
              discovery_kind: selling ? "sale" : chatSearch.kind === "opportunite" ? "opportunity" : chatSearch.kind === "service" ? "service" : chatSearch.kind === "prestation" ? "project" : undefined,
              article_id: selling ? chatSearch.articleId ?? undefined : undefined,
              city: chatSearch.city || undefined, budget_max: selling ? undefined : chatSearch.budget ?? undefined,
              autonomy_mode: "assisted", completion_goal: "recommendations", max_followups: 0,
              allow_waouh: false, allow_whatsapp: false, allow_public_business: false,
              allow_blind_message: false, allow_email: false, allow_sms_rcs: false,
              origin_surface: "web_chat_watch",
            }, { expectedOwner: user.id });
            setSearchOpen(false);
            navigate(`/app/missions?mandate=${response.mandate.id}`);
          } catch {
            toast({ title: "Veille non activée", description: "Réessayez depuis cette recherche." });
          } finally { setWatchBusy(false); }
        }}
        onAction={sending ? undefined : (txt, meta) => { setChatSearch(null); void sendCore(txt, [], null, meta ?? {}).catch(() => {}); }}
      />
    </Card>
  );

  if (embedded || fullscreen) return Panel;

  return (
    <>
      {open && Panel}
      <Button
        onClick={() => setOpen((v) => !v)}
        size="icon"
        className="fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-2xl bg-gradient-to-br from-cyan-500 to-blue-500 hover:scale-105 transition z-50"
        aria-label="Ouvrir WAOUH"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </Button>
    </>
  );
});
WaouhWebChat.displayName = "WaouhWebChat";

export default WaouhWebChat;
