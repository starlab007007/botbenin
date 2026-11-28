import { hashPhone, sha256Hex } from "./waouh-tel/crypto.ts";
import { normalizeE164 } from "./waouh-tel/phone.ts";
import { WHATSAPP_COMMERCE_OPT_IN } from "./waouh-whatsapp-copy.ts";

export function whatsappPreference(text: string): "opt_in" | "revoked" | null {
  const command = text.trim().toUpperCase().replace(/’/g, "'").replace(/\s+/g, " ");
  if (command === WHATSAPP_COMMERCE_OPT_IN.toUpperCase().replace(/’/g, "'")) return "opt_in";
  return /^STOP(?:[.!]| WAOUH)?$/.test(command) ? "revoked" : null;
}

export function whatsappPreferenceHash(phone: string) {
  const normalized = normalizeE164(phone.startsWith("+") ? phone : `+${phone}`);
  return normalized ? hashPhone(normalized) : null;
}

export async function recordWhatsAppPreference(db: any, phone: string, messageId: string, state: "opt_in" | "revoked") {
  const phoneHash = await whatsappPreferenceHash(phone);
  if (!phoneHash || !messageId) throw new Error("whatsapp_preference_sender_unverified");
  const { data, error } = await db.rpc("waouh_record_whatsapp_preference", {
    p_phone_hash: phoneHash,
    p_message_hash: await sha256Hex(messageId),
    p_state: state,
  });
  if (error) throw new Error("whatsapp_preference_storage_failed");
  return data;
}
