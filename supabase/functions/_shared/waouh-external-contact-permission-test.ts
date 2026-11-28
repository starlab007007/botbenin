import assert from "node:assert/strict";
import { consentAllows, contactPurposeFor, permitsExternalWhatsApp, permitsRoomWhatsApp, purposeFromPayload, roomGuestBasisAllowed } from "./waouh-external-contact-permission.ts";

Deno.test("prospection stays strict: explicit consent and verified reachability only", () => {
  const ok = { channel: "whatsapp", consent_state: "opt_in", contactability_level: "C3" };
  assert.equal(permitsExternalWhatsApp(ok), true);
  for (const state of ["public_business", "initiated", "unknown", "revoked"]) assert.equal(permitsExternalWhatsApp({ ...ok, consent_state: state }), false, state);
  assert.equal(permitsExternalWhatsApp({ ...ok, contactability_level: "C1" }), false);
});

Deno.test("a public listing stays discoverable but cannot authorize a first WAOUH WhatsApp message", () => {
  const contact = { channel: "whatsapp", consent_state: "public_business", contactability_level: "C1" };
  for (const consent_state of ["public_business", "initiated", "unknown", "revoked"]) {
    assert.equal(permitsExternalWhatsApp({ ...contact, consent_state }, "offer_request"), false, consent_state);
  }
  assert.equal(permitsExternalWhatsApp({ ...contact, consent_state: "opt_in" }, "offer_request"), true);
  assert.equal(permitsExternalWhatsApp({ ...contact, consent_state: "opt_in", channel: "phone" }, "offer_request"), false);
  assert.equal(permitsExternalWhatsApp({ ...contact, consent_state: "opt_in", contactability_level: "C0" }, "offer_request"), false);
});

Deno.test("purpose comes from the mandate and is strict when absent", () => {
  assert.equal(contactPurposeFor("buy"), "offer_request");
  assert.equal(contactPurposeFor("ask"), "offer_request");
  assert.equal(contactPurposeFor("sell"), "prospection");
  assert.equal(purposeFromPayload(undefined), "prospection");
  assert.equal(purposeFromPayload("anything"), "prospection");
  assert.equal(consentAllows("public_business"), false);
});

Deno.test("an opted-in external buyer passes the same live consent check as an opted-in seller", () => {
  const contact = { channel: "whatsapp", consent_state: "opt_in" };
  assert.equal(permitsRoomWhatsApp(contact), true);
  assert.equal(permitsRoomWhatsApp({ ...contact, channel: "phone" }), false);
  assert.equal(permitsRoomWhatsApp({ ...contact, channel: "phone", is_whatsapp_reachable: true }), true);
  assert.equal(permitsRoomWhatsApp({ ...contact, consent_state: "public_business" }), false);
  assert.equal(roomGuestBasisAllowed("initiated", true, "opt_in"), true);
  assert.equal(roomGuestBasisAllowed("partner", true, "partner_contract"), true);
  for (const state of ["unknown", "revoked", "public_business", "initiated", null]) {
    assert.equal(roomGuestBasisAllowed("partner", true, state), false, String(state));
  }
  assert.equal(roomGuestBasisAllowed("partner", false), true);
  for (const basis of ["listing_owner", "listing_contact", "public_business", "shared_link", "initiated", null]) {
    assert.equal(roomGuestBasisAllowed(basis, false), false, String(basis));
  }
});
