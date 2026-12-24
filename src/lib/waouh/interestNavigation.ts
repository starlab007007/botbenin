import type { NexusDiscoveryResult } from './nexus';
import { LegacyInterestError } from './legacyInterest';
import { supabase } from '@/integrations/supabase/client';

type Offer = Pick<NexusDiscoveryResult, 'fabric_id'>;
const ROOM_OFFER = /^(article|catalog|external|radar|legacy_external):[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

/** Deal Room guidée d'une offre, dans le Chat. */
export const interestRoomPath = (fabricId: string): string => `/app/chat?${new URLSearchParams({ fabric_id: fabricId, unified: '1' })}`;

/**
 * « Intéressé » ouvre toujours la Deal Room guidée, avec ou sans prix affiché. Aucune offre ne part sans confirmation.
 * Le serveur renvoie l'échange existant quand une négociation est déjà commencée avec ce vendeur.
 */
export async function openInterestedDiscussion(item: Offer, navigate: (path: string) => void, isCurrent: () => boolean = () => true): Promise<void> {
  const owner = (await supabase.auth.getSession()).data.session?.user.id;
  if (!owner || !owner.trim()) throw new LegacyInterestError('Connectez-vous pour ouvrir cet échange.');
  if (!ROOM_OFFER.test(item.fabric_id ?? '')) throw new LegacyInterestError('Cet échange n’a pas pu être ouvert. Réessayez.');
  if (isCurrent()) navigate(interestRoomPath(item.fabric_id));
}

const INTEREST_TEXT = /^(?:(?:je\s+suis|oui)\s+)?int[eé]r+ess?[eé]e?r?(?:\s*(?:n[°o]\s*)?(\d{1,2}))?\s*[.!]?$/i;
type Card = { index?: number | null; id?: string | null; fabric_id?: string | null; article_id?: string | null; catalog_id?: string | null; source?: string | null };

/** Référence de l'offre visée par une carte de résultat ou un bouton. */
export function cardFabricId(card: Card | null | undefined): string | null {
  if (!card) return null;
  if (ROOM_OFFER.test(card.fabric_id ?? '')) return card.fabric_id!;
  const source = String(card.source ?? 'waouh').toLowerCase();
  if (UUID.test(card.catalog_id ?? '')) return `catalog:${card.catalog_id}`;
  if (UUID.test(card.article_id ?? '')) return `article:${card.article_id}`;
  if (!UUID.test(card.id ?? '')) return null;
  if (source === 'partner' || source === 'catalog') return `catalog:${card.id}`;
  return ['waouh', 'waouh_app', 'chat', 'status'].includes(source) ? `article:${card.id}` : null;
}

/** Le message est un « intéressé » écrit à la main, avec ou sans numéro. */
export const isTypedInterest = (text: string): boolean => INTEREST_TEXT.test(text.trim());

/** « intéressé 2 » écrit dans le chat : la deuxième offre affichée. Null si le message ne désigne aucune offre connue. */
export function typedInterest(text: string, cards: Card[]): string | null {
  const match = INTEREST_TEXT.exec(text.trim());
  if (!match || !cards.length) return null;
  const wanted = match[1] ? Number(match[1]) : cards.length === 1 ? 1 : 0;
  return wanted ? cardFabricId(cards.find((card) => Number(card.index) === wanted) ?? cards[wanted - 1]) : null;
}
