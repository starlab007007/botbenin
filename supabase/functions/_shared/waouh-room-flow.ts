/** Read-only room presentation built from recorded activity and server guidance. */
type Step = { id: string; label: string; state: string };
type Event = { event_type: string; actor_kind?: string };

const activity: Record<string, string> = {
  open: 'Échange ouvert',
  adopt: 'Échange retrouvé',
  delegate: 'Mandat confié à Bot',
  bot_step: 'Message de Bot enregistré',
  guest_contacted: 'Invitation envoyée',
  propose: 'Proposition enregistrée',
  accept: 'Confirmation enregistrée',
  takeover: 'Reprise en main',
  pause: 'Bot mis en pause',
  resume_bot: 'Bot a repris',
  receipt: 'Remise confirmée',
  payment_report: 'Paiement déclaré',
  payment_receive: 'Paiement reçu',
  complete: 'Clôture enregistrée',
  application_prepare: 'Dossier préparé',
  application_submit: 'Dépôt enregistré',
  application_outcome: 'Réponse au dossier reçue',
};

const upcoming: Record<string, string> = {
  contact: 'Entrer en contact',
  negotiation: 'Préciser les conditions',
  agreement: 'Confirmer les conditions',
  fulfilment: 'Organiser la suite',
  closure: 'Clôturer l’échange',
  preparation: 'Préparer le dossier',
  submission: 'Transmettre le dossier',
  followup: 'Attendre la réponse',
};

const shortAction: Record<string, string> = {
  propose: 'Préparer une proposition',
  message: 'Écrire',
  invite: 'Préparer l’invitation',
};

const shortTitle: Record<string, string> = {
  propose: 'Une proposition à préparer',
  review: 'Les conditions sont prêtes',
  message: 'Préciser les conditions',
  invite: 'Inviter votre interlocuteur',
};

export function roomFlow(room: {
  guidance?: {
    schema?: string; status?: string; title?: string; actor_label?: string;
    action?: string | null; steps?: Step[];
  } | null;
  events?: Event[];
}) {
  const guide = room.guidance;
  if (guide?.schema !== 'waouh.room_guidance.v1') return null;
  const steps = guide.steps ?? [];
  const last = [...(room.events ?? [])].reverse().find(event => activity[event.event_type]);
  const currentIndex = steps.findIndex(step => step.state === 'current' || step.state === 'blocked');
  const next = steps.slice(currentIndex + 1).find(step => step.state === 'upcoming');
  const title = shortTitle[guide.action ?? ''] ?? guide.title ?? 'Échange en cours';
  return {
    schema: 'waouh.room_flow.v1',
    done: last ? activity[last.event_type] : 'Échange ouvert',
    current: title,
    actor: guide.actor_label === title ? '' : guide.actor_label ?? '',
    action_label: shortAction[guide.action ?? ''] ?? null,
    next: guide.status === 'active' && next ? upcoming[next.id] ?? next.label : null,
  };
}
