import {supabase} from '@/integrations/supabase/client';
export type DealRoom=Record<string,any>;
const ROOM_ERRORS:Record<string,string>={
 sale_article_required:'Choisissez votre article à vendre avant d’ouvrir cet échange.',
 existing_thread:'Un échange est déjà en cours avec ce vendeur. Retrouvez-le dans vos discussions.',
 own_offer:'Cette piste vous appartient.',
 application_dossier_required:'Présentez votre candidature en quelques lignes (30 caractères minimum).',
delivery_address_required:'Indiquez l’adresse de livraison.',link_unavailable:'Le lien n’est pas disponible pour cet échange.',application_not_submitted:'Le dossier doit d’abord être transmis.',application_outcome_recorded:'Votre réponse à ce dossier est déjà enregistrée.',invalid_outcome:'Choisissez si le dossier est retenu ou non.',invalid_outcome_note:'La note doit contenir entre 3 et 500 caractères.',agreement_already_confirmed:'L’accord est déjà confirmé. En cas de souci, utilisez « Signaler un problème ».',authentication_required:'Reconnectez-vous pour retrouver cet échange.',offer_not_found:'Cette offre n’est plus accessible. Reprenez la recherche.',article_unavailable:'Cette offre n’est plus disponible.',invalid_amount:'Indiquez un montant supérieur à zéro.',article_reserved:'Cet article vient d’être réservé par un autre acheteur. Choisissez une autre offre.',mandate_expired:'Le mandat est arrivé à échéance. Définissez un nouveau mandat.',invalid_hours:'Vérifiez les horaires du mandat.',invalid_limits:'Choisissez une durée de 1 à 168 heures et au maximum 2 relances.',complete_quantity_and_payment:'Précisez la quantité et le paiement convenu.',module_unavailable:'Ce module est actuellement indisponible.',takeover_required:'Reprenez la main avant d’écrire ou de proposer.',offer_version_changed:'Les conditions ont changé. Relisez la nouvelle version.',mandate_revision_changed:'Le mandat a changé. Actualisez.',initial_offer_outside_budget:'L’offre de départ doit respecter votre plafond.',forbidden:'Cet échange est privé.',quote_in_xof_required:'Cette offre n’est pas dans un format compatible pour l’instant.',legacy_room_requires_reconciliation:'Un échange historique existe déjà. Sa liaison doit être vérifiée avant de continuer.',invitation_unavailable:'Ce lien n’est plus valide. Répondez directement au message reçu pour obtenir un nouveau lien.',contact_unavailable:'Ce vendeur ne peut pas être joint pour le moment. Choisissez une autre offre.'};
/** Traduit un code d’erreur interne du Deal Room en message générique, sans jamais exposer le code brut. */
export const roomErrorText=(e:unknown):string=>ROOM_ERRORS[(e as Error)?.message]||'Cette action n’a pas pu être confirmée. Actualisez puis réessayez.';
/** Une négociation est déjà commencée avec ce vendeur : on la reprend au lieu d'en ouvrir une seconde. */
export class ExistingThreadError extends Error{constructor(readonly thread:Record<string,unknown>){super('existing_thread');}}
export async function roomCall(action:string,payload:Record<string,unknown>={}):Promise<DealRoom>{
 const {data:{session}}=await supabase.auth.getSession();if(!session)throw new Error('Connectez-vous pour ouvrir cet échange.');
 const body={...payload};const read=['get','events','list','delivery'].includes(action);
 const key=`waouh.room.request:${session.user.id}:${action}:${JSON.stringify(payload)}`;
 if(!read){body.request_id=localStorage.getItem(key)||crypto.randomUUID();localStorage.setItem(key,String(body.request_id));}
 const {data,error}=await supabase.functions.invoke('waouh-deal-room',{body:{action,payload:body},headers:{Authorization:`Bearer ${session.access_token}`}});
 if((await supabase.auth.getSession()).data.session?.user.id!==session.user.id)throw new Error('Votre compte a changé.');
 if(error||!data?.ok){let detail=data;try{detail=(await error?.context?.clone().json())||detail;}catch{/* keep current error */}
  if(detail?.error==='existing_thread'&&detail.thread?.thread_id){localStorage.removeItem(key);throw new ExistingThreadError(detail.thread);}
  throw new Error(detail?.error||'Action non confirmée. Réessayez.');}
 if(!read)localStorage.removeItem(key);return data.data;
}
/** Échange ouvert depuis un lien reçu par WhatsApp, sans compte : le lien suffit et ne donne accès qu’à cet échange. */
export async function guestRoomCall(token:string,action:string,payload:Record<string,unknown>={}):Promise<DealRoom>{
 const body:Record<string,unknown>={...payload};
 if(!['get','stop'].includes(action))body.request_id=crypto.randomUUID();
 const {data,error}=await supabase.functions.invoke('waouh-deal-room',{body:{guest_token:token,action,payload:body}});
 if(error||!data?.ok){let code=data?.error;try{code=(await (error as any)?.context?.clone().json())?.error||code;}catch{/* keep current error */}throw new Error(code||'request_failed');}
 return data.data;
}

/** Cadence de rafraîchissement : rapide quand Bot ou un livreur agit, lente quand tout est calme. */
export function pollDelay(room:DealRoom|null):number{
 if(!room)return 10000;
 const status=room.agreement?.status;
 if(room.closed||status==='completed')return 60000;
 if(status==='accepted'&&room.agreement?.terms?.delivery_mode==='delivery'&&room.delivery?.status!=='delivered')return 5000;
 if(status==='proposed')return 3000;
 if(room.control_mode==='bot'&&status!=='accepted')return 3000;
 return 10000;
}
