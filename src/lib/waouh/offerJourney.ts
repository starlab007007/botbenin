import type { GuidedKind } from './guidedAsk';
import type { MissionKind } from './guidedDiscovery';
export function offerJourney(kind: GuidedKind | undefined, entity: string): MissionKind {
  if (kind === 'vendre') return 'sale';
  if (entity === 'announcement' || kind === 'opportunite') return 'opportunity';
  if (kind === 'prestation') return 'project';
  if (entity === 'service' || kind === 'service') return 'service';
  return 'purchase';
}
export function journeyCopy(kind: MissionKind, guided?: GuidedKind) {
  if(kind==='sale') return {manual:'Contacter l’acheteur',bot:'Confier la vente',other:'Acheteurs',price:'Budget annoncé'};
  if(kind==='opportunity') return {manual:'Postuler dans WAOUH',bot:'Suivre l’opportunité',other:'Opportunités',price:'Conditions'};
  if(kind==='service') return {manual:'Demander un devis',bot:'Confier à Bot',other:'Services',price:'Tarif annoncé'};
  if(kind==='project') return {manual:'Discuter du projet',bot:'Confier à Bot',other:'Prestataires',price:'Devis annoncé'};
  if(guided==='trouver') return {manual:'Voir la piste',bot:'Confier à Bot',other:'Autres pistes',price:'Prix annoncé'};
  if(guided==='demander') return {manual:'Donner suite',bot:'Confier à Bot',other:'Réponses à la demande',price:'Montant annoncé'};
  return {manual:'Intéressé',bot:'Confier à Bot',other:'Autres offres',price:'Prix annoncé'};
}

export function journeyOutcomeCopy(kind?: GuidedKind) {
  switch (kind) {
    case "vendre": return { result: "Pistes d’acheteurs", empty: "Aucun acheteur correspondant pour le moment", next: "Activer la veille acheteurs" };
    case "trouver": return { result: "Pistes trouvées", empty: "Aucune piste assez proche", next: "Préciser ma recherche" };
    case "demander": return { result: "Réponses à votre demande", empty: "Aucune réponse pertinente pour le moment", next: "Préciser ma demande" };
    case "service": return { result: "Services repérés", empty: "Aucun service correspondant", next: "Préciser le service" };
    case "prestation": return { result: "Prestataires repérés", empty: "Aucun prestataire correspondant", next: "Préciser la prestation" };
    case "opportunite": return { result: "Opportunités repérées", empty: "Aucune opportunité ouverte et pertinente", next: "Préciser mes critères" };
    default: return { result: "Offres trouvées", empty: "Aucune offre assez proche", next: "Préciser ma demande" };
  }
}
