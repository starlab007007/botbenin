import { keepsWatching } from './waouh-bot-watch.ts';
import {modulePolicyAllowed} from './waouh-module-policy.ts';
import {avatarAccountPaused} from "./waouh-automatic-mission.ts";
import { autonomyWindowOpen } from "./waouh-avatar-autonomy-settings.ts";
// deno-lint-ignore-file no-explicit-any
import { openBuyerDeal } from './waouh-deal-open.ts';
import { planAvatarNegotiation, journeyReplyToken } from './waouh-avatar-lifecycle.ts';
import { CENTRAL_WAHA_SESSION } from './waouh-central-whatsapp.ts';
import { planAvatarNegotiationStart, dispatchAvatarNegotiationStart } from './waouh-avatar-negotiation-start.ts';

async function startInitialNegotiation(sb: any, mandate: any, journey: any, approval?: any) {
  if (!journey.thread_id || !journey.article_id) return;
  // Reconcile a dispatch whose response was lost before the Journey was saved.
  const { data: existing, error: lookupError } = await sb.from('waouh_negotiations').select('id')
    .eq('thread_id', journey.thread_id).in('state', ['proposed', 'countered']).limit(1).maybeSingle();
  if (lookupError) throw lookupError;
  if (existing) {
    const saved = await sb.from('waouh_opportunity_journeys').update({ negotiation_id: existing.id }).eq('id', journey.id);
    if (saved.error) throw saved.error;
    return;
  }
  const { data: article, error: articleError } = await sb.from('waouh_articles').select('price').eq('id', journey.article_id).maybeSingle();
  if (articleError || !article) throw articleError ?? new Error('initial_article_missing');
  const plan = planAvatarNegotiationStart(mandate, journey, article.price, !!approval);
  if (plan.kind === 'wait') return;
  if (plan.kind === 'approval') {
    const proposed = planAvatarNegotiationStart(mandate, journey, article.price, true);
    if (proposed.kind === 'wait' || proposed.kind === 'approval') return;
    await requestAvatarApproval(sb, mandate, journey, 'negotiate_offer', `initial:${journey.id}:${proposed.kind}:${proposed.kind === 'offer' ? proposed.amount : 'quote'}`,
      proposed.kind === 'offer' ? `Autoriser Bot à proposer ${proposed.amount} FCFA ?` : 'Autoriser Bot à demander le prix et les conditions dans cet échange ?',
      { initial_negotiation: true, initial_kind: proposed.kind, initial_amount: proposed.kind === 'offer' ? proposed.amount : null });
    return;
  }
  if (approval && (approval.context.initial_kind !== plan.kind ||
      (plan.kind === 'offer' && approval.context.initial_amount !== plan.amount))) throw new Error('offer_changed_reapproval_required');
  const { data: actor, error: actorError } = await sb.from('waouh_users').select('id').eq('auth_user_id', mandate.owner_id).order('created_at').limit(1).maybeSingle();
  if (actorError || !actor) throw actorError ?? new Error('avatar_owner_identity_missing');
  const result = await dispatchAvatarNegotiationStart(journey, plan, async (body) => {
    const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/waouh-commerce-action`, {
      method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, actor_user_id: actor.id }), signal: AbortSignal.timeout(15000),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(`initial_negotiation_dispatch_failed:${response.status}`);
    return data;
  });
  const saved = await sb.from('waouh_opportunity_journeys').update({
    negotiation_id: result.negotiation_id ?? null,
    metadata: { ...journey.metadata, initial_negotiation_sent: true },
    last_action: plan.kind === 'offer' ? 'initial_offer_sent' : 'initial_quote_requested',
    next_action: 'Attendre la réponse du contact', next_best_action: 'WAIT_REPLY',
    last_message: plan.kind === 'offer' ? `Bot a proposé ${plan.amount} FCFA dans votre budget. Réponse attendue.` : 'Bot a demandé le prix et les conditions. Réponse attendue.',
    last_activity_at: new Date().toISOString(),
  }).eq('id', journey.id);
  if (saved.error) throw saved.error;
}

export async function avatarNotice(sb: any, ownerId: string, key: string, text: string, context: any = {}) {
  if(context.mandate_id){
    const {data:noticeMandate}=await sb.from('waouh_avatar_mandates').select('metadata').eq('id',context.mandate_id).eq('owner_id',ownerId).maybeSingle();
    const rules=noticeMandate?.metadata?.autonomy_settings;
    const critical=/approval|agreed|complete|expired|failed|no-reply/.test(key);
    if(rules&&!critical&&(rules.digest_only===true||(/reply|response/.test(key)&&rules.notify_reply===false)||(/results|offer|price|search/.test(key)&&rules.notify_offer===false)))return;
  }
  const { data: user } = await sb.from('waouh_users').select('id,web_session_id')
    .eq('auth_user_id', ownerId).order('created_at').limit(1).maybeSingle();
  if (!user) return;
  const { error } = await sb.from('waouh_notifications').insert({
    user_id: user.id, web_session_id: user.web_session_id, notification_type: 'avatar_mission_progress',
    article_id: context.article_id ?? null, thread_id: context.thread_id ?? null,
    channel: 'waouh_app', photos: [], delivery_status: 'delivered', delivered_at: new Date().toISOString(),
    dedupe_key: key, payload: { text, ...context, actions: [{ id: context.thread_id ? `ouvrir-deal-room:${context.thread_id}` : 'open-missions',
      label: context.thread_id ? 'Continuer dans la Deal Room' : 'Voir ma mission', kind: 'navigate', route: context.thread_id ? '/app/chat/waouh' : '/app/missions' }] },
  });
  if (error && error.code !== '23505') throw error;
  // A WhatsApp-started mandate explicitly chooses this channel for its progress.
  if (context.mandate_id) {
    const { data: mandate } = await sb.from('waouh_avatar_mandates').select('metadata').eq('id', context.mandate_id).eq('owner_id',ownerId).maybeSingle();
    if (mandate?.metadata?.origin_surface === 'whatsapp_avatar') {
      const { data: recipient } = await sb.from('waouh_users').select('id,phone_number').eq('auth_user_id',ownerId).not('phone_number','is',null).order('created_at').limit(1).maybeSingle();
      if (recipient?.phone_number) {
        const reference = context.journey_id || context.id;
        const suffix = reference ? `\nSUIVI ${journeyReplyToken(reference)} · STOP ${journeyReplyToken(reference)}` : '\nEnvoyez « mes missions » pour le suivi.';
        const { error: queued } = await sb.rpc('waouh_enqueue_outbound_v2', { p_to_phone: recipient.phone_number.replace(/\D/g,''),
          p_to_user_id: recipient.id, p_template:'avatar_mission_progress',
          p_payload:{text:text.slice(0,1000)+suffix,waha_session:CENTRAL_WAHA_SESSION,journey_id:reference},
          p_channel:'whatsapp',p_web_session_id:null,p_image_url:null,p_dedupe_key:`avatar-wa:${key}`,p_event_type:'avatar_mission_progress' });
        if (queued) throw queued;
      }
    }
  }
}

export async function requestAvatarApproval(sb: any, mandate: any, journey: any, action: string, key: string, summary: string, extra: any = {}) {
  const context = { operation: 'avatar.lifecycle', avatar_action_key: key, mandate_id: mandate.id,
    journey_id: journey.id, fabric_id: journey.fabric_id, article_id: journey.article_id, thread_id: journey.thread_id, ...extra };
  const { data: existing } = await sb.from('waouh_agent_approvals').select('id,status').contains('context', { avatar_action_key: key }).maybeSingle();
  if (existing) return existing;
  const { data, error } = await sb.from('waouh_agent_approvals').insert({ owner_id: mandate.owner_id,
    action_type: action, action_summary: summary, context, status: 'pending',
    expires_at: new Date(Math.min(Date.parse(mandate.expires_at), Date.now() + 24 * 3600000)).toISOString(),
  }).select('id,status').single();
  if (error) { if (error.code === '23505') return null; throw error; }
  await avatarNotice(sb, mandate.owner_id, `avatar-approval:${key}`, summary, { ...context, approval_id: data.id });
  await sb.from('waouh_opportunity_journeys').update({ next_best_action: 'REQUEST_APPROVAL',
    last_action: 'owner_approval_requested', next_action: 'Valider dans Missions', last_message: summary,
  }).eq('id', journey.id);
  return data;
}

async function callNegotiation(sb: any, mandate: any, journey: any, text: string, approvalId?: string) {
  const { data: actor } = await sb.from('waouh_users').select('id').eq('auth_user_id', mandate.owner_id).order('created_at').limit(1).maybeSingle();
  if (!actor) throw new Error('avatar_owner_identity_missing');
  const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/waouh-negotiation-router`, {
    method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: actor.id, thread_id: journey.thread_id, negotiation_id: journey.negotiation_id, text, avatar_approval_id: approvalId }),
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json();
  if (!response.ok || result.ok === false || result.error) throw new Error(`negotiation_transition_failed:${response.status}`);
  return result;
}

export async function reconcileAvatarApprovals(sb: any, limit = 20, approvalId?: string) {
  let approvalQuery = sb.from('waouh_agent_approvals').select('*')
    .in('status', ['approved', 'rejected']).in('context->>operation', ['avatar.lifecycle', 'nexus.internal_blind_message', 'nexus.blind_message', 'opportunity_os.internal_mediated_contact']).is('context->lifecycle_processed_at', null).order('decided_at').limit(200);
  if (approvalId) approvalQuery = approvalQuery.eq('id', approvalId);
  const { data: approvals, error } = await approvalQuery;
  if (error) throw error;
  let processed = 0;
  for (const approval of approvals ?? []) {
    const c = approval.context ?? {};
    if (c.lifecycle_processed_at || processed >= limit || (c.lifecycle_retry_at && Date.parse(c.lifecycle_retry_at) > Date.now())) continue;
    if (!['avatar.lifecycle', 'nexus.internal_blind_message', 'nexus.blind_message', 'opportunity_os.internal_mediated_contact'].includes(c.operation)) continue;
    try {
      let query = sb.from('waouh_opportunity_journeys').select('*');
      query = c.journey_id ? query.eq('id', c.journey_id) : query.eq('owner_id', c.from_auth_user).eq('fabric_id', c.fabric_id ?? `external:${c.signal_id}`);
      if (!c.journey_id) query = c.mandate_id ? query.eq('mandate_id', c.mandate_id) : query.is('mandate_id', null);
      let { data: journey } = await query.order('updated_at', { ascending: false }).limit(1).maybeSingle();
      if (!journey && c.operation === 'nexus.internal_blind_message' && c.from_auth_user && c.fabric_id) {
        const created = await sb.from('waouh_opportunity_journeys').insert({ owner_id: c.from_auth_user,
          fabric_id: c.fabric_id, mode: ['BUY','RFQ'].includes(c.intent) ? 'sell' : 'buy', stage: 'contact_ready',
          subject: c.subject || 'Mise en relation acceptée', article_id: c.fabric_id.startsWith('article:') ? c.fabric_id.slice(8) : null,
          metadata: { recovered_from_approval: approval.id },
        }).select('*').single();
        if (created.error) throw created.error;
        journey = created.data;
      }
      if (!journey) throw new Error('approval_journey_missing');
      if (['completed', 'cancelled'].includes(journey.stage)) {
        await sb.from('waouh_agent_approvals').update({ context: { ...c, lifecycle_processed_at: new Date().toISOString(), lifecycle_outcome: 'journey_closed' } }).eq('id', approval.id);
        continue;
      }
      let outcome = 'rejected';
      if (approval.status === 'rejected') {
        if (approval.action_type === 'send_message') await sb.from('waouh_opportunity_journeys').update({ stage: 'cancelled', last_action: 'contact_declined', last_message: 'Mise en relation refusée.', completed_at: new Date().toISOString() }).eq('id', journey.id);
      } else if (c.operation === 'avatar.lifecycle') {
        const { data: mandate } = await sb.from('waouh_avatar_mandates').select('*').eq('id', c.mandate_id).eq('owner_id', approval.owner_id).maybeSingle();
        if (!mandate || mandate.status !== 'active' || Date.parse(mandate.expires_at) <= Date.now()) throw new Error('approval_mandate_inactive');
        if (c.initial_negotiation && approval.action_type === 'negotiate_offer') {
          if (!autonomyWindowOpen(mandate) || await avatarAccountPaused(sb, mandate.owner_id)) continue;
          await startInitialNegotiation(sb, mandate, journey, approval);
          outcome = 'initial_negotiation_started';
        } else if (approval.action_type === 'send_message') {
          await sb.from('waouh_opportunity_journeys').update({ stage: 'contact_ready', next_best_action: 'CONTACT_NOW',
            metadata: { ...journey.metadata, contact_approved: true, contact_approval_id: approval.id }, last_action: 'contact_approved',
          }).eq('id', journey.id);
          await sb.from('waouh_persistent_intents').update({ next_scan_at: new Date().toISOString() }).eq('mandate_id', mandate.id).eq('status', 'active');
          outcome = 'contact_authorized';
        } else if (approval.action_type === 'accept_offer' && c.external_agreement_id) {
          const {data:external}=await sb.from('waouh_external_agreements').select('*').eq('id',c.external_agreement_id).eq('journey_id',journey.id).is('superseded_at',null).maybeSingle();
          if(!external)throw new Error('offer_changed_reapproval_required');
          const plan=planAvatarNegotiation(mandate,{state:'proposed',last_actor:mandate.mode==='sell'?'buyer':'seller',last_offer_price:external.terms.amount},0);
          if(plan.kind!=='approval' || plan.action!=='accept_offer')throw new Error('offer_outside_mandate');
          const {handleExternalExchange}=await import('./waouh-external-exchange.ts');
          await handleExternalExchange(sb,'nexus.external.accept',{journey_id:journey.id,agreement_id:external.id,request_id:approval.id},mandate.owner_id);
          outcome='external_agreement_recorded';
        } else if (approval.action_type === 'accept_offer') {
          if (mandate.metadata?.agreement_reached_at) throw new Error('mission_already_agreed');
          const { data: neg } = await sb.from('waouh_negotiations').select('*').eq('id', journey.negotiation_id).maybeSingle();
          if (!neg || neg.updated_at !== c.negotiation_revision || Number(neg.last_offer_price) !== Number(c.amount)) throw new Error('offer_changed_reapproval_required');
          await callNegotiation(sb, mandate, journey, 'oui', approval.id);
          outcome = 'agreement_recorded';
        } else {
          await avatarNotice(sb, mandate.owner_id, `avatar-manual-terms:${approval.id}`, 'Ouvrez la Deal Room pour préciser votre contre-offre.', journey);
          outcome = 'owner_terms_required';
        }
      } else {
        // Historical mediated approvals never authorize impersonating the origin seller.
        let articleId = journey.article_id ?? c.article_id ?? (journey.fabric_id.startsWith('article:') ? journey.fabric_id.slice(8) : null);
        const buyerAuth = journey.mode === 'sell' ? approval.owner_id : journey.owner_id;
        const { data: buyer } = await sb.from('waouh_users').select('id').eq('auth_user_id', buyerAuth).order('created_at').limit(1).maybeSingle();
        if (articleId && buyer) {
          const { data: article } = await sb.from('waouh_articles').select('seller_id').eq('id', articleId).maybeSingle();
          const sellerAuth = journey.mode === 'sell' ? journey.owner_id : approval.owner_id;
          const { data: seller } = await sb.from('waouh_users').select('id').eq('auth_user_id', sellerAuth).eq('id', article?.seller_id).maybeSingle();
          if (!seller) throw new Error('approved_counterparty_mismatch');
          const result = await openBuyerDeal({ sb, articleId, buyerUserId: buyer.id, source: 'avatar_legacy_approval',
            supabaseUrl: Deno.env.get('SUPABASE_URL')!, serviceRole: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
            rejectUnavailable: true, notifySeller: 'on_create', openNegotiation: false });
          if (!result.ok || !result.threadId) throw new Error(result.code ?? 'deal_room_failed');
          await sb.from('waouh_opportunity_journeys').update({ article_id: articleId, thread_id: result.threadId,
            negotiation_id: result.negotiationId, stage: 'negotiating', last_action: result.negotiationId ? 'approved_contact_connected' : 'terms_required',
            next_action: result.negotiationId ? 'NEGOTIATE' : 'Définir une offre dans la Deal Room', next_best_action: result.negotiationId ? 'NEGOTIATE' : 'REQUEST_APPROVAL', last_message: 'Mise en relation acceptée. Définissez les conditions dans la Deal Room.',
          }).eq('id', journey.id);
          await avatarNotice(sb, journey.owner_id, `legacy-approved:${approval.id}`, 'Votre mise en relation acceptée est disponible dans la Deal Room.', { ...journey, thread_id: result.threadId });
          outcome = 'thread_opened';
        } else if (journey.mode !== 'sell' && String(journey.fabric_id ?? '').startsWith('catalog:')) {
          // Annonce sans prix : le vendeur est d'accord, Bot réessaie d'ouvrir la discussion à chaque passage.
          await avatarNotice(sb, journey.owner_id, `seller-price-awaited:${approval.id}`, 'Le vendeur accepte la mise en relation. La discussion s’ouvrira dès qu’il aura indiqué son prix.', journey);
          await sb.from('waouh_opportunity_journeys').update({ stage: 'contact_ready', last_action: 'seller_price_awaited',
            last_message: 'Vendeur d’accord. En attente de son prix.', next_best_action: 'CONTACT_NOW',
          }).eq('id', journey.id);
          outcome = 'seller_price_awaited';
        } else {
          await avatarNotice(sb, journey.owner_id, `legacy-article-required:${approval.id}`, 'Votre mise en relation est acceptée. Sélectionnez l’article à proposer pour ouvrir la Deal Room.', journey);
          await sb.from('waouh_opportunity_journeys').update({ stage: 'contact_ready', last_action: 'article_selection_required',
            last_message: 'Contrepartie d’accord. Sélectionnez l’article à proposer.', next_best_action: 'REQUEST_APPROVAL',
          }).eq('id', journey.id);
          outcome = 'article_selection_required';
        }
      }
      await sb.from('waouh_agent_approvals').update({ context: { ...c, lifecycle_processed_at: new Date().toISOString(), lifecycle_outcome: outcome } }).eq('id', approval.id);
      await sb.from('waouh_agent_outbox').update({ status: 'delivered', delivered_at: new Date().toISOString(), last_error: null }).eq('aggregate_id', approval.id).eq('status', 'pending');
      processed++;
    } catch (e) {
      const terminal = /approval_mandate_inactive|mission_already_agreed|offer_changed_reapproval_required/.test(String(e));
      const attempts = Number(c.lifecycle_attempts ?? 0) + 1;
      await sb.from('waouh_agent_approvals').update({ context: { ...c, ...(terminal ? { lifecycle_processed_at: new Date().toISOString(), lifecycle_outcome: 'superseded' } : {}), lifecycle_attempts: attempts,
        lifecycle_retry_at: new Date(Date.now() + Math.min(60, 2 ** Math.min(attempts, 6)) * 60000).toISOString(),
        lifecycle_error: String(e).slice(0, 200) } }).eq('id', approval.id);
      if (c.journey_id && c.operation !== 'avatar.lifecycle') await sb.from('waouh_opportunity_journeys').update({
        last_action: 'deal_room_retry', next_action: 'Reprise automatique de l’ouverture',
        last_message: 'Mise en relation acceptée. Ouverture temporairement indisponible, nouvelle tentative programmée.',
      }).eq('id', c.journey_id).not('stage', 'in', '(completed,cancelled)');
    }
  }
  return processed;
}

export async function finishLegacySearch(sb: any, mandate: any, results: any[]) {
  const missionId = mandate.metadata?.legacy_mission_id;
  if (keepsWatching(mandate, results.length)) {
    // Rien pour l'instant : la recherche reste ouverte et repart au prochain passage. Un seul message.
    if (missionId) {
      await sb.from('waouh_agent_outbox').update({ status: 'delivered', delivered_at: new Date().toISOString(), last_error: null })
        .eq('mission_id', missionId).in('event_type', ['mission.created', 'mission.run_requested']);
    }
    const until = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Africa/Porto-Novo' }).format(new Date(mandate.expires_at));
    await avatarNotice(sb, mandate.owner_id, `search-watching:${mandate.id}`,
      `Rien ne correspond encore à « ${String(mandate.goal ?? '').slice(0, 80)} ». Je continue jusqu’au ${until} et je vous préviens dès qu’une piste arrive.`,
      { mandate_id: mandate.id, ...(missionId ? { mission_id: missionId } : {}) });
    return;
  }
  if (!missionId) {
    if (mandate.metadata?.completion_goal === 'recommendations') {
      const { error } = await sb.from('waouh_avatar_mandates').update({ status: 'completed', metadata: {
        ...mandate.metadata, outcome: results.length ? 'recommendations_ready' : 'no_match',
        results: results.slice(0,12).map(r => ({ fabric_id: r.fabric_id, subject: r.subject, score: r.scores?.total_score,
          ...(typeof r.source_url==='string'&&/^https?:\/\//i.test(r.source_url)?{source_url:r.source_url}:{}) }))
      } }).eq('id', mandate.id);
      if (error) throw error;
      await avatarNotice(sb, mandate.owner_id, `avatar-results:${mandate.id}`, `${results.length} pistes pertinentes trouvées. Consultez les résultats de votre recherche.`, { mandate_id: mandate.id });
    }
    return;
  }
  const output = { avatar_mandate_id: mandate.id, result_count: results.length,
    results: results.slice(0, 12).map(r => ({ fabric_id: r.fabric_id, subject: r.subject, score: r.scores?.total_score, source_key: r.source_key })) };
  const { error } = await sb.from('waouh_agent_steps').update({ status: 'completed', output, completed_at: new Date().toISOString(), last_error: null })
    .eq('mission_id', missionId).in('tool_name', ['catalog_search', 'compare_results', 'present_recommendations', 'nexus_market_search', 'nexus_price_compare']);
  if (error) throw error;
  await sb.from('waouh_agent_steps').update({ status: 'waiting_approval', output }).eq('mission_id', missionId).eq('tool_name', 'request_contact_approval');
  await sb.from('waouh_agent_steps').update({ status: 'running', output }).eq('mission_id', missionId).eq('tool_name', 'continuous_watch');
  await sb.from('waouh_agent_outbox').update({ status: 'delivered', delivered_at: new Date().toISOString(), last_error: null })
    .eq('mission_id', missionId).in('event_type', ['mission.created', 'mission.run_requested']);
  await avatarNotice(sb, mandate.owner_id, `legacy-search:${missionId}`, results.length
    ? `Avatar a comparé ${results.length} pistes. Consultez les résultats et choisissez celles à contacter.`
    : 'Avatar a terminé cette recherche sans résultat suffisamment pertinent. Modifiez le besoin ou élargissez la zone.', { mandate_id: mandate.id, mission_id: missionId });
  if (mandate.metadata.completion_goal === 'recommendations') {
    await sb.from('waouh_agent_plans').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('mission_id', missionId).eq('status', 'active');
    await sb.from('waouh_avatar_mandates').update({ status: 'completed', metadata: { ...mandate.metadata, outcome: results.length ? 'recommendations_ready' : 'no_match' } }).eq('id', mandate.id);
  }
}

export async function advanceAvatarLifecycle(sb: any, limit = 20, journeyId?: string) {
  const approvals = await reconcileAvatarApprovals(sb, limit);
  let query = sb.from('waouh_opportunity_journeys').select('*,waouh_avatar_mandates!waouh_opportunity_journeys_mandate_id_fkey(*)')
    .not('mandate_id', 'is', null).in('stage', ['negotiating', 'agreed', 'executing']);
  if (journeyId) query = query.eq('id', journeyId);
  const { data: journeys, error: journeysError } = await query.order('last_activity_at').limit(limit);
  // Une lecture en échec ne doit jamais passer pour « rien à reprendre » : elle est signalée, sans arrêter les autres tâches.
  if (journeysError) {
    console.error('[avatar-lifecycle] load failed', journeysError.code, journeysError.message);
    return { approvals, advanced: 0, load_failed: true };
  }
  let advanced = 0;
  for (const j of journeys ?? []) {
    if(!await modulePolicyAllowed(sb,['avatar','missions','nexus'],j.owner_id,true))continue;
    const m = j.waouh_avatar_mandates;
    if (!m || m.status !== 'active' || !autonomyWindowOpen(m)) continue;
    try{if(await avatarAccountPaused(sb,m.owner_id))continue;}catch{continue;}
    try {
      if (j.metadata?.external_agreement_id) continue; // The external participants confirm their exact terms and execution milestones.
      if (j.stage === 'negotiating' && await (await import('./waouh-external-exchange.ts')).advanceExternalNegotiation(sb,j,m)) continue;
      if (j.stage === 'negotiating' && j.negotiation_id) {
        const { data: neg } = await sb.from('waouh_negotiations').select('*').eq('id', j.negotiation_id).maybeSingle();
        if (!neg) continue;
        const rounds = Number(j.metadata?.avatar_counter_rounds ?? 0);
        const plan = planAvatarNegotiation(m, neg, rounds);
        const key = `negotiate:${j.id}:${neg.updated_at}`;
        if (plan.kind === 'counter') {
          await callNegotiation(sb, m, j, `je propose ${plan.amount} FCFA`);
          await sb.from('waouh_opportunity_journeys').update({ metadata: { ...j.metadata, avatar_counter_rounds: rounds + 1 },
            last_action: 'bounded_counter_offer', last_message: `Avatar a proposé ${plan.amount} FCFA dans votre limite.`, last_activity_at: new Date().toISOString() }).eq('id', j.id);
          advanced++;
        } else if (plan.kind === 'approval') {
          await requestAvatarApproval(sb, m, j, plan.action!, key,
            plan.action === 'accept_offer' ? `Confirmer l’accord à ${plan.amount} FCFA ? Quantité : ${m.metadata?.terms?.quantity ?? 1}. ${m.metadata?.terms?.delivery ? 'Livraison : ' + String(m.metadata.terms.delivery).slice(0, 200) + '. ' : ''}${m.metadata?.terms?.acceptance ? 'Conditions à vérifier : ' + String(m.metadata.terms.acceptance).slice(0, 200) : ''}` : 'Votre décision est nécessaire pour les conditions de cette offre.',
            { negotiation_id: neg.id, negotiation_revision: neg.updated_at, amount: plan.amount, reason: plan.reason, terms: m.metadata?.terms ?? {} });
        }
      }
      if (j.stage === 'negotiating' && j.thread_id && !j.negotiation_id) {
        await startInitialNegotiation(sb, m, j);
      }
      if (j.deal_id) {
        const { data: deal } = await sb.from('waouh_deals').select('*').eq('id', j.deal_id).maybeSingle();
        if (!deal || ['completed', 'cancelled'].includes(deal.status)) continue;
        if (deal.status === 'pending_assignment' && deal.seller_confirmed_at && deal.buyer_payment_selected_at) {
          const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/waouh-deal-ops`, {
            method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'reconcile', deal_id: deal.id }), signal: AbortSignal.timeout(10000),
          });
          if (!response.ok) throw new Error('deal_reconciliation_failed');
        }
        const day = new Date().toISOString().slice(0, 10);
        const message = !deal.seller_confirmed_at ? 'Accord enregistré. Confirmation de disponibilité du vendeur en attente.'
          : !deal.buyer_payment_selected_at ? 'Confirmez votre mode de paiement pour préparer la livraison.'
          : deal.status === 'pending_assignment' ? 'WAOUH recherche un livreur. Votre dossier reste suivi.'
          : deal.status === 'delivered' ? 'Livraison enregistrée. Vérifiez la réception puis confirmez le paiement effectivement réalisé.'
          : 'Votre accord est en cours d’exécution. Consultez le suivi dans la Deal Room.';
        await avatarNotice(sb, m.owner_id, `avatar-deal:${deal.id}:${deal.status}:${day}`, message, j);
      }
    } catch (e) {
      await sb.from('waouh_opportunity_journeys').update({ last_action: 'retry_required', last_message: 'Une étape doit être reprise. Votre accord reste conservé.',
        metadata: { ...j.metadata, lifecycle_error: String(e).slice(0, 160) } }).eq('id', j.id);
    }
  }
  return { approvals, advanced };
}

// A STOP applies to the endpoint across its duplicated source records.
export async function revokeAvatarContacts(sb: any, contactIds: string[]) {
  if (!contactIds.length) return;
  const { data: contacts } = await sb.from('waouh_entity_contacts').select('value_hash').in('id', contactIds);
  const hashes = [...new Set((contacts ?? []).map((c: any) => c.value_hash).filter(Boolean))];
  if (hashes.length) await sb.from('waouh_entity_contacts').update({ consent_state: 'revoked', contactability_level: 'C0',
    verification_status: 'revoked', is_whatsapp_reachable: false }).in('value_hash', hashes);
  if (hashes.length) {
    const { data: endpoints } = await sb.from('waouh_entity_contacts').select('id').in('value_hash', hashes);
    const ids = (endpoints ?? []).map((c: any) => c.id);
    if (ids.length) await sb.from('waouh_outbound_queue').update({ status: 'failed', last_error: 'contact_opted_out', next_attempt_at: null })
      .in('payload->>contact_id', ids).eq('template', 'nexus_discovery_outreach').eq('status', 'pending');
  }
}

export async function openAvatarReplyRoom(sb: any, journey: any, phone: string, channel: string) {
  if (journey.thread_id) return { threadId: journey.thread_id, negotiationId: journey.negotiation_id, articleId: journey.article_id };
  const signalId = String(journey.fabric_id).startsWith('external:') ? journey.fabric_id.slice(9) : null;
  if (!signalId) throw new Error('external_signal_required');
  const { data: signal } = await sb.from('waouh_external_commerce_signals').select('*').eq('id', signalId).single();
  if (!signal) throw new Error('external_signal_missing');
  const digits = phone.replace(/\D/g, '');
  let { data: counterpart } = await sb.from('waouh_users').select('id').eq('phone_number', digits).order('created_at').limit(1).maybeSingle();
  if (!counterpart) {
    const result = await sb.from('waouh_users').insert({ phone_number: digits, display_name: signal.actor_name || 'Contact Avatar', channel, is_verified: false }).select('id').single();
    if (result.error) throw result.error;
    counterpart = result.data;
  }
  const { data: owner } = await sb.from('waouh_users').select('id').eq('auth_user_id', journey.owner_id).order('created_at').limit(1).maybeSingle();
  if (!owner) throw new Error('owner_identity_missing');
  let articleId = journey.article_id;
  if (journey.mode !== 'sell') {
    if (!['SELL','ANNOUNCE'].includes(signal.intent)) throw new Error('seller_signal_required');
    const key = `nexus_external:${signal.id}`;
    const { data: existing } = await sb.from('waouh_articles').select('id').eq('ai_canonical_key', key).limit(1).maybeSingle();
    articleId = existing?.id;
    if (!articleId) {
      const { signalToArticleRow } = await import('./waouh-nexus-deal.ts');
      const result = await sb.from('waouh_articles').insert({ ...signalToArticleRow(signal, counterpart.id), ai_canonical_key: key }).select('id').single();
      if (result.error) throw result.error;
      articleId = result.data.id;
    }
  } else {
    const { data: article } = await sb.from('waouh_articles').select('id').eq('id', articleId).eq('seller_id', owner.id).maybeSingle();
    if (!article) throw new Error('owned_article_required');
  }
  const result = await openBuyerDeal({ sb, articleId, buyerUserId: journey.mode === 'sell' ? counterpart.id : owner.id,
    source: 'avatar_positive_reply', supabaseUrl: Deno.env.get('SUPABASE_URL')!, serviceRole: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    notifySeller: 'never', openNegotiation: false, rejectUnavailable: true });
  if (!result.ok || !result.threadId) throw new Error(result.code ?? 'deal_room_failed');
  await sb.from('waouh_opportunity_journeys').update({ article_id: articleId, thread_id: result.threadId,
    negotiation_id: result.negotiationId, stage: 'negotiating', last_action: result.negotiationId ? 'counterparty_connected' : 'terms_required', next_action: result.negotiationId ? 'NEGOTIATE' : 'Proposer un prix ou demander un devis dans la Deal Room' }).eq('id', journey.id);
  return { threadId: result.threadId, negotiationId: result.negotiationId, articleId };
}
