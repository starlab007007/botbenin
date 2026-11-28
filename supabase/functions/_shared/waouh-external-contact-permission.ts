type WhatsAppContact = {
  channel?: string | null;
  consent_state?: string | null;
  contactability_level?: string | null;
};

/** Purpose stays attached to the invitation. First WhatsApp outreach requires permission
 * to receive messages from WAOUH. A public listing is used as a discovery source. */
export type ContactPurpose = "offer_request" | "prospection";

const OUTREACH_CONSENT = new Set(["opt_in", "partner_contract"]);

export function contactPurposeFor(mode: string | null | undefined): ContactPurpose {
  return mode === "sell" ? "prospection" : "offer_request";
}

export function purposeFromPayload(value: unknown): ContactPurpose {
  return value === "offer_request" ? "offer_request" : "prospection";
}

/** L'état de consentement d'un contact autorise-t-il un premier message pour cet objet ? */
export function consentAllows(state: string | null | undefined): boolean {
  return OUTREACH_CONSENT.has(String(state ?? ""));
}

/** Permission for a first external WAOUH message, separate from reachability. Strict by default. */
export function permitsExternalWhatsApp(contact: WhatsAppContact | null | undefined, purpose: ContactPurpose = "prospection"): boolean {
  if (contact?.channel !== "whatsapp" || !consentAllows(contact.consent_state)) return false;
  const levels = purpose === "offer_request" ? ["C1", "C2", "C3", "C4", "C5"] : ["C3", "C4", "C5"];
  return levels.includes(contact.contactability_level ?? "");
}

/** Check the live record for a linked contact. Partner catalogue rows have their own recorded relationship. */
export function roomGuestBasisAllowed(
  basis: string | null | undefined,
  linkedContact: boolean,
  consentState?: string | null,
): boolean {
  return linkedContact ? consentAllows(consentState) : basis === "partner";
}

/** A known phone is eligible only if its WhatsApp channel was actually verified. */
export function permitsRoomWhatsApp(contact: WhatsAppContact & { is_whatsapp_reachable?: boolean | null }): boolean {
  return consentAllows(contact.consent_state) &&
    (contact.channel === "whatsapp" || (contact.channel === "phone" && contact.is_whatsapp_reachable === true));
}
