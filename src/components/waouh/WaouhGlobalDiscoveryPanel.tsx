import {WaouhSmartSale} from './WaouhSmartSale';
import { WaouhSellerBrief } from './WaouhSellerBrief';
import {saleHandoff,saleSearchPath,type PublishedSale} from '@/lib/waouh/smartSale';
import {productSnapshot,WaouhProductPresentation} from './WaouhProductPresentation';
import {joinableFirst} from '@/components/waouh/WaouhOfferActions';
import {missionCopy,normalizeMissionKind,normalizeMissionContext,missionCriteria,type MissionContext} from '@/lib/waouh/guidedDiscovery';
import type {GuidedPhase} from '@/lib/waouh/guidedDiscovery';
import {WaouhAutomaticOffers} from './WaouhAutomaticOffers';
import {followAutomaticSearch,automaticFollowRetryable,automaticMissionMessage,type AutomaticMission,type AutomaticSearch} from '@/lib/waouh/automaticMission';
import {Sheet,SheetContent,SheetTitle,SheetDescription} from '@/components/ui/sheet';
import {ArrowLeft,MoreHorizontal,ListChecks} from 'lucide-react';
import './minimal-premium.css';
import {loadAvatarAutonomy} from '@/lib/waouh/avatarAutonomy';
import { WaouhLiveMission,type MissionActivity } from './WaouhLiveMission';
import { WaouhEssentialOffers } from './WaouhEssentialOffers';
import { WaouhBotBanner, WaouhOfferActions } from './WaouhOfferActions';
import { WaouhMarketAnalysis } from './WaouhMarketAnalysis';
import { useInterested } from './useInterested';
import { WaouhOfferComparison } from "./WaouhOfferComparison";
import { WaouhCityField } from "./WaouhCityField";
import { WaouhSellPhotos, WaouhMyArticleCard } from "./WaouhSellPhotos";
import { WaouhJourneyProgress } from "./WaouhJourneyProgress";
import { progressiveNexusDiscovery } from "@/lib/waouh/progressiveDiscovery";
import { WaouhBotNextStep } from "./WaouhBotNextStep";
import { WaouhNexusResultCard } from "./WaouhNexusResultCard";
import { WaouhReasoningFeed, useReasoningFeed } from "./WaouhReasoningFeed";
import { buildSummary, externalSteps, externalUnavailableStep, methodSteps, planSteps, summaryStep, type ReasonSummary } from "@/lib/waouh/liveReasoning";
import { userFacingErrorText } from "@/lib/userFacingError";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2, Camera, ExternalLink, Globe2, Loader2, MapPin, MessageCircle, Radar,
  Search, Send, Share2, Sparkles, Store, Upload, Users, Wifi, WifiOff, LockKeyhole,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { buildWaouhAuthRedirect } from "@/lib/waouhAccessPolicy";
import { supabase } from "@/integrations/supabase/client";
import {
  getNexusSources,
  ingestSharedCommerceSignal,
  listNexusOwnedArticles,
  prepareNexusContact,
  sendNexusDiscoveryContact,
  type NexusOpportunityJourney,
  type NexusDiscoveryMode,
  type NexusDiscoveryResult,
  type NexusMarketReference,
  type NexusDiscoverySource,
  type NexusResolvedDiscoveryMode,
  type NexusSmartDiscoveryPlan,
  type NexusSourceStatus,
} from "@/lib/waouh/nexus";
import { moneyXof } from "@/lib/waouh/agenticClient";
import { WaouhNexusContactSheet } from "./WaouhNexusContactSheet";

const sourceLabel = (key?: string | null) => {
  const value = String(key ?? "");
  const labels: Record<string, string> = {
    waouh_app: "WAOUH",
    partner: "Partenaire",
    whatsapp: "WhatsApp",
    share_to_waouh: "Partagé à WAOUH",
    radar_ia: "Radar IA",
    serpapi: "Web public",
    apify: "Web social",
    google_places: "Google Maps",
    facebook_business: "Facebook",
    instagram_business: "Instagram",
    tiktok_connected: "TikTok",
    telegram_public: "Telegram",
    benin_directory: "Annuaire Bénin",
    b2b_rfq: "B2B / RFQ",
    scout: "Scout terrain",
    voice: "Voix",
    sms_rcs: "SMS/RCS",
    ussd: "USSD",
  };
  return labels[value] ?? (value || "Source");
};

const stateLabel = (source: NexusDiscoverySource) => {
  if (source.operational_state === "live") return "Live";
  if (source.operational_state === "requires_config") return "À configurer";
  if (source.operational_state === "ingest_only") return "Partage / import";
  if (source.operational_state === "planned") return "Préparé";
  return "Désactivé";
};

const errorText = (error: unknown) => userFacingErrorText(error, "load");

type SharedSignalState = Awaited<ReturnType<typeof ingestSharedCommerceSignal>>;
type PreparedContactState = Awaited<ReturnType<typeof prepareNexusContact>> & { result: NexusDiscoveryResult };
type PreparedContactItem = PreparedContactState["contacts"][number];


