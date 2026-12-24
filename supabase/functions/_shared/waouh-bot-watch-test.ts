import { deepStrictEqual } from "node:assert";

const assertEquals = (actual: unknown, expected: unknown, message?: string) => message ? deepStrictEqual(actual, expected, message) : deepStrictEqual(actual, expected);
import { cityFromListing, isBareBotDelegation, isSearchNeed, keepsWatching, lastWatchNeed, priceLabel, startBotWatch } from "./waouh-bot-watch.ts";

Deno.test("Bot, occupe-t'en : toutes les formes réellement écrites sont comprises", () => {
  for (const t of ["Bot, occupe-t’en", "bot occupe t'en", "Bot occupe t en", "Occupe-toi en".replace("toi en", "t'en"), "ok bot, occupe-t'en !", "occupez-vous-en", "Préviens-moi", "Continue à chercher"]) {
    assertEquals(isBareBotDelegation(t), true, t);
  }
  for (const t of ["Je cherche un bic", "Bot contacte 3 vendeurs", "occupe-toi de mon frère", "oui", "Merci", "Je vends un sac"]) {
    assertEquals(isBareBotDelegation(t), false, t);
  }
});

Deno.test("Recherche réelle ou non : phrases relevées en production", () => {
  for (const t of ["Je cherche un service : électricien à Cotonou", "je cherche un bic", "Samsung S25", "Un livreur fiable", "Je cherche un appartement à cadjehoun", "Compresseur 50 L", "Je cherche à acheter tablette Lenovo à Cotonou"]) {
    assertEquals(isSearchNeed(t), true, t);
  }
  for (const t of ["Proposer un prix", "Je vends : Tablette lenovo\nPrix : 200000 FCFA", "Compare les trois meilleures options sur prix, confiance, distance et contact.", "Trouve-moi les meilleures offres autour de moi pour",
    "Trouve des acheteurs fiables pour ce que je veux vendre.", "Je cherche", "Continue à chercher de meilleures offres pour ce besoin.", "Je veux acheter. Aide-moi à préciser mon besoin puis cherche et compare", "Je veux créer une veille. Demande-moi le produit"]) {
    assertEquals(isSearchNeed(t), false, t);
  }
});

Deno.test("Le besoin confié est le dernier exprimé, achat ou vente", () => {
  assertEquals(lastWatchNeed([
    { direction: "out", text: "Rien ne correspond" }, { direction: "in", text: "Je cherche un service : plombier à Cotonou" }, { direction: "in", text: "Je cherche un bic" },
  ]), { mode: "buy", goal: "Je cherche un service : plombier à Cotonou" });
  assertEquals(lastWatchNeed([
    { direction: "out", text: "Annonce publiée", article_id: "a1", meta: { intent: "SELL" } }, { direction: "in", text: "Je vends : iPhone 12\nPrix : 193000 FCFA" },
  ]), { mode: "sell", goal: "iPhone 12", articleId: "a1" });
  assertEquals(lastWatchNeed([{ direction: "in", text: "Je vends : iPhone 12" }]), null);
  assertEquals(lastWatchNeed([{ direction: "in", text: "Bonjour" }, { direction: "in", text: "Merci" }]), null);
});

Deno.test("Ville de l'annonce et prix absent", () => {
  assertEquals(cityFromListing("Je vends : Tablette\nPrix : 200000 FCFA\nVille : Abomey-Calavi\nQuartier : Godomey"), "Abomey-Calavi");
  assertEquals(cityFromListing("Je vends une tablette à 20000"), null);
  assertEquals([priceLabel(0, (n) => `${n} F`), priceLabel(null, (n) => `${n} F`), priceLabel(500, (n) => `${n} F`)], ["Prix à demander", "Prix à demander", "500 F"]);
});

Deno.test("Une recherche vide reste ouverte jusqu'à l'échéance ; un mandat de contact n'est pas concerné", () => {
  const now = Date.parse("2026-12-24T10:00:00Z"), later = "2026-12-31T10:00:00Z";
  assertEquals(keepsWatching({ expires_at: later, metadata: { completion_goal: "recommendations" } }, 0, now), true);
  assertEquals(keepsWatching({ expires_at: later, metadata: { completion_goal: "recommendations" } }, 2, now), false);
  assertEquals(keepsWatching({ expires_at: "2026-12-20T10:00:00Z", metadata: { completion_goal: "recommendations" } }, 0, now), false);
  assertEquals(keepsWatching({ expires_at: later, metadata: { completion_goal: "agreement" } }, 0, now), false);
});

Deno.test("La veille créée n'autorise aucun contact", async () => {
  const rows: Record<string, any[]> = {};
  const chain: any = { select: () => chain, eq: () => chain, gt: () => chain, order: () => chain, limit: () => chain, maybeSingle: async () => ({ data: null, error: null }) };
  const sb = { from: (table: string) => ({ ...chain, insert: (row: any) => {
    (rows[table] ??= []).push(row);
    const done: any = Promise.resolve({ error: null });
    done.select = () => ({ single: async () => ({ data: { id: row.id }, error: null }) });
    return done;
  } }) };
  const watch = await startBotWatch(sb, { ownerId: "o1", need: { mode: "buy", goal: "plombier à Cotonou" }, city: "Cotonou", surface: "chat_bot_watch" });
  const mandate = rows.waouh_avatar_mandates[0], intent = rows.waouh_persistent_intents[0];
  assertEquals(watch, { id: mandate.id, existing: false });
  assertEquals(mandate.autonomy_mode, "assisted");
  for (const key of Object.keys(mandate).filter((k) => k.startsWith("allow_"))) assertEquals(mandate[key], false, key);
  assertEquals(mandate.metadata.completion_goal, "recommendations");
  assertEquals([intent.mandate_id, intent.owner_id, intent.mode], [mandate.id, "o1", "find_sellers"]);
});

Deno.test("Recherche vide : un seul message, mandat laissé actif ; résultat trouvé : mandat clôturé et annoncé", async () => {
  const { finishLegacySearch } = await import("./waouh-avatar-orchestrator.ts");
  const updates: any[] = [], notices: any[] = [];
  const sb = { from: (table: string) => {
    const chain: any = { select: () => chain, eq: () => chain, in: () => chain, not: () => chain, order: () => chain, limit: () => chain,
      maybeSingle: async () => ({ data: table === "waouh_users" ? { id: "u1", web_session_id: "s" } : { metadata: {} }, error: null }),
      then: (ok: any) => ok({ data: null, error: null }) };
    return { ...chain, select: () => chain,
      update: (row: any) => { updates.push([table, row]); return chain; },
      insert: async (row: any) => { notices.push(row); return { error: null }; } };
  } };
  const mandate = { id: "m1", owner_id: "o1", goal: "électricien à Cotonou", expires_at: new Date(Date.now() + 86400_000).toISOString(), metadata: { completion_goal: "recommendations", legacy_mission_id: "l1" } };
  await finishLegacySearch(sb, mandate, []);
  assertEquals(updates.some(([t]) => t === "waouh_avatar_mandates"), false);
  assertEquals(notices.map((n) => n.dedupe_key), ["search-watching:m1"]);
  await finishLegacySearch(sb, mandate, [{ fabric_id: "external:1", subject: "Électricien" }]);
  assertEquals(updates.find(([t]) => t === "waouh_avatar_mandates")?.[1].status, "completed");
  assertEquals(notices.at(-1).dedupe_key, "legacy-search:l1");
});
