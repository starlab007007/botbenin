import { ArrowRight, Check, Clock3 } from 'lucide-react';
import { roomFlow } from '../../../supabase/functions/_shared/waouh-room-flow';
import { roomGuideActions } from './WaouhDealGuidance';

type Flow = ReturnType<typeof roomFlow>;
type Guidance = NonNullable<Parameters<typeof roomFlow>[0]['guidance']> & {
  action_label?: string;
  detail?: string;
  alternatives?: { action: string; label: string }[];
};

export function WaouhRoomJourney({ flow, guide, busy, onAction, canReview, nextAt }: {
  flow: Flow;
  guide?: Guidance | null;
  busy: boolean;
  nextAt?: string | null;
  onAction: (action: string) => void;
  canReview: boolean;
}) {
  const action = guide?.action;
  const complete = guide?.status === 'completed';
  const showAction = !!action && roomGuideActions.has(action) && (action !== 'review' || canReview);
  const alternatives = guide?.alternatives?.filter(item => roomGuideActions.has(item.action)) ?? [];
  const showDetails = !complete && !!(flow?.done || alternatives.length);
  const title = flow?.current ?? 'Échange en cours';
  return (
    <section className={complete ? 'wr-journey wr-journey-complete' : 'wr-journey'} aria-label="Suivi du parcours">
      <div className="wr-journey-heading" aria-live="polite">
        {complete ? <Check size={22} aria-hidden="true" /> : !showAction && <Clock3 size={19} aria-hidden="true" />}
        <div className="wr-guide-task" key={title}><h2>{complete ? 'Échange clôturé' : title}</h2></div>
        {!complete && flow?.actor && flow.actor !== title && <span className="wr-journey-actor">{flow.actor}</span>}
      </div>
      {action === 'payment_report' && <p className="wr-journey-note">Déclaration uniquement.</p>}
      {guide?.detail && (guide.status === 'blocked' || action === 'resume_bot') &&
        <p className="wr-journey-note">{guide.detail}</p>}
      {showAction && <button className={complete ? 'wr-quiet wr-journey-rating' : 'wr-primary wr-guide-action'} disabled={busy} onClick={() => onAction(action)}>
        {flow?.action_label ?? guide.action_label}{!complete && <ArrowRight size={17} aria-hidden="true" />}
      </button>}
      {!complete && flow?.next && <p className="wr-journey-note"><b>Ensuite</b> · {flow.next}</p>}
      {!complete && nextAt && <p className="wr-journey-note"><b>Prochain passage de Bot</b> · {nextAt}</p>}
      {showDetails && <details className="wr-journey-progress">
        <summary>Suivi{alternatives.length > 0 ? ' et options' : ''}</summary>
        {flow?.done && <p><b>Fait</b> · {flow.done}</p>}
        {alternatives.map(item =>
          <button key={item.action} disabled={busy} onClick={() => onAction(item.action)}>{item.label}</button>)}
      </details>}
    </section>
  );
}