export function WaouhGlobalDiscoveryPanel({onTools}:{onTools?:()=>void}={}) {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  const requireAuth = (next = "/app/chat"): boolean => {
    if (user) return true;
    navigate(buildWaouhAuthRedirect(next));
    return false;
  };
  const shareImageInput = useRef<HTMLInputElement>(null);
  const queryInputRef = useRef<HTMLInputElement>(null);
  const [queryHint,setQueryHint]=useState('');
  const searchVersion = useRef(0);
  useEffect(() => () => { searchVersion.current += 1; }, []);
  const [urlParams] = useSearchParams();
  const urlMode = urlParams.get("mode");
  const [mode, setMode] = useState<NexusDiscoveryMode>(
    urlMode === "find_sellers" || urlMode === "find_buyers" ? urlMode : "auto",
  );
  const [brief,setBrief]=useState(''),[maxDays,setMaxDays]=useState(''),[priceFloor,setPriceFloor]=useState(''),[quantity,setQuantity]=useState(''),[unit,setUnit]=useState('');
  const [kind,setKind]=useState(urlParams.get('kind')|| (urlMode==='find_buyers'?'vendre':urlMode==='find_sellers'?'acheter':'trouver'));
  const autoStarted = useRef('');
  const saleSeed=useRef<PublishedSale|null>(null);
  const [salePreview,setSalePreview]=useState<PublishedSale|null>(null);
  useEffect(()=>{saleSeed.current=null;setSalePreview(null);},[user?.id]);
  const [resolvedMode, setResolvedMode] = useState<NexusResolvedDiscoveryMode>("find_sellers");
  const [intelligence, setIntelligence] = useState<NexusSmartDiscoveryPlan | null>(null);
  const [query, setQuery] = useState(() => urlParams.get("q") || "");
  const selectedKind=normalizeMissionKind(kind,query,mode);
  const draftContext=normalizeMissionContext({brief,max_days:Number(maxDays)||null,price_floor:Number(priceFloor)||null,quantity:Number(quantity)||null,unit},selectedKind,query);
  const [city, setCity] = useState(() => urlParams.get("city") || "");
  const [budget, setBudget] = useState(() => (urlParams.get("budget") || "").replace(/\D/g, ""));
  const [busy, setBusy] = useState(false);
  const [paused,setPaused]=useState(false),[started,setStarted]=useState(false),[refreshing,setRefreshing]=useState(false),[liveError,setLiveError]=useState('');
  const [discoveryPhase,setDiscoveryPhase]=useState<GuidedPhase>('ready'),[peekResults,setPeekResults]=useState(false);
  const [events,setEvents]=useState<MissionActivity[]>([]);
  const eventId=useRef(0);
  const record=(text:string)=>setEvents(items=>[...items,{id:++eventId.current,at:new Date().toISOString(),text}]);
  const [articleOpen,setArticleOpen]=useState(false),[articleLoading,setArticleLoading]=useState(false),[articles,setArticles]=useState<Awaited<ReturnType<typeof listNexusOwnedArticles>>['articles']>([]),[articleError,setArticleError]=useState('');
  const chooseArticle=async()=>{setArticleOpen(true);setArticleLoading(true);setArticleError('');try{setArticles((await listNexusOwnedArticles()).articles??[]);}catch{setArticleError('Chargement impossible. Réessayez.');}finally{setArticleLoading(false);}};
  const [lastSearch,setLastSearch]=useState<AutomaticSearch|null>(null),[completeSearch,setCompleteSearch]=useState<AutomaticSearch|null>(null);
  const [automatic,setAutomatic]=useState<AutomaticMission|null>(null),[automaticBusy,setAutomaticBusy]=useState(false),[automaticError,setAutomaticError]=useState(''),[automaticRetry,setAutomaticRetry]=useState(0),[activityOpen,setActivityOpen]=useState(false);
  useEffect(()=>{
    let active=true,attempt=0,timer:number|undefined;
    setAutomatic(null);setAutomaticError('');setAutomaticBusy(false);
    if(!user||!completeSearch)return;
    const follow=async()=>{
      if(!active)return;
      setAutomaticBusy(true);
      try{
        const r=await followAutomaticSearch(user.id,completeSearch);
        if(active){setAutomatic(r);setAutomaticError('');if(r.mandate)record(r.mandate.status==='paused'?'Le suivi de cette mission est en pause.':'Le suivi de Bot est enregistré.');}
      }catch(error){
        if(active){
          const retry=automaticFollowRetryable(error)&&attempt<3;
          setAutomaticError(retry?'Je rétablis le suivi automatiquement…':'Le suivi n’a pas pu être enregistré.');
          if(retry){const delay=[5000,15000,30000][attempt++];timer=window.setTimeout(()=>void follow(),delay);}
        }
      }finally{if(active)setAutomaticBusy(false);}
    };
    void follow();return()=>{active=false;clearTimeout(timer);};
  },[completeSearch,user?.id,automaticRetry]);

  const [sellPhotos, setSellPhotos] = useState<string[]>([]);
  const [sellNotes, setSellNotes] = useState("");
  const [results, setResults] = useState<NexusDiscoveryResult[]>([]);
  const [fallback, setFallback] = useState<{widened:boolean;live_search:string|null;watching:boolean}|null>(null);
  const [marketReference,setMarketReference]=useState<NexusMarketReference|null>(null);
  const [sourceMix, setSourceMix] = useState<Record<string, number>>({});
  const [refreshState, setRefreshState] = useState<Record<string, {
    configured?: boolean;
    inserted?: number;
    reason?: string | null;
    surfaces?: Record<string, number>;
  }>>({});
  const [sources, setSources] = useState<NexusSourceStatus | null>(null);
  const [shareText, setShareText] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [shareOrigin, setShareOrigin] = useState("whatsapp");
  const [shareImageUrl, setShareImageUrl] = useState("");
  const [shareImageName, setShareImageName] = useState("");
  const [sharedSignal, setSharedSignal] = useState<SharedSignalState | null>(null);
  const [contact, setContact] = useState<PreparedContactState | null>(null);
  const [contactJourney, setContactJourney] = useState<NexusOpportunityJourney | null>(null);
  const [contactMessage, setContactMessage] = useState("");
  const feed = useReasoningFeed();
  const [reasonSummary, setReasonSummary] = useState<ReasonSummary | null>(null);

  const liveSources = useMemo(
    () => (sources?.registry ?? []).filter((source) => source.operational_state === "live"),
    [sources],
  );

  const loadSources = async () => {
    try {
      setSources(await getNexusSources());
    } catch {
      // Non-blocking: discovery itself can still work.
    }
  };

  useEffect(() => { void loadSources(); }, []);

  const searchEverywhere = async (published?:PublishedSale) => {
    const searchKind=published?'sale':selectedKind;
    const seed=published??saleSeed.current;
    const goal=published?.article.title??query.trim();
    const requestedCity=published?.draft.city??city.trim();
    const sale=searchKind==='sale'&&seed&&seed.article.title===goal?seed:null;
    const articleId=searchKind==='sale'?(sale?.article.article_id??urlParams.get('article_id')??undefined):undefined;
    const inputContext=sale?{...draftContext,brief:sale.draft.description,quantity:sale.draft.quantity,unit:sale.draft.unit}:draftContext;
    if(busy)return;
    if(!goal){setQueryHint('Décrivez votre besoin avant de lancer la recherche.');queryInputRef.current?.focus();return;}
    setQueryHint('');
    const version=++searchVersion.current;
    setBusy(true);setMarketReference(null);setStarted(true);setDiscoveryPhase('understanding');setPeekResults(false);setPaused(false);setRefreshing(false);setLiveError('');setCompleteSearch(null);setResults([]);setFallback(null);setContact(null);setContactJourney(null);
    setLastSearch({goal,city:requestedCity,article_id:articleId,mode:searchKind==='sale'?'sell':searchKind==='purchase'?'buy':'ask',discovery_kind:searchKind,mission_context:inputContext,budget_max:searchKind==='opportunity'||searchKind==='sale'?undefined:Number(budget)||undefined});
    let received=0,indexedReceived=false,followRequest:AutomaticSearch|null=null;
    setEvents([{id:++eventId.current,at:new Date().toISOString(),text:'Recherche lancée selon votre besoin.'}]);
    setReasonSummary(null);
    feed.reset();
    feed.push(planSteps({query:goal,city:requestedCity||undefined,budget:Number(budget)||null}));
    let preferred:Awaited<ReturnType<typeof loadAvatarAutonomy>>|null=null;
    try{
      if(user){try{preferred=await loadAvatarAutonomy();}catch{/* Public discovery remains available; the authenticated follow-up rechecks its own rules. */}}
      if(version!==searchVersion.current)return;
      const requestedBudget=Number(budget)||null;
      const capped=preferred?.budget_max&&requestedBudget?Math.min(preferred.budget_max,requestedBudget):requestedBudget??preferred?.budget_max??null;
      const zone=requestedCity||preferred?.city||'';
      const context=normalizeMissionContext(inputContext,searchKind,goal,searchKind==='sale'?preferred?.price_floor:undefined);
      const request:AutomaticSearch={goal,article_id:articleId,city:zone||undefined,budget_max:!['sale','opportunity'].includes(searchKind)&&capped?capped:undefined,mode:searchKind==='sale'?'sell':searchKind==='purchase'?'buy':'ask',discovery_kind:searchKind,mission_context:context};
      followRequest=request;
      setLastSearch(request);setDiscoveryPhase('collecting');
      const response=await progressiveNexusDiscovery({query:request.goal,mode:searchKind==='sale'?'find_buyers':'find_sellers',discovery_kind:searchKind,mission_context:context,sale_article_id:articleId,city:zone||undefined,budget_max:request.budget_max,limit:24,refresh_external:!!user,smart:!!user},indexed=>{
        if(version!==searchVersion.current)return;
        indexedReceived=true;received=indexed.results.length;setResults(joinableFirst(indexed.results));setResolvedMode(indexed.mode);setRefreshing(!!user);
        record(indexed.results.length?`${indexed.results.length} premières offres reçues.`:'Recherche de nouvelles pistes.');
        feed.push([{id:'partial',tone:'search',text:indexed.results.length?`${indexed.results.length} ${indexed.results.length>1?'premières pistes repérées':'première piste repérée'}.`:'Je continue d’explorer les sources.'}]);
      });
      if(version!==searchVersion.current)return;
      setResults(joinableFirst(response.results));setFallback(response.fallback??null);setMarketReference(response.market_reference??null);setResolvedMode(response.mode);setSourceMix(response.source_mix);setRefreshState(response.refresh??{});setIntelligence(response.intelligence??null);
      const smartBudget=response.intelligence?.budget_max??undefined;
      const final:AutomaticSearch={...request,mode:request.mode,city:zone||response.intelligence?.city||undefined,budget_max:['sale','opportunity'].includes(searchKind)?undefined:request.budget_max??(preferred?.budget_max&&smartBudget?Math.min(preferred.budget_max,smartBudget):smartBudget)};
      setLastSearch(final);setCompleteSearch(final);setDiscoveryPhase('ready');setRefreshing(false);
      if(!city.trim()&&final.city)setCity(final.city);
      if(!budget&&final.budget_max)setBudget(String(Math.round(final.budget_max)));
      record(response.results.length?`${response.results.length} offres reçues. Comparaison mise à jour.`:'Aucune piste compatible pour le moment.');
      const reasonCtx={query:goal,city:zone||response.intelligence?.city||undefined,budget:smartBudget??requestedBudget??undefined};
      const discoveryForReason={results:response.results,source_mix:response.source_mix,refresh:response.refresh};
      const reasonSummaryResult=buildSummary(null,discoveryForReason,reasonCtx);
      setReasonSummary(reasonSummaryResult);
      feed.push([...methodSteps(response.intelligence),...externalSteps(discoveryForReason,reasonCtx),summaryStep(reasonSummaryResult,reasonCtx)]);
      void loadSources();
    }catch(error){if(version!==searchVersion.current)return;setDiscoveryPhase(indexedReceived?'partial':'error');setLiveError(indexedReceived?'Recherche externe indisponible. Vos premières pistes sont conservées.':'Recherche interrompue. Réessayez.');setRefreshing(false);record('Recherche interrompue. Les premières pistes restent accessibles.');feed.push([indexedReceived?externalUnavailableStep():{id:'error',tone:'warn',text:'Recherche interrompue. Réessayez.'}]);if(indexedReceived&&automaticFollowRetryable(error))setCompleteSearch(followRequest);}
    finally{if(version===searchVersion.current)setBusy(false);}
  };

  useEffect(() => {
    const launchKey=[urlParams.get('kind'),urlParams.get('q'),urlParams.get('sale_draft'),urlParams.get('article_id')].join('|');
    if (autoStarted.current===launchKey || urlParams.get("go") !== "1" || !urlParams.get('q')?.trim()) return;
    if(urlParams.get('sale_draft')&&!user)return;
    const seed=saleHandoff(urlParams.get('sale_draft'),user?.id);
    saleSeed.current=seed;setSalePreview(seed);
    autoStarted.current = launchKey;
    void searchEverywhere(seed??undefined);
  }, [user?.id,urlParams]); // eslint-disable-line react-hooks/exhaustive-deps

  const uploadSharedImage = async (file: File) => {
    if (!requireAuth("/app/chat")) return;
    setBusy(true);
    try {
      const extension = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `nexus/${user.id}/shared/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from("waouh-uploads").upload(path, file, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });
      if (error) throw error;
      const { data } = supabase.storage.from("waouh-uploads").getPublicUrl(path);
      setShareImageUrl(data.publicUrl);
      setShareImageName(file.name);
      toast({ title: "Image prête", description: "WAOUH Vision pourra extraire produit, prix, lieu et coordonnées visibles." });
    } catch (error) {
      toast({ title: "Import impossible", description: errorText(error), variant: "destructive" });
    } finally {
      setBusy(false);
      if (shareImageInput.current) shareImageInput.current.value = "";
    }
  };

  const ingestShare = async () => {
    if (!shareText.trim() && !shareImageUrl && !shareUrl.trim()) return;
    if (!requireAuth("/app/chat")) return;
    setBusy(true);
    try {
      const response = await ingestSharedCommerceSignal({
        raw_text: shareText.trim() || undefined,
        image_url: shareImageUrl || undefined,
        source_url: shareUrl.trim() || undefined,
        origin_surface: shareOrigin,
        source_key: shareOrigin === "b2b" ? "b2b_rfq" : "share_to_waouh",
      });
      setSharedSignal(response);
      toast({
        title: "Signal compris par WAOUH",
        description: `${response.signal.intent} · ${response.signal.product_name ?? response.signal.category ?? "contenu commercial"}`,
      });
      setShareText("");
      setShareUrl("");
      setShareImageUrl("");
      setShareImageName("");
      void loadSources();
    } catch (error) {
      toast({ title: "Analyse impossible", description: errorText(error), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const prepareContact = async (result: NexusDiscoveryResult) => {
    if (!requireAuth("/app/chat")) return;
    setBusy(true);
    try {
      const prepared = await prepareNexusContact(result.fabric_id);
      setContact({ ...prepared, result });
      setContactJourney(null);
      const product = result.subject ?? result.category ?? query;
      setContactMessage(`Bonjour, je vous contacte via WAOUH au sujet de « ${product} ». Est-ce toujours disponible / pertinent pour vous ?`);
      if (!prepared.contact_policy.can_reveal) {
        toast({ title: prepared.contact_policy.label, description: prepared.note });
      }
    } catch (error) {
      toast({ title: "Contact indisponible", description: errorText(error), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const openUserInitiatedContact = (channel: string, value: string) => {
    if (!requireAuth("/app/chat")) return;
    if (channel === "phone" || channel === "whatsapp") {
      const digits = value.replace(/\D/g, "");
      if (channel === "whatsapp") window.open(`https://wa.me/${digits}`, "_blank", "noopener,noreferrer");
      else window.location.href = `tel:+${digits}`;
      return;
    }
    if (/^https?:/i.test(value)) window.open(value, "_blank", "noopener,noreferrer");
    if (channel === "email") window.location.href = `mailto:${value}`;
  };

  const sendWithWaouh = async () => {
    if (!contact?.fabric_id || !contactMessage.trim()) return;
    if (!requireAuth("/app/chat")) return;
    setBusy(true);
    try {
      const sent = await sendNexusDiscoveryContact({
        fabric_id: contact.fabric_id,
        mode: resolvedMode === "find_buyers" ? "sell" : "buy",
        message: contactMessage.trim(),
        confirmed: true,
      });
      setContactJourney(sent.journey || null);
      toast({
        title: "Contact WAOUH mis en file",
        description: sent.blind
          ? "Proposition transmise dans WAOUH sans révéler les coordonnées privées."
          : `${sent.channel} · contact …${sent.phone_last4 ?? ""}`,
      });
    } catch (error) {
      toast({ title: "Envoi non autorisé ou indisponible", description: errorText(error), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const activeKind=lastSearch?.discovery_kind??selectedKind;
  const activeContext=normalizeMissionContext(automatic?.mandate?.metadata?.mission_context??lastSearch?.mission_context??draftContext,activeKind,lastSearch?.goal||query);
  const articleSnapshot=automatic?.mandate?.metadata?.article_snapshot;
  const selectedArticle=productSnapshot(articleSnapshot)??(activeKind==='sale'?salePreview?.article:null)??articles.find(a=>a.id===(completeSearch?.article_id??lastSearch?.article_id));
  const interested = useInterested(activeKind, requireAuth, activeKind === "sale" ? selectedArticle?.id : undefined);
  const kindPicker=<label className="wgd wgd-kind">Type de mission<select aria-label="Type de mission" value={selectedKind} disabled={busy} onChange={e=>{setKind(e.target.value);setMode(e.target.value==='sale'?'find_buyers':'find_sellers');setResults([]);setCompleteSearch(null);setLastSearch(null);setStarted(false);}}><option value="purchase">Acheter</option><option value="opportunity">Opportunités</option><option value="service">Services</option><option value="project">Prestations</option><option value="sale">Vendre</option></select></label>;
  return (
    <Card className="wap wap-mission wmn border-0 bg-transparent shadow-none">
      <CardContent className="space-y-3 p-0">
        <Tabs defaultValue="hunt">


          <TabsContent value="hunt" className="space-y-3">
            <div className="wap-scenarios" hidden={started}>{!started&&kindPicker}</div>
            <header className="wmn-head"><button type="button" className="wmn-icon" aria-label="Retour aux missions" onClick={()=>navigate('/app/missions')}><ArrowLeft/></button><div className="wmn-grow"><h1 className="!text-[19px]">{started?discoveryPhase==='ready'?missionCopy[activeKind].title:lastSearch?.goal||query:missionCopy[selectedKind].title}</h1>{started&&<p className="wmn-meta mt-1">{discoveryPhase==='ready'?`${lastSearch?.goal||query} · `:''}{lastSearch?.city||city||'Zone à préciser'}{lastSearch?.budget_max?` · ${moneyXof(lastSearch.budget_max)} max`:''}</p>}</div><button type="button" className="wmn-icon" aria-label="Mes outils de recherche" onClick={onTools}><MoreHorizontal/></button></header>
            {selectedKind==='sale'?<details className="wap-mobile-editor" open={!started}><summary>Mon article</summary><div className="wss-embedded"><WaouhSmartSale key={`${user?.id??'guest'}:${salePreview?.article.article_id??'new'}`} initial={{...salePreview?.draft,title:query,city}} onConnect={()=>requireAuth('/app/nexus?kind=vendre')} onPublished={sale=>{saleSeed.current=sale;setSalePreview(sale);setQuery(sale.article.title);setCity(sale.draft.city);setBrief(sale.draft.description);setQuantity(String(sale.draft.quantity??''));setUnit(sale.draft.unit);if(user)navigate(saleSearchPath(user.id,sale),{replace:true});}}/></div></details>:<><details className="wap-mobile-editor" open={!started}><summary>Modifier mon besoin</summary><div className="rounded-3xl border border-blue-100 bg-white p-3 sm:p-4">{started&&kindPicker}
              <div className="mt-3 flex gap-2">
                <Input
                  ref={queryInputRef}
                  value={query}
                  onChange={(event) => {setQuery(event.target.value);if(queryHint)setQueryHint('');}}
                  onKeyDown={(event) => event.key === "Enter" && void searchEverywhere()}
                  aria-invalid={!!queryHint}
                  aria-label="Votre besoin"
                  className="h-12 rounded-2xl border-blue-100 bg-white"
                  placeholder={missionCopy[selectedKind].placeholder}
                />
              </div>

              {!query.trim() ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(mode === "find_buyers"
                    ? ["10 tonnes de soja", "Mon téléphone", "50 sacs de ciment"]
                    : mode === "find_sellers"
                      ? ["Samsung S25 Cotonou", "Climatiseur 1,5 CV", "Moto d’occasion"]
                      : ["Un S25 fiable à Cotonou", "Vendre 10 tonnes de soja", "Plombier à Porto-Novo"]
                  ).map((chip) => (
                    <button key={chip} type="button" onClick={() => setQuery(chip)} className="rounded-full border border-blue-100 bg-white px-3 py-1.5 text-[11px] font-bold text-blue-700 shadow-sm active:scale-95">{chip}</button>
                  ))}
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <WaouhCityField value={city} onChange={setCity} ariaLabel="Ville ou zone" placeholder="Ville ou quartier" />
                  {!['sale','opportunity'].includes(selectedKind) ? (
                    <Input aria-label="Budget maximum en FCFA" value={budget} onChange={(event) => setBudget(event.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Budget FCFA" className="h-11 rounded-2xl border-blue-100 bg-white" />
                  ) : (
                    <div className="flex items-center rounded-2xl border border-dashed border-blue-100 bg-white/60 px-3 text-[11px] font-semibold text-slate-500">Conditions à examiner</div>
                  )}
                </div>
              )}

              {selectedKind!=='purchase'&&<details className="wgd wgd-disclosure"><summary>Préciser mes critères</summary><label className="wmn-field">{selectedKind==='opportunity'?'Mon activité ou profil':'Mon besoin en détail'}<textarea className="wgd-brief" aria-label="Précisions de la mission" value={brief} onChange={e=>setBrief(e.target.value)} maxLength={1500}/></label>{selectedKind==='project'&&<label className="wmn-field">Délai souhaité · jours<input type="number" min={1} max={365} value={maxDays} onChange={e=>setMaxDays(e.target.value)}/></label>}</details>}
              {mode === "find_buyers" && query.trim() && (
                <div className="mt-3 space-y-3">
                  <WaouhSellPhotos photos={sellPhotos} onPhotos={setSellPhotos} notes={sellNotes} onNotes={setSellNotes} />
                  {(sellPhotos.length > 0 || sellNotes.trim()) && (
                    <WaouhMyArticleCard title={query.trim()} city={city} photos={sellPhotos} notes={sellNotes} />
                  )}
                </div>
              )}

              <div className="mt-3 grid gap-2">
                {queryHint && <p role="alert" className="text-[12px] font-semibold text-red-600">{queryHint}</p>}
                <Button className="h-12 w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 font-black text-white shadow-lg shadow-blue-600/25 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60" onClick={() => void searchEverywhere()} disabled={busy}>
                  {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                  Rechercher
                </Button>

              </div>
            </div></details></>}
            {started&&<>{activeKind==='sale'&&selectedArticle&&(['understanding','collecting'].includes(discoveryPhase)||!results.length)&&<WaouhProductPresentation value={selectedArticle} label="Mon article à vendre"/>}{feed.shown.length>0&&<WaouhReasoningFeed steps={feed.shown} running={busy} pending={feed.pending} summary={reasonSummary} onSkip={feed.skip}/>}{!['understanding','collecting'].includes(discoveryPhase)&&!paused&&<button type="button" className="wmn-text" onClick={()=>setActivityOpen(true)}><ListChecks size={15}/>Voir le déroulé de ma recherche</button>}{['understanding','collecting'].includes(discoveryPhase)&&results.length>0&&!peekResults&&<button type="button" className="wmn-secondary" onClick={()=>setPeekResults(true)}>Voir les premières pistes</button>}<Sheet open={activityOpen} onOpenChange={setActivityOpen}><SheetContent side="bottom" className="wmn-sheet" aria-describedby="wmn-search-log"><SheetTitle>Le travail de Bot</SheetTitle><SheetDescription id="wmn-search-log" className="sr-only">Étapes réelles de cette recherche.</SheetDescription><WaouhLiveMission busy={busy} paused={paused} count={results.length} refreshing={refreshing} error={liveError} events={events} onPause={()=>{searchVersion.current++;setBusy(false);setPaused(true);setDiscoveryPhase('paused');setCompleteSearch(null);record('Recherche mise en pause.');feed.skip();}} onResume={()=>void searchEverywhere()}/></SheetContent></Sheet></>}
            {liveError&&<p role="alert" className="wmn-error">{liveError}<button type="button" className="wmn-text" onClick={()=>void searchEverywhere()}>Réessayer</button></p>}
            {started&&!busy&&results.length===0&&<div className="wmn-screen-empty"><h2>{paused?'Recherche en pause':'Aucune piste pour le moment'}</h2><p>{fallback?.watching?'Bot cherche encore et vous prévient dès qu’une offre arrive.':automatic?.mandate?'Bot poursuit le suivi dans vos limites.':'Ajustez votre besoin ou relancez la recherche.'}</p><button type="button" className="wmn-primary" onClick={()=>automatic?.mandate?navigate(`/app/missions?mandate=${automatic.mandate.id}`):void searchEverywhere()}>{automatic?.mandate?missionCopy[activeKind].cta:'Réessayer'}</button></div>}
            {started && activeKind === 'sale' && (!busy || peekResults) && <WaouhSellerBrief summaryOnly
              articleId={selectedArticle?.id} city={lastSearch?.city || city}
              reference={{ asking_price: productSnapshot(selectedArticle)?.price_min, comparable_count: marketReference?.sample_size,
                low: marketReference?.minimum, median: marketReference?.median, high: marketReference?.maximum }}
              results={results.map((row, index) => ({ ...row, index: index + 1, id: row.fabric_id, title: row.subject ?? 'Demande d’achat', source: row.source_key }))} />}
            {results.length>0&&!busy&&(fallback?.widened||fallback?.watching)&&<p className="wmn-text" role="status">{fallback.widened?'Peu d’offres dans votre ville : offres des villes proches ajoutées.':'Bot cherche encore d’autres offres et vous prévient.'}</p>}
            {activeKind!=='sale'&&results.length>0&&(!['understanding','collecting'].includes(discoveryPhase)||peekResults)&&<WaouhMarketAnalysis results={results} city={lastSearch?.city||city} budgetMax={Number(budget)||null} mode={lastSearch?.mode==='sell'?'sell':'buy'} kind={activeKind} missionContext={activeContext} articleId={selectedArticle?.id} query={lastSearch?.goal||query} onInterested={interested}/>}
            {results.length>0&&(!['understanding','collecting'].includes(discoveryPhase)||peekResults)&&<WaouhAutomaticOffers directActions results={results} criteria={{query:lastSearch?.goal||query,city:lastSearch?.city||city,budget:automatic?.mandate?.budget_max??lastSearch?.budget_max??(Number(budget)||null),mode:lastSearch?.mode||'buy',...missionCriteria(activeContext)}} ownArticle={selectedArticle?{...selectedArticle,title:String(selectedArticle.title),quantity:activeContext.quantity,priceFloor:activeContext.price_floor}:undefined} tracking={automaticError||(automatic?.skipped==='paused'?'Bot est en pause.':automatic?.skipped==='article_required'?'Sélectionnez l’article à vendre pour activer le suivi.':automatic?.skipped==='approval_required'?'Votre mode actuel demande une validation des actions.':automatic?.mandate?automaticMissionMessage(automatic.mandate):undefined)} actionLabel={busy?'Recherche en cours…':automaticBusy?'Préparation du suivi…':automatic?.mandate?'Suivre Bot':automaticError?'Réessayer le suivi':automatic?.skipped==='paused'?'Réactiver Bot':automatic?.skipped==='approval_required'?(activeKind==='opportunity'?'Activer la veille':'Choisir cette piste'):automatic?.skipped==='article_required'?'Choisir mon article':user?'Continuer à chercher de nouvelles offres':'Connexion pour le suivi'} onAction={()=>{if(busy)return; if(automatic?.mandate)navigate(`/app/missions?mandate=${automatic.mandate.id}`);else if(!user)requireAuth(window.location.pathname+window.location.search);else if(automatic?.skipped==='paused')navigate('/app/avatar');else if(automatic?.skipped==='article_required'){void chooseArticle();}else if(automatic?.skipped==='approval_required'){if(activeKind==='opportunity')setCompleteSearch(current=>current?{...current,confirmed_watch:true}:null);else navigate('/app/missions?view=suivi');}else if(!completeSearch&&lastSearch)setCompleteSearch(lastSearch);else setAutomaticRetry(v=>v+1);}} manualChoice={activeKind!=='opportunity'&&automatic?.skipped==='approval_required'} onPriorityChange={value=>setCompleteSearch(current=>current?{...current,comparison_priority:value}:null)} renderActions={(result,ctx)=>{const contact=<WaouhNexusContactSheet fabricId={result.fabric_id} title={result.subject||'Offre'} sourceUrl={result.source_url} contactabilityLevel={result.contact_policy.level} mode={lastSearch?.mode||'buy'} purpose={['service','project'].includes(activeKind)?'service':activeKind==='opportunity'?'announcement':'product'}/>;return <WaouhOfferActions result={result} alternates={ctx?.ranked??results} onDetails={ctx?.openDetails} mode={lastSearch?.mode||'buy'} kind={activeKind} missionContext={activeContext} articleId={completeSearch?.article_id ?? selectedArticle?.id} city={lastSearch?.city||city} budgetMax={automatic?.mandate?.budget_max??lastSearch?.budget_max??(Number(budget)||null)} requireAuth={requireAuth} saleAction={activeKind==='sale'?contact:undefined} contactAction={contact}/>;}} renderBanner={(top,followAction,trackingText)=><WaouhBotBanner top={top} followAction={followAction} tracking={trackingText} mode={lastSearch?.mode||'buy'} kind={activeKind} missionContext={activeContext} articleId={completeSearch?.article_id ?? selectedArticle?.id} city={lastSearch?.city||city} budgetMax={automatic?.mandate?.budget_max??lastSearch?.budget_max??(Number(budget)||null)} requireAuth={requireAuth}/>}/>}

            <Sheet open={articleOpen} onOpenChange={setArticleOpen}><SheetContent side="bottom" className="wmn-sheet" aria-describedby="wmn-sale-article"><SheetTitle>Mon article à vendre</SheetTitle><SheetDescription id="wmn-sale-article">Choisissez l’article concerné par cette mission.</SheetDescription><div className="wmn">{articleLoading?<p role="status">Chargement…</p>:articles.map(a=><button type="button" className="wmn-setting" key={a.id} onClick={()=>{setCompleteSearch(current=>current?{...current,article_id:a.id}:null);setArticleOpen(false);}}><span className="wmn-grow"><strong>{a.title}</strong><small>{a.price>0?moneyXof(a.price):'Prix à préciser'}</small></span></button>)}{!articleLoading&&!articles.length&&!articleError&&<p className="wmn-description">Publiez d’abord votre article dans votre espace de vente.</p>}{articleError&&<p className="wmn-error" role="alert">{articleError}</p>}</div></SheetContent></Sheet>

            {contact && (
              <div className="rounded-xl border bg-muted/20 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">{contact.actor_name ?? contact.result?.subject ?? "Contact"}</div>
                    <div className="text-[11px] text-muted-foreground">{contact.contact_policy.label}</div>
                  </div>
                  {contact.source_url && (
                    <Button size="sm" variant="ghost" onClick={() => window.open(contact.source_url, "_blank", "noopener,noreferrer")}>
                      <ExternalLink className="mr-1 h-3.5 w-3.5" />Voir la source
                    </Button>
                  )}
                </div>
                {contact.note && <p className="mt-2 text-xs text-muted-foreground">{contact.note}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  {(contact.contacts ?? []).map((item: PreparedContactItem) => (
                    <Button key={item.id} size="sm" variant="outline" onClick={() => openUserInitiatedContact(item.channel, item.value)}>
                      {item.channel === "email" ? "Email" : item.channel === "whatsapp" ? "WhatsApp" : "Appeler"} {item.value_last4 ? `…${item.value_last4}` : ""}
                    </Button>
                  ))}
                </div>
                {contactJourney && <div className="mt-3 space-y-2"><WaouhJourneyProgress journey={contactJourney} /><WaouhNexusContactSheet fabricId={contactJourney.fabric_id} journeyId={contactJourney.id} title={contactJourney.subject || "Opportunité"} mode={contactJourney.mode} sourceUrl={contactJourney.source_url} /></div>}
                {!contactJourney && (contact.contact_policy.can_auto_contact ||
                  contact.contact_policy.can_blind_message ||
                  contact.contact_policy.can_user_confirm_contact) && (
                  <div className="mt-3 space-y-2">
                    <Textarea value={contactMessage} onChange={(event) => setContactMessage(event.target.value)} rows={3} />
                    <Button size="sm" disabled={busy || !contactMessage.trim()} onClick={() => void sendWithWaouh()}>
                      <Send className="mr-1 h-3.5 w-3.5" />
                      {contact.contact_policy.level === "C1"
                        ? "Bot contacte ce professionnel"
                        : contact.contact_policy.can_blind_message
                          ? "Transmettre sans révéler les contacts"
                          : "WAOUH contacte maintenant"}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="share" className="space-y-3">
            <div className="rounded-xl border bg-muted/20 p-3">
              <div className="flex items-center gap-2 text-sm font-semibold"><Share2 className="h-4 w-4" />Partagez une annonce, Bot la comprend</div>
            </div>
            <div className="grid gap-2 sm:grid-cols-[180px_1fr]">
              <Select value={shareOrigin} onValueChange={setShareOrigin}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                  <SelectItem value="telegram">Telegram</SelectItem>
                  <SelectItem value="web">Site / annonce Web</SelectItem>
                  <SelectItem value="b2b">B2B / RFQ</SelectItem>
                  <SelectItem value="other">Autre</SelectItem>
                </SelectContent>
              </Select>
              <Input value={shareUrl} onChange={(event) => setShareUrl(event.target.value)} placeholder="Lien source (optionnel)" />
            </div>
            <input
              ref={shareImageInput}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadSharedImage(file);
              }}
            />
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <Textarea
                value={shareText}
                onChange={(event) => setShareText(event.target.value)}
                rows={5}
                placeholder="Collez le message ou ajoutez une photo"
              />
              <Button
                type="button"
                variant="outline"
                className="h-auto min-h-20 gap-2 sm:w-36 sm:flex-col"
                disabled={busy}
                onClick={() => {
                  if (requireAuth("/app/chat")) shareImageInput.current?.click();
                }}
              >
                {shareImageUrl ? <Camera className="h-5 w-5" /> : <Upload className="h-5 w-5" />}
                <span className="text-xs">{shareImageUrl ? "Changer l’image" : "Capture / photo"}</span>
              </Button>
            </div>
            {shareImageUrl && (
              <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/20 px-3 py-2 text-xs">
                <span className="truncate">📷 {shareImageName || "Image à analyser"}</span>
                <Button size="sm" variant="ghost" onClick={() => { setShareImageUrl(""); setShareImageName(""); }}>Retirer</Button>
              </div>
            )}
            <Button className="w-full" disabled={(!shareText.trim() && !shareImageUrl && !shareUrl.trim()) || busy} onClick={() => void ingestShare()}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Share2 className="mr-2 h-4 w-4" />}
              Analyser avec Bot
            </Button>
            {sharedSignal && (
              <div className="rounded-xl border p-3 text-xs">
                <div className="font-semibold">{sharedSignal.signal.intent} · {sharedSignal.signal.product_name ?? sharedSignal.signal.category ?? "Signal"}</div>
                <div className="mt-1 text-muted-foreground">
                  Compris à {Math.round((sharedSignal.signal.confidence ?? 0) * 100)}%
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="sources" className="space-y-2">
            {(sources?.registry ?? []).map((source) => (
              <div key={source.source_key} className="flex items-center justify-between gap-3 rounded-xl border p-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-sm font-semibold">{source.label}</div>
                    <Badge variant={source.operational_state === "live" ? "secondary" : "outline"}>{stateLabel(source)}</Badge>
                  </div>
                  <div className="mt-1 text-[10px] text-muted-foreground">
                    {source.family} · {source.connector_mode} · BUY {source.supports_buy ? "✓" : "—"} · SELL {source.supports_sell ? "✓" : "—"} · contact {source.default_contactability}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  {source.supports_business && <Building2 className="h-4 w-4 text-muted-foreground" />}
                  <span className="font-semibold">{source.signal_count}</span>
                </div>
              </div>
            ))}
          </TabsContent>
          <details className="wap-mobile-editor"><summary>Autres actions</summary><TabsList className="grid h-11 grid-cols-3 rounded-2xl bg-blue-50/70 p-1">
            <TabsTrigger value="hunt" className="gap-1 rounded-xl text-xs font-bold"><Search className="h-3.5 w-3.5" />Chercher</TabsTrigger>
            <TabsTrigger value="share" className="gap-1 rounded-xl text-xs font-bold"><Share2 className="h-3.5 w-3.5" />Partager</TabsTrigger>
            <TabsTrigger value="sources" className="gap-1 rounded-xl text-xs font-bold"><Radar className="h-3.5 w-3.5" />Réseau</TabsTrigger>
          </TabsList></details>
        </Tabs>
      </CardContent>
    </Card>
  );
}

export default WaouhGlobalDiscoveryPanel;
