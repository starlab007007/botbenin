// deno-lint-ignore-file no-explicit-any
// Appareils et notifications push (FCM HTTP v1).
//  - Utilisateur connecté : { fcm_token, platform } enregistre l'appareil ; { action: "unregister", fcm_token } le retire.
//  - Appel interne planifié (pg_cron) : { action: "tick" } pousse les nouvelles notifications.
// Si FCM est indisponible, les notifications récentes restent éligibles jusqu’à leur expiration.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.8";
import { isServiceCaller, isTickCaller } from "../_shared/waouh-internal-auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-waouh-session",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PUSH_MAX_AGE_MS = 10 * 60_000;

// ───────── FCM HTTP v1 ─────────
type ServiceAccount = { client_email: string; private_key: string; project_id: string; token_uri?: string };
let cachedToken: { value: string; exp: number } | null = null;

/** Diagnostic sans fuite : indique seulement POURQUOI la clé n'est pas utilisable. */
function serviceAccountStatus(): { account: ServiceAccount | null; reason: string } {
  const raw = Deno.env.get("FCM_SERVICE_ACCOUNT_JSON");
  if (!raw || !raw.trim()) return { account: null, reason: "secret_missing" };
  try {
    const sa = JSON.parse(raw.trim());
    const missing = ["client_email", "private_key", "project_id"].filter((k) => !sa?.[k]);
    if (missing.length) return { account: null, reason: `missing_fields:${missing.join(",")}` };
    return { account: sa, reason: "ready" };
  } catch {
    return { account: null, reason: "invalid_json" };
  }
}

const b64url = (data: ArrayBuffer | string) => {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function accessToken(sa: ServiceAccount): Promise<string> {
  if (cachedToken && cachedToken.exp - 60_000 > Date.now()) return cachedToken.value;
  const now = Math.floor(Date.now() / 1000);
  const tokenUri = sa.token_uri || "https://oauth2.googleapis.com/token";
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: tokenUri,
    iat: now,
    exp: now + 3600,
  }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${header}.${claims}`));
  const assertion = `${header}.${claims}.${b64url(sig)}`;
  const res = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    signal: AbortSignal.timeout(10_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body?.access_token) throw new Error(`fcm_auth_failed_${res.status}`);
  cachedToken = { value: body.access_token, exp: Date.now() + Number(body.expires_in || 3600) * 1000 };
  return cachedToken.value;
}

/** Retourne "ok", "invalid" (jeton à supprimer) ou "error". */
async function sendFcm(sa: ServiceAccount, token: string, msg: { title: string; body: string; data: Record<string, string> }) {
  const bearer = await accessToken(sa);
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
    method: "POST",
    headers: { Authorization: `Bearer ${bearer}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: {
        token,
        notification: { title: msg.title, body: msg.body },
        data: msg.data,
        android: { priority: "HIGH", notification: { channel_id: "waouh_default" } },
      },
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (res.ok) { const body = await res.json().catch(() => ({})); return {status:"accepted",id: typeof body.name === "string" ? body.name : null} as const; }
  const err = await res.json().catch(() => ({}));
  const status = String(err?.error?.status || "");
  const details = Array.isArray(err?.error?.details) ? err.error.details : [];
  if (details.some((detail: { errorCode?: string }) => detail?.errorCode === "UNREGISTERED")) {
    return {status:"invalid",id:null} as const;
  }
  console.warn("[push] fcm send failed", res.status, status);
  return {status:res.status >= 500 || res.status === 429 ? "failed" : "rejected",id:null} as const;
}

// ───────── Contenu ─────────
const TITLES: Record<string, string> = {
  negotiation_open: "Nouvelle offre",
  match: "Nouvelle correspondance",
  new_buyer: "Nouvel acheteur intéressé",
  sale_published: "Annonce publiée",
  match_seller: "Un acheteur est intéressé",
  match_buyer: "Annonce trouvée pour vous",
  contact_reply: "Un contact a répondu",
  deal_created: "Accord conclu",
  deal_payment_request: "Confirmez le paiement",
};

const plain = (s: string) =>
  s.replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim();

function safeRoute(raw: unknown): string | null {
  const v = String(raw ?? "").trim();
  return v.startsWith("/app/") && !v.startsWith("//") ? v : null;
}

