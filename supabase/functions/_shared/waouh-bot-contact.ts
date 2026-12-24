// Ce qui doit se passer quand Bot trouve une bonne piste mais ne peut pas la contacter tout de suite.
//
// Bot n'élargit jamais lui-même son mandat : il demande l'accord de la personne, piste par piste.

type Row = Record<string, any>;

/** Canaux de publication internes : l'auteur a un compte WAOUH et se contacte dans l'application. */
export const INTERNAL_SOURCES = ["waouh_app", "whatsapp", "partner", "status"];

/** Motifs d'arrêt que la personne peut lever elle-même en donnant son accord. */
export function ownerApprovalSummary(reason: unknown, subject: unknown, mode: unknown): string | null {
  const name = String(subject ?? "").trim().slice(0, 90) || "cette piste";
  if (reason === "mediation_not_allowed") {
    return mode === "sell"
      ? `Autoriser Bot à proposer votre offre à la personne qui cherche « ${name} » ?`
      : `Autoriser Bot à contacter le vendeur de « ${name} » ?`;
  }
  if (reason === "price_unknown_approval") {
    return `« ${name} » n’a pas de prix affiché. Autoriser Bot à le demander au vendeur ?`;
  }
  return null;
}

/** Message au vendeur d'une annonce sans prix : la mise en relation attend son accord et son prix. */
export function askPriceMessage(subject: unknown): string {
  const name = String(subject ?? "").trim().slice(0, 90) || "votre annonce";
  return `Un acheteur s’intéresse à « ${name} », mais votre annonce n’indique pas de prix. Acceptez-vous la mise en relation ? Ajoutez aussi le prix à votre annonce pour ouvrir la discussion.`;
}

const idOf = (row: Row, prefix: string) => {
  const key = String(row.fabric_id ?? row.id ?? "");
  return key.startsWith(prefix) ? key.slice(prefix.length) : null;
};

/** Retire les annonces de la personne elle-même : Bot ne lui propose pas ses propres articles. */
export async function withoutOwnListings<T extends Row>(sb: any, ownerId: string, rows: T[]): Promise<T[]> {
  if (!rows.length) return rows;
  const read = async (query: any) => {
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as Row[];
  };
  const mine = new Set((await read(sb.from("waouh_users").select("id").eq("auth_user_id", ownerId))).map((u) => String(u.id)));
  const catalogIds = rows.map((row) => idOf(row, "catalog:")).filter(Boolean) as string[];
  const catalog = catalogIds.length
    ? await read(sb.from("waouh_unified_catalog").select("id,partner_id,source_ref_id,promoted_article_id").in("id", catalogIds)) : [];
  const partnerIds = [...new Set(catalog.map((c) => c.partner_id).filter(Boolean))];
  const myPartners = new Set((partnerIds.length
    ? await read(sb.from("waouh_partners").select("id").in("id", partnerIds).eq("user_id", ownerId)) : []).map((p) => String(p.id)));
  const articleIds = [...new Set([
    ...rows.map((row) => idOf(row, "article:")),
    ...catalog.flatMap((c) => [c.source_ref_id, c.promoted_article_id]),
  ].filter(Boolean))] as string[];
  const myArticles = new Set((articleIds.length && mine.size
    ? await read(sb.from("waouh_articles").select("id").in("id", articleIds).in("seller_id", [...mine])) : []).map((a) => String(a.id)));
  const myCatalog = new Set(catalog.filter((c) => myPartners.has(String(c.partner_id)) ||
    myArticles.has(String(c.source_ref_id)) || myArticles.has(String(c.promoted_article_id))).map((c) => String(c.id)));

  return rows.filter((row) => {
    const evidence = row.evidence && typeof row.evidence === "object" ? row.evidence : {};
    if ([evidence.seller_id, evidence.user_id].some((id) => id && mine.has(String(id)))) return false;
    if (myArticles.has(String(idOf(row, "article:")))) return false;
    return !myCatalog.has(String(idOf(row, "catalog:")));
  });
}

/** Compte WAOUH du partenaire qui a publié une fiche du catalogue, s'il en a un. */
export async function catalogSellerAccount(sb: any, catalogId: string): Promise<Row | null> {
  const { data: entry } = await sb.from("waouh_unified_catalog").select("partner_id").eq("id", catalogId).maybeSingle();
  if (!entry?.partner_id) return null;
  const { data: partner } = await sb.from("waouh_partners").select("user_id").eq("id", entry.partner_id).maybeSingle();
  if (!partner?.user_id) return null;
  const { data: account } = await sb.from("waouh_users").select("id,auth_user_id,display_name,web_session_id,phone_number")
    .eq("auth_user_id", partner.user_id).order("created_at", { ascending: true }).limit(1).maybeSingle();
  return account ?? null;
}
