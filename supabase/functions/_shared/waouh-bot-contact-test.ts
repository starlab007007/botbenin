import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { askPriceMessage, catalogSellerAccount, ownerApprovalSummary, withoutOwnListings } from "./waouh-bot-contact.ts";

const tables: Record<string, any[]> = {
  waouh_users: [{ id: "u1", auth_user_id: "me" }, { id: "u2", auth_user_id: "other" }],
  waouh_partners: [{ id: "p1", user_id: "me" }, { id: "p2", user_id: "other" }],
  waouh_articles: [{ id: "a1", seller_id: "u1" }, { id: "a2", seller_id: "u2" }],
  waouh_unified_catalog: [
    { id: "c1", partner_id: "p1" }, { id: "c2", partner_id: "p2" },
    { id: "c3", source_ref_id: "a1" }, { id: "c4", promoted_article_id: "a2" },
  ],
};
const db = (fail = false) => ({
  from(name: string) {
    let rows = tables[name];
    const q: any = {
      select: () => q, order: () => q, limit: () => q,
      eq: (k: string, v: any) => (rows = rows.filter((r) => r[k] === v), q),
      in: (k: string, v: any[]) => (rows = rows.filter((r) => v.includes(r[k])), q),
      maybeSingle: () => Promise.resolve({ data: rows[0] ?? null, error: null }),
      then: (ok: any, ko: any) => Promise.resolve(fail ? { data: null, error: new Error("db") } : { data: rows, error: null }).then(ok, ko),
    };
    return q;
  },
});

Deno.test("Bot ne propose jamais à la personne ses propres annonces", async () => {
  const rows = ["article:a1", "article:a2", "catalog:c1", "catalog:c2", "catalog:c3", "catalog:c4"].map((fabric_id) => ({ fabric_id }));
  const kept = await withoutOwnListings(db(), "me", [...rows, { fabric_id: "buyer:x", evidence: { user_id: "u1" } }, { fabric_id: "external:y" }]);
  assertEquals(kept.map((r) => r.fabric_id), ["article:a2", "catalog:c2", "catalog:c4", "external:y"]);
});

Deno.test("une panne de lecture n'est pas prise pour une liste vide", async () => {
  let failed = false;
  try { await withoutOwnListings(db(true), "me", [{ fabric_id: "article:a1" }]); } catch { failed = true; }
  assertEquals(failed, true);
});

Deno.test("un droit manquant devient une question à la personne, pas un silence", () => {
  assertStringIncludes(ownerApprovalSummary("mediation_not_allowed", "Sac", "sell")!, "votre offre");
  assertStringIncludes(ownerApprovalSummary("price_unknown_approval", "Sac", "buy")!, "pas de prix");
  assertEquals(ownerApprovalSummary("person_contact_cooldown", "Sac", "buy"), null);
  assertStringIncludes(askPriceMessage("Sac"), "Ajoutez aussi le prix");
});

Deno.test("le vendeur d'une fiche partenaire est retrouvé par son compte", async () => {
  assertEquals((await catalogSellerAccount(db(), "c2"))?.id, "u2");
  assertEquals(await catalogSellerAccount(db(), "c4"), null);
});
