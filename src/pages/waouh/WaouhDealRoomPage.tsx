import {ArrowLeft, RefreshCw, Send, Bot, MessagesSquare} from 'lucide-react';
import {WaouhRoomJourney} from '@/components/waouh/WaouhRoomJourney';
import {roomFlow} from '../../../supabase/functions/_shared/waouh-room-flow';
import { WaouhMarketVerdict } from "@/components/waouh/WaouhMarketVerdict";
import {termLabel,termValue} from '@/lib/waouh/dealTerms';
import {useCallback,useEffect,useRef,useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {useAuth} from '@/contexts/AuthContext';
import {ExistingThreadError,pollDelay,roomCall,type DealRoom} from '@/lib/waouh/dealRoom';
import {progressiveNexusDiscovery} from '@/lib/waouh/progressiveDiscovery';
import {BotLiveAvatar} from '@/components/waouh/bot/BotLiveAvatar';
import {ProductGallery} from '@/components/waouh/WaouhProductPresentation';
import {resultPhotos} from '@/lib/waouh/resultCardData';
import {WaouhDealGuidance,searchGuidance} from '@/components/waouh/WaouhDealGuidance';
import {WaouhReasoningFeed,useReasoningFeed} from '@/components/waouh/WaouhReasoningFeed';
import {planSteps,discoveryResultSteps,buildSummary,summaryStep,type ReasonSummary} from '@/lib/waouh/liveReasoning';
import {offerReachable} from '@/components/waouh/WaouhOfferActions';
import {WaouhMarketAnalysis} from '@/components/waouh/WaouhMarketAnalysis';
import {WaouhDirectContact} from '@/components/waouh/WaouhDirectContact';
import {useNavigate} from 'react-router-dom';
import {openCommerceDiscussion} from '@/lib/waouh/discussionNavigation';
import {supabase} from '@/integrations/supabase/client';
import {compressImage,uploadOptions} from '@/lib/imageOptimize';
import {getWaouhSessionId} from '@/app-mobile/hooks/useWaouhIdentity';
import {agreementConfirmation, agreementTotal, isStaleAgreement, privateRoomLimit, staleAgreementMessage} from '@/lib/waouh/roomAgreement';
import { waouhDateTime } from '@/lib/waouh/dateTime';
import './deal-room.css';
const money=(n:any)=>n==null?'Prix à préciser':`${new Intl.NumberFormat('fr-FR').format(Number(n))} F`;
const mergeMessages=(old:any[]=[],fresh:any[]=[])=>[...new Map([...old,...fresh].map(m=>[m.id,m])).values()].sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at))||String(a.id).localeCompare(String(b.id)));
const errors:Record<string,string>={existing_thread:'Un échange est déjà en cours avec ce vendeur. Retrouvez-le dans vos discussions.',budget_exceeded:'Le total dépasse votre budget. Modifiez les conditions ou le mandat.',price_floor_not_met:'Le prix proposé est inférieur à votre prix plancher.',invalid_delivery_fee:'Indiquez des frais de livraison valides.',sale_article_required:'Choisissez votre article à vendre.',own_offer:'Cette piste vous appartient.',application_not_submitted:'Le dossier doit d’abord être transmis.',application_outcome_recorded:'Votre réponse à ce dossier est déjà enregistrée.',invalid_outcome:'Choisissez si le dossier est retenu ou non.',invalid_outcome_note:'La note doit contenir entre 3 et 500 caractères.',agreement_already_confirmed:'L’accord est déjà confirmé. En cas de souci, utilisez « Signaler un problème ».',authentication_required:'Reconnectez-vous pour retrouver cet échange.',offer_not_found:'Cette offre n’est plus accessible. Reprenez la recherche.',article_unavailable:'Cette offre n’est plus disponible.',mandate_expired:'Le mandat est arrivé à échéance. Définissez un nouveau mandat.',invalid_hours:'Vérifiez les horaires du mandat.',invalid_limits:'Choisissez une durée de 1 à 168 heures et au maximum 2 relances.',complete_quantity_and_payment:'Précisez la quantité et le paiement convenu.',module_unavailable:'Ce module est actuellement indisponible.',takeover_required:'Reprenez la main avant d’écrire ou de proposer.',offer_version_changed:'Les conditions ont changé. Relisez la nouvelle version.',mandate_revision_changed:'Le mandat a changé. Actualisez.',initial_offer_outside_budget:'L’offre de départ doit respecter votre plafond.',forbidden:'Cet échange est privé.',contact_unavailable:'Ce vendeur ne peut pas être joint pour le moment. Choisissez une autre offre.',legacy_room_requires_reconciliation:'Un échange historique existe déjà. Sa liaison doit être vérifiée avant de continuer.'};
/** Suivi du contact d’un vendeur sans application, visible uniquement par le demandeur. */
export const externalContactText = (contact: any): string => {
 if (!contact) return "";
 const labels: Record<string, string> = {
  stopped: "Ne souhaite pas être contacté", replied: "Réponse reçue",
  delivered: "Invitation remise sur WhatsApp", sent: "Invitation envoyée · remise à confirmer",
  failed: "Invitation en échec", queued: "Invitation en attente d’envoi",
  link_shared: "Lien d’invitation disponible", waiting: "Contact en préparation",
 };
 const status = contact.delivery_status || (contact.status === "stopped" ? "stopped"
  : contact.last_reply_at ? "replied" : contact.channel === "link" ? "link_shared" : "waiting");
 return labels[status] || labels.waiting;
};
const roomError=(e:unknown)=>isStaleAgreement(e)?staleAgreementMessage:errors[(e as Error).message]||'Cette action n’a pas pu être confirmée. Actualisez puis réessayez.';
const LABELS:Record<string,string>={quantity:'Quantité',scope:'Périmètre',deadline:'Remise / délai',payment:'Paiement convenu',exclusions:'Exclusions',expected_result:'Résultat attendu'};
export default function WaouhDealRoomPage({onBack,embedded=false}:{onBack?:()=>void;embedded?:boolean}){
 const {user}=useAuth(),[params,setParams]=useSearchParams(),id=params.get('room_id'),navigate=useNavigate();
 const [retryOpen,setRetryOpen]=useState(0);
 const entering=!!(params.get('fabric_id')||params.get('component_id'));
 const [room,setRoom]=useState<DealRoom|null>(null),[rooms,setRooms]=useState<any[]>([]),[results,setResults]=useState<any[]>([]),[detail,setDetail]=useState<any>(null);
 const [query,setQuery]=useState(params.get('q')||''),[city,setCity]=useState(params.get('city')||'Cotonou'),[budget,setBudget]=useState(params.get('budget')||''),[kind,setKind]=useState('purchase');
 const [busy,setBusy]=useState(false),[searching,setSearching]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState(''),[panel,setPanel]=useState(''),[issue,setIssue]=useState(''),[notice,setNotice]=useState(''),[review,setReview]=useState<any>(null),[offerVersion,setOfferVersion]=useState(0),[mandateRevision,setMandateRevision]=useState(0);
 const [rules,setRules]=useState({mode:'autonomous',budget_max:'',price_floor:'',initial_offer:'',duration_hours:168,max_followups:1,active_start:'08:00',active_end:'20:00'});
 const dlv=(room?.delivery??null) as {status:string;is_buyer?:boolean;courier_name?:string;code?:string}|null;
 const decisionVersion=params.get('decision_version');
 const openedDecision=useRef('');
 const seen=useRef(''),roomRef=useRef<DealRoom|null>(null);roomRef.current=room;
 const [delivery,setDelivery]=useState({mode:'pickup',address:'',fee:''});
 const [terms,setTerms]=useState({amount:'',quantity:'1',scope:'',deadline:'',exclusions:'À préciser',expected_result:'',payment:''});
 const chatScroll=useRef<HTMLDivElement>(null);
 const [outcomeNote,setOutcomeNote]=useState('');
 const [receiptNote,setReceiptNote]=useState(''),[receiptPhoto,setReceiptPhoto]=useState<string|null>(null),[receiptUploading,setReceiptUploading]=useState(false);
 const addReceiptPhoto=async(files:FileList|null)=>{const raw=files?.[0];if(!raw)return;setReceiptUploading(true);try{const file=await compressImage(raw,{maxDimension:1600,quality:0.82});const ext=(file.name.split('.').pop()||'webp').toLowerCase();const path=`web/${getWaouhSessionId()}/receipt/${crypto.randomUUID()}.${ext}`;const {error}=await supabase.storage.from('waouh-uploads').upload(path,file,uploadOptions(file.type));if(error)throw error;setReceiptPhoto(supabase.storage.from('waouh-uploads').getPublicUrl(path).data.publicUrl);}catch{setError('Photo non ajoutée. Réessayez avec une autre photo.');}finally{setReceiptUploading(false);}};
 const generation=useRef(0),pending=useRef(false),dataOwner=useRef(user?.id);dataOwner.current=user?.id;
 const delegateIntent=useRef(params.get('delegate')==='1');
 const errorRef=useRef<HTMLParagraphElement>(null);
 const privacyOwner=useRef(user?.id);
 useEffect(()=>{if(privacyOwner.current===user?.id)return;privacyOwner.current=user?.id;setRooms([]);setDetail(null);setBudget('');setIssue('');setRules({mode:'autonomous',budget_max:'',price_floor:'',initial_offer:'',duration_hours:168,max_followups:1,active_start:'08:00',active_end:'20:00'});},[user?.id]);
 const load=useCallback(async()=>{if(pending.current)return;const owner=dataOwner.current,v=generation.current;try{const d=await roomCall(id?'get':'list',id?{deal_room_id:id,since:seen.current}:{});if(owner!==dataOwner.current||v!==generation.current)return;setError('');if(id&&d.unchanged)return;if(id)seen.current=String(d.hash||'');if(id)setRoom(previous=>({...d,messages:mergeMessages(previous?.deal_room_id===d.deal_room_id?previous.messages:[],d.messages)}));else setRooms(d.rooms||[]);}catch(e){if(owner===dataOwner.current)setError(roomError(e));}},[id]);
 useEffect(()=>{generation.current++;setReview(null);setRoom(null);setResults([]);setError('');setPanel(delegateIntent.current?'mandate':'');delegateIntent.current=false;setMessage('');if(!user||entering)return;seen.current='';void load();let t=0;const tick=()=>{t=window.setTimeout(()=>{if(document.visibilityState==='visible')void load();tick();},pollDelay(roomRef.current));};tick();const focus=()=>void load();window.addEventListener('focus',focus);return()=>{generation.current++;window.clearTimeout(t);window.removeEventListener('focus',focus);};},[user?.id,id,entering,load]);
 const resumeThread=(e:ExistingThreadError)=>openCommerceDiscussion({...e.thread,kind:'buyer',source:'results_interested'},navigate);
 useEffect(()=>{const fabric=params.get('fabric_id');if(id||!fabric||!user)return;let alive=true;const owner=user.id;void roomCall('open',{fabric_id:fabric,...(params.get('sale_article_id')?{sale_article_id:params.get('sale_article_id')}:{}),confirmed:params.get('delegate')!=='1'}).then(d=>{if(alive&&dataOwner.current===owner){delegateIntent.current=params.get('delegate')==='1';setRoom(d);setParams({room_id:d.deal_room_id,},{replace:true});}}).catch(e=>{if(!alive)return;if(e instanceof ExistingThreadError){resumeThread(e);return;}setError(roomError(e));});return()=>{alive=false;};},[id,user?.id,params,setParams,retryOpen]);
 useEffect(()=>{if(!room)return;const uid=user?.id;const key=`waouh.room.draft:${uid}:${room.deal_room_id}`;setMessage(sessionStorage.getItem(key)||'');},[room?.deal_room_id,user?.id]);
 useEffect(()=>{const component=params.get('component_id');if(id||!component||!user)return;let alive=true;void roomCall('adopt',{component_id:component}).then(d=>{if(alive)setParams({room_id:d.deal_room_id},{replace:true});}).catch(e=>{if(alive)setError(roomError(e));});return()=>{alive=false;};},[id,user?.id,params,setParams,retryOpen]);
 useEffect(()=>{if(error)errorRef.current?.scrollIntoView?.({block:'center',behavior:'auto'});},[error]);
 const act=async(action:string,p:any={})=>{if(pending.current)return;pending.current=true;setBusy(true);setError('');setNotice('');const owner=dataOwner.current,v=++generation.current;try{const d=await roomCall(action,{...(id?{deal_room_id:id}:{}),...p});if(owner!==dataOwner.current||v!==generation.current)return;if(d.deal_room_id){setRoom(d);if(d.deal_room_id!==id)setParams({room_id:d.deal_room_id});}return d;}catch(e){if(owner===dataOwner.current&&v===generation.current){if(e instanceof ExistingThreadError){resumeThread(e);return;}setError(roomError(e));if(isStaleAgreement(e)){seen.current='';pending.current=false;await load();}}}finally{pending.current=false;setBusy(false);}};
 // Raisonnement en direct pendant la recherche (même fil que le chat).
 const feed=useReasoningFeed(),[reasonSummary,setReasonSummary]=useState<ReasonSummary|null>(null);
 // Suit l'étape en cours : la dernière ligne du raisonnement reste visible pendant la recherche.
 useEffect(()=>{if(!feed.shown.length||(!searching&&!feed.pending))return;document.getElementById('wr-reasoning')?.scrollIntoView?.({block:'end',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});},[feed.shown.length]);
 const search=async()=>{if(searching||query.trim().length<3)return;const v=++generation.current,owner=user?.id;const ctx={query,city,budget:budget?Number(budget):null};const current=()=>v===generation.current&&owner===dataOwner.current;
  setSearching(true);setError('');setReasonSummary(null);feed.reset();feed.push(planSteps(ctx));
  try{const d=await progressiveNexusDiscovery({query,city,budget_max:budget?Number(budget):undefined,mode:'find_sellers',discovery_kind:kind as any,refresh_external:true},d=>{if(!current())return;setResults(d.results);feed.push([{id:'res-first',tone:d.results.length?'found':'search',text:d.results.length?`${d.results.length>1?`${d.results.length} premières offres`:'Une première offre'} dans WAOUH.`:'Rien encore dans WAOUH.'},{id:'res-more',tone:'search',text:'Je cherche aussi chez les partenaires et en ligne.'}]);});
   if(current()){setResults(d.results);const base=buildSummary(null,{results:d.results},ctx),reach=d.results.filter(offerReachable).length;const summary={...base,contactable:reach,nextSteps:[reach?'Choisissez une offre ou confiez-la à Bot : il écrit et négocie.':'Ouvrez l’annonce d’origine pour joindre le vendeur.',...base.nextSteps.filter(t=>!t.startsWith('Choisissez une offre')&&!t.startsWith('Je peux contacter'))].slice(0,3)};setReasonSummary(summary);feed.push([...discoveryResultSteps(d.results,ctx,offerReachable),summaryStep(summary,ctx)]);}}
  catch{if(current()){setError('Recherche partielle. Les résultats déjà reçus restent disponibles.');feed.push([{id:'res-partial',tone:'warn',text:'Une partie n’a pas répondu. Les offres reçues restent affichées.'}]);}}finally{setSearching(false);}};
 const open=async(item:any,delegate=false)=>{
  delegateIntent.current=delegate;
  const d=await act('open',{fabric_id:item.fabric_id,city,budget_max:budget?Number(budget):null,confirmed:!delegate});
  if(d){setDetail(null);setRules(r=>({...r,budget_max:budget}));if(delegate)setPanel('mandate');}
 };
 const propose=()=>{setOfferVersion(room?.current_offer_version??0);const a=room?.agreement?.terms;setDelivery({mode:a?.delivery_mode==='delivery'?'delivery':'pickup',address:String(a?.delivery_address||''),fee:a?.delivery_fee?String(a.delivery_fee):''});setTerms({amount:String(a?.amount??room?.price??''),quantity:String(a?.quantity??1),scope:a?.scope||room?.title||'',deadline:a?.deadline||'Sous 48 h',exclusions:a?.exclusions||'À préciser',expected_result:a?.expected_result||room?.title||'',payment:a?.payment||'À la remise'});setPanel('offer');};
 useEffect(()=>{if(panel==='mandate'&&room)setMandateRevision(room.mandate_revision??0);if(panel==='offer'&&room)setOfferVersion(room.current_offer_version??0);},[panel,room?.deal_room_id]);
 const shareSeller=async(open:boolean)=>{const d=await act('share_link') as unknown as {url?:string;text?:string;source_url?:string|null}|undefined;if(!d?.url)return;const out=open?String(d.text):d.url;try{await navigator.clipboard.writeText(out);setNotice(open?'Message copié. Collez-le dans la discussion de l’annonce.':'Lien copié. Envoyez-le au vendeur par le moyen de votre choix.');}catch{setNotice(out);}if(open&&d.source_url)window.open(d.source_url,'_blank','noopener');};
 const copyInvite=async()=>{const d=await act('invite');if(!d?.token)return;const link=`${location.origin}/app/premium#invite=${d.token}`;try{await navigator.clipboard.writeText(link);setNotice('Invitation copiée. Partagez-la pour que l’interlocuteur rejoigne cet échange.');}catch{setNotice(`Invitation préparée : ${link}`);}};
 const guideAction=(action:string)=>{
  const scroll=(id:string)=>{const el=document.getElementById(id);const disclosure=el?.closest('details');if(disclosure)disclosure.open=true;el?.scrollIntoView?.({behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});el?.focus?.({preventScroll:true});};
  if(action==='review'){if(room?.agreement)setReview(room.agreement.version);return;}
  if(action==='rating')return scroll('wr-rating');
  if(action==='issue')return scroll('wr-issue');
  if(action==='message'){
   window.requestAnimationFrame(()=>scroll('wr-message'));
   return;
  }
  if(action==='propose')return propose();
  if(action==='invite'){void copyInvite();return;}
  if(action==='refresh'){void load();return;}
  if(action==='receipt'){setReceiptNote('');setReceiptPhoto(null);setPanel('receipt');return;}
  if(action==='application_outcome'){setOutcomeNote('');setPanel('outcome');return;}
  const revision=['takeover','resume_bot','approve_step'].includes(action)?{mandate_revision:room?.mandate_revision}:{};
  void act(action,{...revision,...(['payment_report','payment_receive','complete','approve_step'].includes(action)?{version:room?.current_offer_version}:{}),...(action==='resume_bot'?{confirmed:true}:{}),...(action==='application_submit'?{confirmation:'submitted'}:{})});
 };
 const confirmations=agreementConfirmation(room);
 const limit=privateRoomLimit(room);
 const version=room?.agreement?.version;
 const reviewChanged=review!=null&&review!==version;
 const canAccept=room?.allowed_actions?.includes('accept')&&!confirmations.mine;
 useEffect(()=>{
  if(!decisionVersion||!room||id!==room.deal_room_id||!user)return;
  const key=`${user.id}:${id}:${decisionVersion}`;
  if(openedDecision.current===key)return;
  openedDecision.current=key;
  if(room.agreement?.status==='proposed'&&canAccept){
   setReview(Number(decisionVersion));
  }
  setParams(current=>{const next=new URLSearchParams(current);next.delete('decision_version');return next;},{replace:true});
 },[decisionVersion,room,id,user?.id,canAccept,setParams]);
 const guide=room?.guidance?.schema==='waouh.room_guidance.v1'?room.guidance:null;
 const a=room?.agreement,allowed=(name:string)=>room?.allowed_actions?.includes(name),bot=room?.control_mode==='bot',expired=room?.control_mode!=='manual'&&!!room?.expires_at&&Date.parse(room.expires_at)<=Date.now();
 const flow=room?.flow?.schema==='waouh.room_flow.v1'?room.flow:roomFlow({guidance:guide,events:room?.events,buyer:room?.buyer});
 const serviceOffer=room?.kind==='service'||room?.kind==='project';
 const activeRoom=!!(id||entering);
 const lastMessage=room?.messages?.at(-1);
 const canWrite=!!room&&allowed('message')&&(!bot||!room.is_owner);
 const lastEvent=room?.events?.at(-1);
 const activityAt=waouhDateTime(lastMessage?.created_at ?? lastEvent?.created_at ?? room?.updated_at);
 const nextAt=bot?waouhDateTime(room?.next_run_at):null;
 const steps=Array.isArray(guide?.steps)?guide.steps:[];
 const progress=steps.length ? steps.filter(step=>step.state==='complete').length/steps.length : 0;
 const leave=()=>{if(onBack){onBack();return;}setParams({});};
 return <main className={activeRoom?'wr wr-immersive':'wr'}>
 {!embedded&&<header className="wr-topbar">
  <button type="button" className="wr-icon" aria-label={onBack?'Retour au chat':'Retour'} onClick={leave}><ArrowLeft size={20}/></button>
  {activeRoom?<div className="wr-chat-identity"><BotLiveAvatar size={38}/><div><strong>WAOUH One</strong><small>Deal Room · {bot?'Bot vous accompagne':'Échange direct'}</small></div></div>:<strong>WAOUH</strong>}
  <button type="button" className="wr-icon" aria-label="Actualiser" title="Actualiser" disabled={busy} onClick={()=>{if(entering){setError('');setRetryOpen(value=>value+1);}else void load();}}><RefreshCw size={17}/><span className="sr-only">Actualiser</span></button>
 </header>}
 {activeRoom&&room&&<div className="wr-chat-context">
  {!embedded&&<nav className="wr-chat-tabs" aria-label="Espace WAOUH">
   <button type="button" onClick={leave}><Bot size={16}/> Bot</button>
   <span className="wr-chat-active"><MessagesSquare size={16}/> DEAL ROOM</span>
  </nav>}
  <section className="wr-room-hero">
  {room.product?.photos?.[0]&&<img className="wr-room-image" src={room.product.photos[0]} alt="" />}
  <div><h1>{room.title}</h1><p>{[room.city,bot?'Bot mène l’échange':'Vous menez l’échange',activityAt&&`Activité ${activityAt}`].filter(Boolean).join(' · ')}</p></div>
  <div className="wr-room-amount"><strong>{money(a?agreementTotal(room).amount:room.price)}</strong>{(a||room.price!=null)&&<small>{a?'Total':'Prix affiché'}</small>}</div>
 </section>
  <div className="wr-chat-progress" role="progressbar" aria-label={guide?.phase_label||'Avancement de l’échange'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress*100)}><span style={{width:`${progress*100}%`}}/></div>
 </div>}
 <div className={activeRoom?'wr-chat-scroll':'wr-page-content'} ref={chatScroll}>
 {embedded&&error&&<button className="wr-quiet" disabled={busy} onClick={()=>{if(entering){setError('');setRetryOpen(value=>value+1);}else void load();}}>Réessayer</button>}
 {notice&&<p className="wr-notice" role="status">{notice}</p>}
 {error&&<p className="wr-error" role="alert" ref={errorRef}>{error}</p>}
 {params.get("mandate_failed")==="1"&&room?.control_mode!=="bot"&&<p role="status" className="wr-error">Échange ouvert. Le mandat n’a pas été confirmé. Vous pouvez le reprendre dans les détails de cet échange.</p>}
 {!activeRoom?<>
 <section className="wr-greeting"><BotLiveAvatar size={72}/><div><h1>Que cherchez-vous ?</h1><p>Je cherche, vous décidez.</p></div></section>
 <WaouhDealGuidance guide={searchGuidance(searching,results.length>0)}/>
 <form className="wr-card" onSubmit={e=>{e.preventDefault();void search();}}><label>Votre besoin<input value={query} onChange={e=>setQuery(e.target.value)} required minLength={3}/></label><div className="wr-grid"><label>Ville<input value={city} onChange={e=>setCity(e.target.value)} required/></label><label>Budget max · F<input type="number" min="1" value={budget} onChange={e=>setBudget(e.target.value)}/></label></div><label>Type<select value={kind} onChange={e=>setKind(e.target.value)}><option value="purchase">Produit</option><option value="service">Service</option><option value="opportunity">Opportunité</option></select></label><button className="wr-primary" disabled={searching}>{searching?'Recherche en cours…':'Rechercher'}</button></form>
 {feed.shown.length>0?<div id="wr-reasoning"><WaouhReasoningFeed steps={feed.shown} running={searching||feed.pending>0} pending={feed.pending} summary={!searching&&!feed.pending?reasonSummary:null} onSkip={feed.skip} compact/></div>:searching&&<p role="status">Recherche et comparaison des offres reçues…</p>}
 {results.length>0&&<WaouhMarketAnalysis results={results} city={city} budgetMax={budget?Number(budget):null} mode="buy" kind={kind as any} query={query} onInterested={item=>void open(item)}/>}
 <section className="wr-results">{results.map(item=><article className="wr-card" key={item.fabric_id}><button className="wr-product-open" onClick={()=>setDetail(item)}><ProductGallery photos={resultPhotos(item)} title={item.subject||'Offre'}/><h2>{item.subject}</h2><b className="wr-price">{money(item.price_min??item.price_max)}</b><p>{item.city} · Disponibilité à confirmer</p></button>{offerReachable(item)?<div className="wr-grid"><button className="wr-primary" disabled={busy} onClick={()=>void open(item)}>Intéressé</button><button disabled={busy} onClick={()=>void open(item,true)}>Confier à l’avatar</button></div>:<div className="wr-grid">{item.source_url?<a className="wr-primary" href={item.source_url} target="_blank" rel="noopener noreferrer">Voir l’annonce d’origine</a>:<span className="wr-muted">Contact non disponible</span>}</div>}<WaouhDirectContact result={item}/></article>)}</section>
 {!searching&&!results.length&&query&&<p>Aucune offre affichée. Lancez ou ajustez la recherche.</p>}
 {!user&&<p>Connectez-vous pour conserver vos échanges.</p>}<h2>Mes échanges</h2>{rooms.map(r=><button className="wr-card" key={r.deal_room_id} onClick={()=>setParams({room_id:r.deal_room_id})}>{r.title} →</button>)}
 </>:room?<>
 <WaouhRoomJourney flow={flow} guide={guide} busy={busy} canReview={!!canAccept} onAction={guideAction} nextAt={nextAt}/>
 {(a?.status==='proposed'||!guide&&a?.status==='accepted')&&<section className="wr-compact-agreement" aria-live="polite">
  <span>{a.status==='accepted'?'Accord confirmé':'Accord'}</span>
  <small>{confirmations.count} confirmation{confirmations.count===1?'':'s'} sur 2</small>
  {canAccept&&!guide&&<button className="wr-primary" disabled={busy} onClick={()=>setReview(a.version)}>Relire les conditions</button>}
 </section>}
 {a?.status==='accepted'&&a.terms?.delivery_mode==='delivery'&&<div className="wr-delivery-box" role="status"><ol className="wr-steps" aria-label="Avancement de la livraison">{[['assigned','Livreur assigné'],['picked_up','En route'],['delivered','Livré']].map(([k,l],i)=><li key={k} data-on={['assigned','picked_up','delivered'].indexOf(dlv?.status||'')>=i}>{l}</li>)}</ol>{!dlv||dlv.status==='none'||dlv.status==='pending'?<p>Un livreur va être assigné automatiquement.</p>:dlv.status==='assigned'?<p>Livreur assigné{dlv.courier_name?` : ${dlv.courier_name}`:''}. {dlv.is_buyer?'Donnez-lui le code à la remise.':'Remettez-lui l’article.'}</p>:dlv.status==='picked_up'?<p>Commande en route.</p>:<p>Livré.</p>}{dlv?.code&&<p className="wr-code">Code de remise <b>{dlv.code}</b></p>}</div>}
 {room.is_owner&&bot&&!room.closed&&guide?.action!=='takeover'&&<button className="wr-quiet" disabled={busy} onClick={()=>void act('takeover',{mandate_revision:room.mandate_revision})}>Reprendre la main</button>}

 <details className="wr-disclosure">
  <summary>Détails</summary>
  {room.product?.photos?.length>0&&<ProductGallery photos={room.product.photos} title={room.title} compact/>}
  <WaouhMarketVerdict market={room.market} amount={a?Number(a.terms?.amount):Number(room.price)} label={a?'Offre en cours':'Prix affiché'}/>
  <p>{externalContactText(room.external_contact)||(room.provider_joined?'Interlocuteur dans l’échange':'Contact à confirmer')}</p>
  {limit&&<p>{limit.label} · {money(limit.value)} · Privé</p>}
  {room.is_owner&&!room.closed&&!['accepted','completed'].includes(a?.status)&&!bot&&<button disabled={busy} onClick={()=>setPanel('mandate')}>Confier à Bot</button>}
  {room.is_owner&&bot&&<button disabled={busy} onClick={()=>void act('pause',{mandate_revision:room.mandate_revision})}>Mettre en pause</button>}
  {room.is_owner&&room.control_mode==='paused'&&!expired&&guide?.action!=='resume_bot'&&<button disabled={busy} onClick={()=>void act('resume_bot',{mandate_revision:room.mandate_revision,confirmed:true})}>Relancer Bot</button>}
  {room.is_owner&&allowed('approve_step')&&guide?.action!=='approve_step'&&<button disabled={busy} onClick={()=>guideAction('approve_step')}>Autoriser l’étape</button>}
 {room.is_owner&&room.provider_joined&&(["failed","queued","link_shared","waiting"].includes(room.external_contact?.delivery_status)||(room.events||[]).some((e:{event_type?:string})=>e.event_type==='seller_pending'&&!room.external_contact))&&<div className="wr-seller-reach"><p>Vous pouvez aussi partager le lien de cet échange avec votre interlocuteur.</p><button disabled={busy} onClick={()=>void shareSeller(true)}>Écrire au vendeur sur sa page</button><button disabled={busy} onClick={()=>void shareSeller(false)}>Copier le lien à lui envoyer</button></div>}
 {!room.provider_joined&&room.is_owner&&!room.external_contact&&<><button disabled={busy} onClick={()=>void act('contact',{confirmed:true})}>Confirmer la prise de contact</button>{guide?.action!=='invite'&&<button disabled={busy} onClick={()=>void copyInvite()}>Préparer et copier l’invitation</button>}<button disabled={busy} onClick={()=>void act('revoke_invite')}>Révoquer l’invitation</button></>}
 {allowed('application_prepare')&&guide?.action!=='application_prepare'&&<button disabled={busy} onClick={()=>void act('application_prepare')}>Préparer ma démarche</button>}{allowed('application_submit')&&guide?.action!=='application_submit'&&<button disabled={busy} onClick={()=>void act('application_submit',{confirmation:'submitted'})}>Je confirme avoir transmis mon dossier</button>}{allowed('application_outcome')&&guide?.action!=='application_outcome'&&<button disabled={busy} onClick={()=>{setOutcomeNote('');setPanel('outcome');}}>Répondre au dossier</button>}
 {allowed('propose')&&(!bot||!room.is_owner)&&guide?.action!=='propose'&&<button onClick={propose}>Proposer un prix / des conditions</button>}
 <section id="wr-agreement" tabIndex={-1} className="wr-room-record">{!a&&room.initial_price_proposal?.amount!=null&&<section><h2>Prix proposé par Bot</h2><b className="wr-price">{money(room.initial_price_proposal.amount)}</b><p>Proposition {room.initial_price_proposal.revision} · Conditions à préciser avant l’accord.</p></section>}{room.evidence?.application_outcome?<p className="wr-outcome" data-outcome={room.evidence.application_outcome}>{room.evidence.application_outcome==='retained'?'✓ Candidature retenue':'Candidature non retenue'}{room.evidence.application_outcome_note?` — ${room.evidence.application_outcome_note}`:''}</p>:room.evidence?.application_submitted_at&&<p>Dépôt enregistré. Réponse de l’annonceur attendue.</p>}<h2>{a?.status==='completed'?(guide&&guide.status!=='completed'?'Clôture à vérifier':'Échange clôturé'):a?.status==='accepted'?'Accord confirmé':room.kind==='announcement'?'Votre démarche':'Votre accord'}</h2>{a?<><b className="wr-price">{money(agreementTotal(room).amount)}</b><small>Version {a.version}</small><dl>{Object.entries(a.terms).filter(([k])=>!['workflow_version','delivery_fee'].includes(k)).map(([k,v])=><div key={k}><dt>{termLabel(k)}</dt><dd>{termValue(k,v)}</dd></div>)}</dl>{agreementTotal(room).fees>0&&<p>Frais retenus · {money(agreementTotal(room).fees)}</p>}<div className="wr-confirmations" aria-live="polite">
   <strong>{confirmations.count} confirmation{confirmations.count===1?'':'s'} sur 2 · Version {a.version}</strong>
   <span>Vous · {confirmations.mine?'Confirmé':'En attente'}</span>
   <span>Interlocuteur · {confirmations.other?'Confirmé':'En attente'}</span>
  </div>{a.status==='accepted'&&<>{!guide&&<p>Réception et paiement à confirmer ensuite.</p>}{allowed('issue')&&<details><summary>Signaler un problème</summary><textarea aria-label="Votre signalement" value={issue} onChange={e=>setIssue(e.target.value)}/><button disabled={busy||issue.trim().length<3} onClick={()=>void act('issue',{version:a.version,text:issue})}>Enregistrer le signalement</button></details>}{room.evidence?.issue&&<p id="wr-issue" tabIndex={-1} role="alert">Problème signalé : {room.evidence.issue}. Clôture suspendue.</p>}{(room.evidence?.receipt_at||room.evidence?.receipt_handover_at)&&<div className="wr-receipt-status"><p>{room.evidence.receipt_at?`✓ Réception confirmée par le demandeur · ${new Date(room.evidence.receipt_at).toLocaleDateString('fr-FR')}`:'○ Réception non encore confirmée par le demandeur'}{room.evidence.receipt_note?` — ${room.evidence.receipt_note}`:''}</p>{room.evidence.receipt_photo_url&&<img src={room.evidence.receipt_photo_url} alt="Preuve de réception" className="wr-receipt-photo"/>}<p>{room.evidence.receipt_handover_at?`✓ Remise confirmée par l’interlocuteur · ${new Date(room.evidence.receipt_handover_at).toLocaleDateString('fr-FR')}`:'○ Remise non encore confirmée par l’interlocuteur'}{room.evidence.receipt_handover_note?` — ${room.evidence.receipt_handover_note}`:''}</p>{room.evidence.receipt_handover_photo_url&&<img src={room.evidence.receipt_handover_photo_url} alt="Preuve de remise" className="wr-receipt-photo"/>}</div>}{!guide&&allowed('receipt')&&<button disabled={busy} onClick={()=>{setReceiptNote('');setReceiptPhoto(null);setPanel('receipt');}}>{room.buyer?'Confirmer la réception':'Confirmer la remise'}</button>}{!guide&&['payment_report','payment_receive','complete'].map(action=>allowed(action)&&<button key={action} disabled={busy} onClick={()=>void act(action,{version:a.version})}>{{payment_report:'J’ai effectué le paiement',payment_receive:'J’ai reçu le paiement',complete:'Confirmer la clôture'}[action]}</button>)}</>}</>:<p>{room.kind==='announcement'?'Préparez votre dossier puis confirmez sa transmission réelle.':'Le prix et les conditions seront confirmés ici par les deux parties.'}</p>}{allowed('rating')&&<section id="wr-rating" tabIndex={-1}><h3>Évaluer cet échange</h3>{[1,2,3,4,5].map(rating=><button key={rating} disabled={busy} aria-label={`${rating} étoiles`} onClick={()=>void act('rating',{rating})}>{rating} ★</button>)}</section>}</section></details>
 <section className="wr-conversation" aria-label="Conversation">
 <h2>Conversation</h2>
  {room.message_cursor&&<button disabled={busy} onClick={()=>void roomCall('get',{deal_room_id:id,before_message:room.message_cursor}).then(d=>setRoom(current=>current?.deal_room_id===d.deal_room_id?{...current,message_cursor:d.message_cursor,messages:mergeMessages(d.messages,current.messages)}:current)).catch(()=>setError('Historique momentanément indisponible.'))}>Messages précédents</button>}<div className="wr-messages" aria-live="polite">{room.messages?.map((m:any)=><article className={m.author_kind==='bot'?'bot':m.mine?'mine':''} key={m.id}><small>{m.author_kind==='bot'?'BOT':m.mine?'Vous':'Interlocuteur'}{m.created_at&&waouhDateTime(m.created_at)&&<> · <time dateTime={m.created_at}>{waouhDateTime(m.created_at)}</time></>}</small><p>{m.text}</p></article>)}</div>
 {!room.messages?.length&&<p className="wr-muted">Les messages de cet échange apparaîtront ici.</p>}
 </section></>:!error&&<p className="wr-loading" role="status">Ouverture de l’échange…</p>}
 </div>
 {canWrite&&room&&<form className="wr-composer" onSubmit={e=>{e.preventDefault();void act('message',{text:message}).then(d=>{if(d){setMessage('');sessionStorage.removeItem(`waouh.room.draft:${user.id}:${id}`);window.requestAnimationFrame(()=>chatScroll.current?.querySelector('.wr-messages article:last-child')?.scrollIntoView?.({block:'end'}));}});}}><label><span className="sr-only">Votre message</span><textarea id="wr-message" placeholder="Votre réponse…" rows={1} value={message} maxLength={2000} onChange={e=>{setMessage(e.target.value);sessionStorage.setItem(`waouh.room.draft:${user.id}:${id}`,e.target.value);}}/></label><button className="wr-primary" aria-label="Envoyer" disabled={busy||!message.trim()}><Send size={18}/><span className="sr-only">Envoyer</span></button></form>}
 {activeRoom&&room&&bot&&room.is_owner&&!room.closed&&<p className="wr-bot-footer">Bot mène cet échange. Vous pouvez reprendre la main à tout moment.</p>}
 {review!=null&&room&&a&&<div className="wr-overlay" role="dialog" aria-modal="true" aria-label="Relire les conditions">
  <section className="wr-sheet">
   <button disabled={busy} onClick={()=>setReview(null)}>Fermer</button>
   <h2>Relire les conditions</h2>
   {reviewChanged&&<p className="wr-notice" role="alert">{staleAgreementMessage}</p>}
   <p>Version {a.version}</p>
   <dl>{Object.entries(a.terms).filter(([k])=>!['workflow_version','delivery_fee'].includes(k)).map(([k,v])=>
    <div key={k}><dt>{termLabel(k)}</dt><dd>{termValue(k,v)}</dd></div>)}
    {agreementTotal(room).fees>0&&<div><dt>Frais retenus</dt><dd>{money(agreementTotal(room).fees)}</dd></div>}
    <div className="wr-total"><dt>Total</dt><dd>{money(agreementTotal(room).amount)}</dd></div>
   </dl>
   {limit&&<p>{limit.label} · {money(limit.value)} · Visible uniquement par vous</p>}
   {reviewChanged?<button className="wr-primary" onClick={()=>setReview(a.version)}>Relire la version {a.version}</button>:
    <>{canAccept&&<button className="wr-primary" disabled={busy} onClick={()=>void act('accept',{version:review}).then(d=>{if(d)setReview(null);})}>Confirmer la version {review}</button>}
    {allowed('propose')&&(!bot||!room.is_owner)&&<button disabled={busy} onClick={()=>{setReview(null);propose();}}>Contre-proposer</button>}
    {allowed('reject')&&!confirmations.mine&&<button disabled={busy} onClick={()=>void act('reject',{version:review}).then(d=>{if(d)setReview(null);})}>Refuser cette version</button>}</>}
  </section>
 </div>}
 {detail&&<div className="wr-overlay" role="dialog" aria-modal="true" aria-label="Détail de l’offre"><section className="wr-sheet"><button onClick={()=>setDetail(null)}>Fermer</button><ProductGallery photos={resultPhotos(detail)} title={detail.subject}/><h2>{detail.subject}</h2><p>{money(detail.price_min??detail.price_max)} · {detail.city}</p><p>{detail.condition||'État à préciser'}</p>{error&&<p className="wr-error" role="alert">{error}</p>}{offerReachable(detail)?<><button className="wr-primary" disabled={busy} onClick={()=>void open(detail)}>Écrire au vendeur</button><button disabled={busy} onClick={()=>void open(detail,true)}>Confier à Bot</button></>:detail.source_url?<a className="wr-primary" href={detail.source_url} target="_blank" rel="noopener noreferrer">Voir l’annonce d’origine</a>:<p className="wr-muted">Contact non disponible pour cette offre.</p>}</section></div>}
 {panel==='outcome'&&room&&<div className="wr-overlay" role="dialog" aria-modal="true" aria-label="Répondre au dossier"><section className="wr-sheet"><button disabled={busy} onClick={()=>setPanel('')}>Fermer</button><h2>Répondre au dossier</h2><p>Le candidat sera informé de votre réponse. Elle ne pourra plus être modifiée.</p><label>Note pour le candidat (facultatif)<textarea value={outcomeNote} maxLength={500} onChange={e=>setOutcomeNote(e.target.value)} placeholder="Ex. : entretien lundi à 10 h"/></label>{(['retained','declined'] as const).map(outcome=><button key={outcome} className={outcome==='retained'?'wr-primary':undefined} disabled={busy||(outcomeNote.trim().length>0&&outcomeNote.trim().length<3)} onClick={()=>void act('application_outcome',{outcome,...(outcomeNote.trim()?{text:outcomeNote.trim()}:{})}).then(d=>{if(d){setPanel('');setOutcomeNote('');}})}>{outcome==='retained'?'Retenir ce dossier':'Ne pas retenir'}</button>)}</section></div>}
 {panel&&panel!=='outcome'&&room&&<div className="wr-overlay" role="dialog" aria-modal="true" aria-label={panel==='mandate'?'Mandat Bot':panel==='receipt'?(room.buyer?'Confirmer la réception':'Confirmer la remise'):'Proposition'}><section className="wr-sheet"><button disabled={busy} onClick={()=>setPanel('')}>Fermer</button><h2>{panel==='mandate'?'Confier à Bot':panel==='receipt'?(room.buyer?'Confirmer la réception':'Confirmer la remise'):'Votre proposition'}</h2>{((panel==='offer'&&room.current_offer_version!==offerVersion)||(panel==='mandate'&&room.mandate_revision!==mandateRevision))&&<p role="alert">Ce dossier a changé. Fermez puis relisez les informations avant de confirmer.</p>}{panel==='receipt'?<><details className="wr-journey-progress"><summary>Ajouter une note ou une photo</summary><label>Note<textarea value={receiptNote} maxLength={500} onChange={e=>setReceiptNote(e.target.value)}/></label><label>Photo<input type="file" accept="image/*" disabled={receiptUploading} onChange={e=>void addReceiptPhoto(e.target.files)}/></label></details>{receiptUploading&&<p role="status">Envoi de la photo…</p>}{receiptPhoto&&<img src={receiptPhoto} alt="Photo jointe" className="wr-receipt-photo"/>}<button className="wr-primary" disabled={busy||receiptUploading} onClick={()=>void act('receipt',{version:a?.version,...(receiptNote.trim()?{text:receiptNote.trim()}:{}),...(receiptPhoto?{photo_url:receiptPhoto}:{})}).then(d=>{if(d){setPanel('');setReceiptNote('');setReceiptPhoto(null);}})}>{room.buyer?'J’ai reçu':'J’ai remis'}</button></>:panel==='mandate'?<><p>Bot choisit la meilleure offre, négocie dans votre plafond et revient si besoin.</p>{room.buyer===false?<label>Prix plancher privé · F<input type="number" min="1" value={rules.price_floor} onChange={e=>setRules({...rules,price_floor:e.target.value})}/></label>:<label>Budget total maximal · F<input type="number" min="1" value={rules.budget_max} onChange={e=>setRules({...rules,budget_max:e.target.value})}/></label>}<details className="wr-mandate-more"><summary>Personnaliser</summary><label>Mode<select value={rules.mode} onChange={e=>setRules({...rules,mode:e.target.value})}><option value="assisted">Assisté</option><option value="semi_autonomous">Semi-auto</option><option value="autonomous">Autonome</option></select></label><label>Offre de départ · F (facultatif)<input type="number" min="1" value={rules.initial_offer} onChange={e=>setRules({...rules,initial_offer:e.target.value})}/></label><label>Durée<select value={rules.duration_hours} onChange={e=>setRules({...rules,duration_hours:Number(e.target.value)})}><option value={24}>24 h</option><option value={72}>72 h</option><option value={168}>7 jours</option></select></label><label>Relances<select value={rules.max_followups} onChange={e=>setRules({...rules,max_followups:Number(e.target.value)})}><option value={0}>0</option><option value={1}>1</option><option value={2}>2</option></select></label><div className="wr-grid">{['active_start','active_end'].map(k=><label key={k}>{k==='active_start'?'Début':'Fin'} · Bénin<input type="time" value={rules[k as 'active_start']} onChange={e=>setRules({...rules,[k]:e.target.value})}/></label>)}</div></details><button className="wr-primary" disabled={busy||room.mandate_revision!==mandateRevision||(rules.mode==='autonomous'&&!(Number(room.buyer===false?rules.price_floor:rules.budget_max)>0))} onClick={()=>void act('delegate',{mandate_revision:mandateRevision,confirmed:true,rules:{...rules,budget_max:room.buyer===false?null:rules.budget_max?Number(rules.budget_max):null,price_floor:room.buyer===false&&rules.price_floor?Number(rules.price_floor):null,initial_offer:room.buyer===false?null:rules.initial_offer?Number(rules.initial_offer):null}}).then(d=>{if(d)setPanel('');})}>Confirmer le mandat</button></>:<><label className="wr-offer-price">{serviceOffer?'Montant · F CFA':'Prix hors livraison · F CFA'}<input type="number" inputMode="numeric" min="1" value={terms.amount} onChange={e=>setTerms({...terms,amount:e.target.value})}/></label>{(!serviceOffer||delivery.mode==='delivery')&&<div className="wr-segment" role="radiogroup" aria-label="Remise"><button type="button" role="radio" aria-checked={delivery.mode==='pickup'} data-on={delivery.mode==='pickup'} onClick={()=>setDelivery({...delivery,mode:'pickup'})}>Retrait en main propre</button><button type="button" role="radio" aria-checked={delivery.mode==='delivery'} data-on={delivery.mode==='delivery'} onClick={()=>setDelivery({...delivery,mode:'delivery'})}>Livraison</button></div>}{delivery.mode==='delivery'&&<div className="wr-delivery"><label>Adresse de livraison<input autoComplete="street-address" value={delivery.address} onChange={e=>setDelivery({...delivery,address:e.target.value})} placeholder="Ex. : Cotonou, Haie Vive, près de la pharmacie"/></label><label>Frais de livraison · F (facultatif)<input type="number" inputMode="numeric" min="0" value={delivery.fee} onChange={e=>setDelivery({...delivery,fee:e.target.value})}/></label></div>}{serviceOffer&&<div className="wr-grid">{(['scope','deadline'] as const).map(k=><label key={k}>{LABELS[k]}<input value={terms[k]} onChange={e=>setTerms({...terms,[k]:e.target.value})}/></label>)}</div>}<details className="wr-mandate-more"><summary>Conditions{terms.deadline&&terms.payment?' · '+terms.deadline+' · '+terms.payment:''}</summary>{(['quantity','scope','deadline','payment','exclusions','expected_result'] as const).filter(k=>!serviceOffer||!['scope','deadline'].includes(k)).map(k=><label key={k}>{LABELS[k]}<input type={['amount','quantity'].includes(k)?'number':'text'} inputMode={['amount','quantity'].includes(k)?'numeric':undefined} value={terms[k]} onChange={e=>setTerms({...terms,[k]:e.target.value})}/></label>)}</details><button className="wr-primary" disabled={busy||room.current_offer_version!==offerVersion||Object.values(terms).some(v=>!v.trim())||(delivery.mode==='delivery'&&delivery.address.trim().length<5)} onClick={()=>void act('propose',{version:offerVersion,terms:{...terms,amount:Number(terms.amount),quantity:Number(terms.quantity),...(!serviceOffer||delivery.mode==='delivery'?{delivery_mode:delivery.mode}:{}),...(delivery.mode==='delivery'?{delivery_address:delivery.address.trim(),...(Number(delivery.fee)>0?{delivery_fee:Number(delivery.fee)}:{})}:{})}}).then(d=>{if(d)setPanel('');})}>Envoyer ces conditions</button></>}</section></div>}
 </main>;
}
