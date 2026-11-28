import { ArrowRight, Check, Circle, Clock3 } from 'lucide-react';
import { roomFlow } from '../../../supabase/functions/_shared/waouh-room-flow';
import { roomGuideActions } from './WaouhDealGuidance';

type Flow = ReturnType<typeof roomFlow>;
type Guidance = NonNullable<Parameters<typeof roomFlow>[0]['guidance']> & {
  action_label?: string;
  detail?: string;
  alternatives?: { action: string; label: string }[];
};

export function WaouhRoomJourney({ flow, guide, busy, onAction, canReview }: {
  flow: Flow;
  guide?: Guidance | null;
  busy: boolean;
  onAction: (action: string) => void;
  canReview: boolean;
}) {
  const action = guide?.action;
  const showAction = !!action && roomGuideActions.has(action) && (action !== 'review' || canReview);
  return (
    <section className="wr-journey" aria-label="Suivi du parcours">
      <div className="wr-journey-line" aria-live="polite">
        <div><Check size={17} aria-hidden="true" /><span>Fait</span><p>{flow?.done ?? 'Échange ouvert'}</p></div>
        <div className="is-current"><Circle size={17} aria-hidden="true" /><span>{guide?.status === 'completed' ? 'Parcours terminé' : 'En cours'}</span>
          <div className="wr-guide-task" key={flow?.current}><h2>{flow?.current ?? 'Échange en cours'}</h2></div></div>
        {flow?.next && <div><Clock3 size={17} aria-hidden="true" /><span>Ensuite</span><p>{flow.next}</p></div>}
      </div>
      {flow?.actor && <span className="wr-journey-actor">{flow.actor}</span>}
      {guide?.detail && (guide.status === 'blocked' || action === 'payment_report' || action === 'resume_bot') &&
        <p className="wr-journey-note">{guide.detail}</p>}
      {showAction && <button className="wr-primary wr-guide-action" disabled={busy} onClick={() => onAction(action)}>
        {flow?.action_label ?? guide.action_label}<ArrowRight size={17} aria-hidden="true" />
      </button>}
      {guide?.alternatives?.some(item => roomGuideActions.has(item.action)) && <details className="wr-disclosure">
        <summary>Autres actions</summary>
        {guide.alternatives.filter(item => roomGuideActions.has(item.action)).map(item =>
          <button key={item.action} disabled={busy} onClick={() => onAction(item.action)}>{item.label}</button>)}
      </details>}
    </section>
  );
}