function pushContent(n: any) {
  const p = n.payload || {};
  const smart = p.smart && typeof p.smart === "object" ? p.smart : {};
  const title = plain(String(smart.title || TITLES[n.notification_type] || "WAOUH")).slice(0, 60);
  const bodyRaw = String(smart.detail || smart.summary || p.text || "").trim();
  const body = plain(bodyRaw).slice(0, 140) || "Ouvrez WAOUH pour voir le détail.";
  const route = safeRoute(p.target_route) || safeRoute(smart.route) ||
    (n.conversation_id ? `/app/chat/${n.conversation_id}` : "/app/notifications");
  return { title, body, route };
}

async function countTokens(admin: any): Promise<number> {
  const { count } = await admin.from("device_tokens").select("id", { count: "exact", head: true });
  return count ?? 0;
}

// ───────── Tick ─────────
async function runTick(admin: any, limit: number) {
  const since = new Date(Date.now() - PUSH_MAX_AGE_MS).toISOString();

  // A worker crash after a provider call is ambiguous: never replay it silently.
  const {error: leaseError} = await admin.from("waouh_push_deliveries").update({status:"unknown",last_error:"worker_lease_expired",updated_at:new Date().toISOString()}).eq("status","sending").lt("lease_until",new Date().toISOString());
  if(leaseError) throw leaseError;
  const {error: expiryError} = await admin.from("waouh_notifications").update({push_completed_at:new Date().toISOString()}).is("push_completed_at",null).lt("sent_at",since);
  if(expiryError) throw expiryError;
  const { data: pending, error } = await admin.from("waouh_notifications")
    .select("id,user_id,notification_type,payload,conversation_id,sent_at,read_at,channel")
    .is("push_completed_at", null).is("read_at",null).or("delivery_status.is.null,delivery_status.in.(recorded,queued,delivered)").gte("sent_at", since).order("sent_at", { ascending: true }).limit(limit);
  if (error) throw error;
  if (!pending?.length) return { processed: 0, sent: 0 };

  const { account: sa, reason } = serviceAccountStatus();
  if (!sa) return { processed: 0, sent: 0, fcm: "not_configured", fcm_reason: reason, tokens: await countTokens(admin) };

  const waouhIds = [...new Set(pending.map((n: any) => n.user_id).filter(Boolean))];
  const { data: users, error: usersError } = await admin.from("waouh_users").select("id,auth_user_id").in("id", waouhIds);
  if (usersError) throw usersError;
  const authOf = new Map<string, string>((users || []).filter((u: any) => u.auth_user_id).map((u: any) => [u.id, u.auth_user_id]));
  const authIds = [...new Set(authOf.values())];
  if (!authIds.length) return { processed: 0, sent: 0 };

  const { data: tokens, error: tokensError } = await admin.from("device_tokens").select("id,user_id,fcm_token").in("user_id", authIds);
  if (tokensError) throw tokensError;
  const tokensByAuth = new Map<string, any[]>();
  for (const t of tokens || []) {
    const list = tokensByAuth.get(t.user_id) || [];
    list.push(t);
    tokensByAuth.set(t.user_id, list);
  }

  // Authentifier FCM avant de réserver des lignes. En cas d’échec OAuth,
  // le prochain tick peut reprendre les notifications encore récentes.
  if (tokensByAuth.size) await accessToken(sa);

  let sent = 0;
  for (const n of pending) {
    const authId = authOf.get(n.user_id);
    const list = authId ? tokensByAuth.get(authId) || [] : [];
    if (!list.length) continue; // No device is not a successful push.
    const c = pushContent(n);
    const data: Record<string,string> = {route:c.route,notification_id:String(n.id),type:String(n.notification_type||"")};
    if(n.payload?.journey_id) data.journey_id=String(n.payload.journey_id);
    for(const device of list) {
      const {data:claimed,error:claimError}=await admin.rpc("waouh_claim_push",{p_notification:n.id,p_device:device.id});
      if(claimError) throw claimError;
      if(!claimed) continue;
      let result: {status:string;id:string|null};
      try { result=await sendFcm(sa,device.fcm_token,{title:c.title,body:c.body,data}); }
      catch { result={status:"unknown",id:null}; } // Timeout may have reached FCM.
      const now=new Date().toISOString();
      const {error:writeError}=await admin.from("waouh_push_deliveries").update({status:result.status,provider_message_id:result.id,accepted_at:result.status==="accepted"?now:null,lease_until:null,next_attempt_at:result.status==="failed"?new Date(Date.now()+30000).toISOString():null,last_error:result.status==="accepted"?null:result.status,updated_at:now}).eq("notification_id",n.id).eq("device_token_id",device.id).eq("status","sending");
      if(writeError) throw writeError;
      if(result.status==="accepted") {
        sent++;
        const {error:sentError}=await admin.from("waouh_notifications").update({push_sent_at:now}).eq("id",n.id).is("push_sent_at",null);
        if(sentError) throw sentError;
      }
      if(result.status==="invalid") {
        const {error:tokenError}=await admin.from("device_tokens").delete().eq("id",device.id).eq("fcm_token",device.fcm_token);
        if(tokenError) throw tokenError;
      }
    }
    const {data:states,error:stateError}=await admin.from("waouh_push_deliveries").select("device_token_id,status,attempts").eq("notification_id",n.id);
    if(stateError) throw stateError;
    if(list.every(device=>states?.some((d:any)=>d.device_token_id===device.id && (['accepted','invalid','unknown','rejected'].includes(d.status) || d.status==='failed' && d.attempts>=3)))) {
      const {error:doneError}=await admin.from("waouh_notifications").update({push_completed_at:new Date().toISOString()}).eq("id",n.id);
      if(doneError) throw doneError;
    }
  }
  return {processed:pending.length,sent};
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const body: any = await req.json().catch(() => ({}));
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });

    // Contrôle de la clé FCM sans envoyer de notification : obtient un jeton OAuth puis fait une validation
    // à blanc (validate_only) vers un jeton factice. 400/404 sur le jeton = clé acceptée par Google.
    if (body?.action === "fcm_check") {
      if (!isServiceCaller(req, SERVICE_ROLE) && !(await isTickCaller(req, admin))) {
        return json({ ok: false, code: "service_role_required" }, 401);
      }
      const st = serviceAccountStatus();
      if (!st.account) return json({ ok: true, fcm: "not_configured", reason: st.reason });
      try {
        const bearer = await accessToken(st.account);
        const res = await fetch(`https://fcm.googleapis.com/v1/projects/${st.account.project_id}/messages:send`, {
          method: "POST",
          headers: { Authorization: `Bearer ${bearer}`, "Content-Type": "application/json" },
          body: JSON.stringify({ validate_only: true, message: { token: "waouh-fcm-check-invalid-token", notification: { title: "check", body: "check" } } }),
          signal: AbortSignal.timeout(10_000),
        });
        const err = await res.json().catch(() => ({}));
        return json({ ok: true, fcm: "oauth_ok", project_id: st.account.project_id, fcm_http: res.status, fcm_status: err?.error?.status ?? null, fcm_message: String(err?.error?.message ?? "").slice(0, 160) });
      } catch (e) {
        return json({ ok: true, fcm: "oauth_failed", reason: String((e as Error)?.message || e).slice(0, 120) });
      }
    }

    if (body?.action === "tick") {
      if (!isServiceCaller(req, SERVICE_ROLE) && !(await isTickCaller(req, admin))) {
        return json({ ok: false, code: "service_role_required" }, 401);
      }
      const limit = Math.min(100, Math.max(1, Number(body?.limit) || 50));
      return json({ ok: true, ...(await runTick(admin, limit)) });
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "unauthorized" }, 401);
    const supabase = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return json({ error: "unauthorized" }, 401);

    const { fcm_token, platform } = body;
    if (body?.action === "unregister") {
      if (!fcm_token) return json({ error: "fcm_token required" }, 400);
      await admin.from("device_tokens").delete().eq("user_id", user.id).eq("fcm_token", fcm_token);
      return json({ ok: true });
    }
    if (!fcm_token || !platform) return json({ error: "fcm_token and platform required" }, 400);

    // Un appareil n'appartient qu'à un compte : le jeton est retiré des autres comptes (changement d'utilisateur).
    await admin.from("device_tokens").delete().eq("fcm_token", fcm_token).neq("user_id", user.id);
    const { error } = await admin
      .from("device_tokens")
      .upsert({ user_id: user.id, fcm_token, platform, updated_at: new Date().toISOString() }, { onConflict: "user_id,fcm_token" });
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true });
  } catch (e) {
    return json({ error: String((e as Error).message) }, 500);
  }
});
