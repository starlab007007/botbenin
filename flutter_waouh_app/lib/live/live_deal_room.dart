import 'package:url_launcher/url_launcher.dart';
import 'live_market_analysis.dart';
import 'live_offer_channels.dart';
import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:intl/intl.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../main.dart' show WaouhColors;
import 'live_nexus_service.dart';
import 'live_deal_guidance.dart';
import 'live_product_presentation.dart';
import 'live_reasoning.dart';
import 'live_nexus_find_panel.dart' show LiveReasoningFeed;
import 'live_automatic_offers.dart' show liveOfferReachable;
import 'live_models.dart' show LiveMatch, liveMatchKey;
import 'live_room_journey.dart';
import 'live_room_proposal_sheet.dart';
import 'live_market_verdict.dart';
import 'package:go_router/go_router.dart';

import 'live_date_time.dart';

List<dynamic> mergeRoomMessages(List<dynamic> old,List<dynamic> fresh){final all=<String,dynamic>{for(final m in [...old,...fresh])'${m['id']}':m};return all.values.toList()..sort((a,b){final n='${a['created_at']}'.compareTo('${b['created_at']}');return n!=0?n:'${a['id']}'.compareTo('${b['id']}');});}

String roomErrorCode(Object error){
 dynamic detail;String code='';
 if(error is FunctionException){detail=error.details;if(detail is Map)code='${detail['error']??''}';if(code.isEmpty&&error.status==401)return 'authentication_required';}
 if(code.isEmpty)code=error is StateError?'${error.message}':error.toString();
 return code;
}

String roomError(Object error){
 if(roomErrorCode(error)=='request_already_recorded')return 'Cette demande est déjà enregistrée. Retrouvez l’échange existant depuis vos résultats.';
 return {'authentication_required':'Reconnectez-vous pour retrouver cet échange.',
  'agreement_unavailable_or_changed':'Les conditions ont changé. Relisez la nouvelle version.',
  'budget_exceeded':'Le total dépasse le budget du mandat.',
  'price_floor_not_met':'Le prix proposé est inférieur au prix plancher du mandat.',
  'invalid_delivery_fee':'Indiquez des frais de livraison valides.',
  'existing_thread':'Un échange est déjà en cours avec ce vendeur. Retrouvez-le dans vos discussions.',
  'sale_article_required':'Choisissez votre article à vendre.','application_dossier_required':'Présentez votre candidature en quelques lignes (30 caractères minimum).','own_offer':'Cette piste vous appartient.','application_not_submitted':'Le dossier doit d’abord être transmis.','application_outcome_recorded':'Votre réponse à ce dossier est déjà enregistrée.','invalid_outcome':'Choisissez si le dossier est retenu ou non.','invalid_outcome_note':'La note doit contenir entre 3 et 500 caractères.','agreement_already_confirmed':'L’accord est déjà confirmé. En cas de souci, utilisez « Signaler un problème ».','offer_not_found':'Cette offre n’est plus accessible. Reprenez la recherche.','article_unavailable':'Cette offre n’est plus disponible.','invalid_amount':'Indiquez un montant supérieur à zéro.','article_reserved':'Cet article vient d’être réservé par un autre acheteur. Choisissez une autre offre.','quote_in_xof_required':'Cette offre n’est pas dans un format compatible pour l’instant.','offer_version_changed':'Les conditions ont changé. Relisez la nouvelle version avant de confirmer.','mandate_revision_changed':'Le mandat a changé. Actualisez avant de continuer.','initial_offer_outside_budget':'L’offre de départ doit respecter votre plafond.','takeover_required':'Reprenez la main avant d’écrire ou de proposer.','mandate_expired':'Le mandat est arrivé à échéance. Définissez un nouveau mandat.','invalid_hours':'Vérifiez les horaires du mandat.','invalid_limits':'Choisissez une durée de 1 à 168 heures et au maximum 2 relances.','module_unavailable':'Ce module est actuellement indisponible.','forbidden':'Cet échange est privé.','contact_unavailable':'Ce vendeur ne peut pas être joint pour le moment. Choisissez une autre offre.','legacy_room_requires_reconciliation':'Un échange historique doit être relié avant de continuer.'}[roomErrorCode(error)]??'Cette action n’a pas pu être confirmée. Actualisez puis réessayez.';
}

/// Règles par défaut de « Confier à Bot » — identiques au web.
const Map<String,dynamic> botRoomDefaultRules={'mode':'autonomous','duration_hours':168,'max_followups':2,'active_start':'08:00','active_end':'21:00'};

/// Confirmation courte avant de confier une piste à Bot (même message que le web).
Future<bool> confirmBotDelegation(BuildContext context,{int alternates=0,num? budgetMax,bool selling=false}) async =>
 await showDialog<bool>(context:context,builder:(ctx)=>AlertDialog(
  title:const Text('Confier à Bot'),
  content:Text(selling
   ? 'Bot contacte les acheteurs autorisés et présente le prix de votre annonce. Vous confirmez l’accord final.'
   : alternates>0
   ?'Bot ouvre l’échange et négocie pour vous. Sans réponse, il passe à l’offre suivante (jusqu’à ${alternates+1} pistes). Vous confirmez l’accord final.'
   :'Bot peut écrire seul au vendeur, relancer 2 fois et négocier sans jamais dépasser ${budgetMax!=null&&budgetMax>0?'$budgetMax FCFA':'votre budget'}. Vous confirmez l’accord final.'),
  actions:[TextButton(onPressed:()=>Navigator.pop(ctx,false),child:const Text('Annuler')),FilledButton(onPressed:()=>Navigator.pop(ctx,true),child:const Text('Confirmer'))],
 ))==true;

Future<num?> requestBotLimit(BuildContext context,{bool selling=false,num? initial}) async {
 final controller=TextEditingController(text:initial?.toString()??'');
 final result=await showDialog<num>(context:context,builder:(ctx)=>StatefulBuilder(builder:(ctx,refresh){
  final n=num.tryParse(controller.text.trim());
  final valid=n!=null&&n.isFinite&&n>0&&n<=100000000;
  return AlertDialog(title:const Text('Confirmer le mandat'),content:Column(mainAxisSize:MainAxisSize.min,children:[
   TextField(controller:controller,keyboardType:TextInputType.number,decoration:InputDecoration(labelText:selling?'Prix plancher privé (FCFA)':'Budget total maximal (FCFA)'),onChanged:(_)=>refresh((){})),
   const SizedBox(height:12),const Text('Bot respecte cette limite. Vous validez l’accord final.')
  ]),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Annuler')),FilledButton(onPressed:valid?()=>Navigator.pop(ctx,n):null,child:const Text('Confirmer'))]);
 }));
 WidgetsBinding.instance.addPostFrameCallback((_)=>controller.dispose());
 return result;
}

/// « Confier à Bot » en un geste : ouvre le Deal Room, délègue la négociation avec les
/// règles par défaut et transmet jusqu’à 3 pistes de repli (reprise automatique si pas de réponse).
Future<String> delegateRoomToBot(LiveDealRoomService api,{required String fabricId,String? city,num? budgetMax,num? priceFloor,String? saleArticleId,Iterable<NexusDiscoveryItem> alternates=const []}) async {
 if(saleArticleId==null&&!(budgetMax!=null&&budgetMax.isFinite&&budgetMax>0))throw StateError('budget_required');
 if(saleArticleId!=null&&!(priceFloor!=null&&priceFloor.isFinite&&priceFloor>0))throw StateError('price_floor_required');
 final opened=await api.call('open',{'fabric_id':fabricId,if(city!=null&&city.trim().isNotEmpty)'city':city.trim(),'budget_max':saleArticleId==null?budgetMax:null,if(saleArticleId!=null)'sale_article_id':saleArticleId,'confirmed':false});
 final id='${opened['deal_room_id']}';
 final cascade=alternates.where((a)=>a.fabricId.isNotEmpty&&a.fabricId!=fabricId).take(3).map((a)=><String,dynamic>{'fabric_id':a.fabricId,if(a.city!=null)'city':a.city}).toList();
 final rules=<String,dynamic>{...botRoomDefaultRules,'budget_max':saleArticleId==null?budgetMax:null,if(saleArticleId!=null)'price_floor':priceFloor,if(cascade.isNotEmpty)...{'cascade_candidates':cascade,'cascade_step':1,'cascade_max_steps':1+cascade.length}};
 await api.call('delegate',{'deal_room_id':id,'mandate_revision':opened['mandate_revision']??0,'confirmed':true,'rules':rules});
 return id;
}

/// Suivi du contact d’un vendeur sans application, visible uniquement par le demandeur (même texte que le web).
String? externalContactText(dynamic contact) {
  if (contact is! Map) return null;
  final status = contact['delivery_status'] ?? (contact['status'] == 'stopped'
      ? 'stopped' : contact['last_reply_at'] != null ? 'replied'
      : contact['channel'] == 'link' ? 'link_shared' : 'waiting');
  return const {
    'stopped': 'Ne souhaite pas être contacté',
    'replied': 'Réponse reçue',
    'delivered': 'Invitation remise sur WhatsApp',
    'sent': 'Invitation envoyée · remise à confirmer',
    'failed': 'Invitation en échec',
    'queued': 'Invitation en attente d’envoi',
    'link_shared': 'Lien d’invitation disponible',
    'waiting': 'Contact en préparation',
  }[status] ?? 'Contact en préparation';
}

/// Une négociation est déjà commencée avec ce vendeur : on la reprend au lieu d'en ouvrir une seconde.
class LiveExistingThread implements Exception {
  const LiveExistingThread(this.thread);
  final Map<String, dynamic> thread;
  @override
  String toString() => 'existing_thread';
}

class LiveDealRoomService {
 LiveDealRoomService(this.client);
 final SupabaseClient client;
 Future<Map<String,dynamic>> call(String action,[Map<String,dynamic> payload=const {}]) async {
  final session=client.auth.currentSession;if(session==null)throw StateError('Connectez-vous pour conserver cet échange.');
  final prefs=await SharedPreferences.getInstance();
  final key='waouh.room.request.${session.user.id}.${base64Url.encode(utf8.encode(jsonEncode([action,payload])))}';
  final body=Map<String,dynamic>.from(payload);
  final read=['get','events','list','delivery'].contains(action);
  if(!read){var request=prefs.getString(key);if(request==null){final random=Random.secure();final hex=List<int>.generate(16,(_)=>random.nextInt(256)).map((n)=>n.toRadixString(16).padLeft(2,'0')).join();request='${hex.substring(0,8)}-${hex.substring(8,12)}-4${hex.substring(13,16)}-8${hex.substring(17,20)}-${hex.substring(20)}';await prefs.setString(key,request);}body['request_id']=request;}
  final FunctionResponse result;
  try{result=await client.functions.invoke('waouh-deal-room',body:{'action':action,'payload':body},headers:{'Authorization':'Bearer ${session.accessToken}'});}
  on FunctionException catch(e){final d=e.details;if(d is Map&&d['error']=='existing_thread'&&d['thread'] is Map){await prefs.remove(key);throw LiveExistingThread(Map<String,dynamic>.from(d['thread'] as Map));}throw StateError(d is Map&&d['error']!=null?'${d['error']}':'request_failed');}
  if(client.auth.currentUser?.id!=session.user.id)throw StateError('Votre compte a changé.');
  final data=result.data;if(data is! Map||data['ok']!=true)throw StateError('${data is Map?data['error']:'Action non confirmée'}');
  if(!read)await prefs.remove(key);
  return Map<String,dynamic>.from(data['data'] as Map);
 }
}

class LiveDealRoomScreen extends StatefulWidget {
 const LiveDealRoomScreen({super.key,this.roomId,this.query,this.city,this.componentId,this.fabricId,this.delegate=false,this.service,this.ownerScope,this.saleArticleId,this.decisionVersion,this.embedded=false,this.onClose,this.onResolved});
 final bool embedded;final VoidCallback? onClose;
 final void Function(String id,String title)? onResolved;
 final String? roomId,query,city,componentId,fabricId,saleArticleId,decisionVersion;final bool delegate;final LiveDealRoomService? service;final String? ownerScope;
 @override State<LiveDealRoomScreen> createState()=>_LiveDealRoomScreenState();
}
class _LiveDealRoomScreenState extends State<LiveDealRoomScreen> with WidgetsBindingObserver {
 late final SupabaseClient client;late final LiveDealRoomService api;late final LiveNexusService nexus;
 late final TextEditingController query,city;final budget=TextEditingController(),message=TextEditingController();
 Map<String,dynamic>? room;List<Map<String,dynamic>> rooms=[];List<NexusDiscoveryItem> offers=[];
 bool delegationShown=false,decisionOpened=false;String? draftRoom;
 final messageFocus=FocusNode();
 final chatScroll=ScrollController();
 int? reviewVersion;
 String? roomId;String kind='purchase',error='',notice='';bool busy=false,searching=false,refreshing=false,botTakeover=false;int generation=0;
 Timer? timer;StreamSubscription<AuthState>? auth;String? owner;String seen='';Timer? pollTimer;
 Duration pollDelay(){
  final r=room;if(r==null)return const Duration(seconds:10);
  final st=(r['agreement'] as Map?)?['status'];
  if(r['closed']==true||st=='completed')return const Duration(seconds:60);
  if(st=='accepted'&&((r['agreement'] as Map)['terms'] as Map)['delivery_mode']=='delivery'&&(r['delivery'] as Map?)?['status']!='delivered')return const Duration(seconds:5);
  if(st=='proposed'||r['control_mode']=='bot'&&st!='accepted')return const Duration(seconds:3);
  return const Duration(seconds:10);
 }
 void schedulePoll(){timer?.cancel();timer=Timer(pollDelay(),(){if(!mounted)return;if((roomId!=null||(widget.fabricId==null&&widget.componentId==null))&&WidgetsBinding.instance.lifecycleState==AppLifecycleState.resumed)unawaited(load());schedulePoll();});}
 static const termLabels={'amount':'Prix','quantity':'Quantité','scope':'Périmètre','deadline':'Remise / délai','exclusions':'Exclusions','expected_result':'Résultat attendu','payment':'Paiement','delivery_mode':'Remise','delivery_address':'Adresse de livraison','delivery_fee':'Frais de livraison'};
 String termValue(String k,Object? v){if(k=='delivery_mode')return v=='delivery'?'Livraison par un livreur':'Retrait en main propre';if(k=='delivery_fee'||(k=='amount'&&(num.tryParse('$v')??0)>0))return money(v);return '$v';}

 // Raisonnement en direct pendant la recherche (même fil que le chat et le web).
 final reasonKey=GlobalKey();final List<ReasonStep> reasonShown=[],reasonQueue=[];Timer? reasonTimer;ReasonSummary? reasonSummary;
 void pushReason(List<ReasonStep> steps){reasonQueue.addAll(steps);reasonTimer??=Timer.periodic(const Duration(milliseconds:650),(_){if(!mounted)return;if(reasonQueue.isEmpty){reasonTimer?.cancel();reasonTimer=null;setState((){});return;}setState(()=>reasonShown.add(reasonQueue.removeAt(0)));followReason();});}
 // Suit l'étape en cours : la dernière ligne du raisonnement reste visible pendant la recherche.
 void followReason(){WidgetsBinding.instance.addPostFrameCallback((_){final c=reasonKey.currentContext;if(mounted&&c!=null)Scrollable.ensureVisible(c,duration:const Duration(milliseconds:300),alignment:1.0,alignmentPolicy:ScrollPositionAlignmentPolicy.keepVisibleAtEnd);});}
 void skipReason(){reasonTimer?.cancel();reasonTimer=null;setState((){reasonShown.addAll(reasonQueue);reasonQueue.clear();});}
 @override void initState(){super.initState();client=widget.service?.client??Supabase.instance.client;api=widget.service??LiveDealRoomService(client);nexus=LiveNexusService(client);query=TextEditingController(text:widget.query);city=TextEditingController(text:widget.city??'Cotonou');roomId=widget.roomId;owner=widget.ownerScope??client.auth.currentUser?.id;WidgetsBinding.instance.addObserver(this);unawaited(load());schedulePoll();auth=client.auth.onAuthStateChange.listen((_){if(owner!=(widget.ownerScope??client.auth.currentUser?.id)){owner=widget.ownerScope??client.auth.currentUser?.id;generation++;setState((){room=null;rooms=[];offers=[];reviewVersion=null;seen='';busy=false;message.clear();budget.clear();});unawaited(load());}});}
 @override void dispose(){timer?.cancel();reasonTimer?.cancel();auth?.cancel();messageFocus.dispose();chatScroll.dispose();WidgetsBinding.instance.removeObserver(this);for(final c in [query,city,budget,message]){c.dispose();}super.dispose();}
 @override void didChangeAppLifecycleState(AppLifecycleState state){if(state==AppLifecycleState.resumed&&(roomId!=null||(widget.fabricId==null&&widget.componentId==null)))unawaited(load());}
 Future<void> load() async {
  if(busy||refreshing)return;if(owner==null){if(mounted)setState(()=>error=roomError(StateError('authentication_required')));return;}refreshing=true;final v=generation;
  try{
   final data=roomId!=null
    ? await api.call('get',{'deal_room_id':roomId,'since':seen})
    : widget.fabricId!=null
     ? await api.call('open',{'fabric_id':widget.fabricId,'confirmed':!widget.delegate,if(widget.saleArticleId!=null)'sale_article_id':widget.saleArticleId})
     : widget.componentId!=null
      ? await api.call('adopt',{'component_id':widget.componentId})
      : await api.call('list');
   if(data['unchanged']==true)return;if(roomId!=null)seen='${data['hash']??''}';
   if(!mounted||generation!=v)return;
   final nextId=data['deal_room_id']?.toString();if(nextId!=null&&draftRoom!=nextId){draftRoom=nextId;final prefs=await SharedPreferences.getInstance();if(!mounted||generation!=v)return;message.text=prefs.getString('waouh.room.draft.$owner.$nextId')??'';}
   setState((){error='';if(data['deal_room_id']!=null){room={...data,'messages':mergeRoomMessages(room?['deal_room_id']==data['deal_room_id']?(room?['messages'] as List? ?? []):[],data['messages'] as List? ?? [])};roomId='${data['deal_room_id']}';
      if(!decisionOpened&&widget.decisionVersion!=null){
        decisionOpened=true;
        if((data['agreement'] as Map?)?['status']=='proposed'&&canConfirmAgreement(data)) {
          reviewVersion=int.tryParse(widget.decisionVersion!);
        }
      }
    }else{rooms=(data['rooms'] as List? ?? []).map((e)=>Map<String,dynamic>.from(e as Map)).toList();}});if(nextId!=null)widget.onResolved?.call(nextId,'${data['title']??'Échange'}');if(widget.delegate&&!delegationShown&&room!=null){delegationShown=true;await mandate();}
  }on LiveExistingThread catch(e){if(mounted&&generation==v)resumeThread(e.thread);}catch(e){if(mounted&&generation==v)setState(()=>error=roomError(e));}finally{refreshing=false;}
 }
 void resumeThread(Map<String,dynamic> t) {
  final router=GoRouter.of(context);final threadId='${t['thread_id']}',articleId='${t['article_id']}';
  final match=LiveMatch(key:liveMatchKey(articleId,'buyer',null,threadId),articleId:articleId,role:'buyer',title:'${t['title']??'Annonce'}',lastAt:DateTime.now(),threadId:threadId,negotiationId:t['negotiation_id']?.toString(),price:double.tryParse('${t['price']}'),city:t['city']?.toString(),source:'results_interested');
  widget.onClose?.call();
  router.go(Uri(path:'/app/chat',queryParameters:{'match_key':match.key}).toString(),extra:match);
 }
 Future<Map<String,dynamic>?> act(String action,[Map<String,dynamic> p=const {}]) async {
  if(busy)return null;final v=++generation;setState((){busy=true;error='';notice='';});
  try{final d=await api.call(action,{if(roomId!=null)'deal_room_id':roomId,...p});if(!mounted||v!=generation)return null;setState((){if(d['deal_room_id']!=null){room={...d,'messages':mergeRoomMessages(room?['deal_room_id']==d['deal_room_id']?(room?['messages'] as List? ?? []):[],d['messages'] as List? ?? [])};roomId='${d['deal_room_id']}';}});return d;}
  on LiveExistingThread catch(e){if(mounted&&v==generation)resumeThread(e.thread);return null;}
  catch(e){
   if(mounted&&v==generation){
    setState(()=>error=roomError(e));
    if(const ['offer_version_changed','agreement_unavailable_or_changed'].contains(roomErrorCode(e))){
      seen='';setState(()=>busy=false);await load();
    }
   }
   return null;
  }
  finally{if(mounted&&v==generation)setState(()=>busy=false);}
 }
 void showError(){if(!mounted||error.isEmpty)return;final m=ScaffoldMessenger.maybeOf(context);m?.hideCurrentSnackBar();m?.showSnackBar(SnackBar(content:Text(error)));}
 Future<void> search() async {if(searching||query.text.trim().length<3)return;final v=++generation;final ctx=ReasonContext(query:query.text,city:city.text.trim().isEmpty?null:city.text.trim(),budget:double.tryParse(budget.text));
  reasonTimer?.cancel();reasonTimer=null;reasonQueue.clear();FocusManager.instance.primaryFocus?.unfocus();
  setState((){searching=true;error='';reasonShown.clear();reasonSummary=null;});pushReason(planSteps(ctx));
  try{final d=await nexus.searchProgressive(query:query.text,city:city.text,budgetMax:double.tryParse(budget.text),findSellers:true,discoveryKind:kind,onIndexed:(d){if(!mounted||v!=generation)return;setState(()=>offers=d.results);final n=d.results.length;pushReason([ReasonStep(id:'res-first',tone:n>0?ReasonTone.found:ReasonTone.search,text:n>1?'$n premières offres dans WAOUH.':n==1?'Une première offre dans WAOUH.':'Rien encore dans WAOUH.'),const ReasonStep(id:'res-more',tone:ReasonTone.search,text:'Je cherche aussi chez les partenaires et en ligne.')]);});
   if(mounted&&v==generation){final base=buildSummary(const [],d,ctx);final reach=d.results.where(liveOfferReachable).length;final summary=ReasonSummary(found:base.found,inZone:base.inZone,contactable:reach,bestPrice:base.bestPrice,nextSteps:[if(reach>0)'Choisissez une offre ou confiez-la à Bot : il écrit et négocie.' else 'Ouvrez l’annonce d’origine pour joindre le vendeur.',...base.nextSteps.where((t)=>!t.startsWith('Choisissez une offre')&&!t.startsWith('Je peux contacter'))].take(3).toList());setState((){offers=d.results;reasonSummary=summary;});pushReason([...discoveryResultSteps(d.results,ctx,reachable:liveOfferReachable),summaryStep(summary,ctx)]);}}
  catch(_){if(mounted&&v==generation){setState(()=>error='Recherche partielle. Réessayez.');pushReason(const [ReasonStep(id:'res-partial',tone:ReasonTone.warn,text:'Une partie n’a pas répondu. Les offres reçues restent affichées.')]);}}finally{if(mounted)setState(()=>searching=false);}}
 Future<void> open(NexusDiscoveryItem item,{bool delegate=false}) async {
  final d=await act('open',{'fabric_id':item.fabricId,'city':city.text,'budget_max':double.tryParse(budget.text),'confirmed':!delegate});if(d==null)showError();if(d!=null&&delegate&&mounted)await mandate();
 }
 String when(dynamic value){final date=DateTime.tryParse('$value');return date==null?'À préciser':DateFormat('dd/MM/yyyy à HH:mm').format(date.toUtc().add(const Duration(hours:1)))+' · Bénin';}
 String money(dynamic n) {
  final value=num.tryParse('$n');
  return value==null?'À préciser':'${NumberFormat.decimalPattern('fr_FR').format(value)} F';
 }
 Widget deliveryBox(){
  final d=room?['delivery'] as Map?;final st='${d?['status']??'pending'}';final buyer=d?['is_buyer']==true;final name=d?['courier_name'];
  final text=st=='assigned'?'Livreur assigné${name!=null?' : $name':''}. ${buyer?'Donnez-lui le code à la remise.':'Remettez-lui l’article.'}':st=='picked_up'?'Commande en route.':st=='delivered'?'Livré.':'Un livreur va être assigné automatiquement.';
  return Padding(padding:const EdgeInsets.symmetric(vertical:8),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[Text(text),if(d?['code']!=null)Text('Code de remise : ${d!['code']}',style:const TextStyle(fontSize:20,fontWeight:FontWeight.bold))]));
 }
 Widget button(String text,VoidCallback fn,{bool primary=false,bool enabled=true})=>Padding(padding:const EdgeInsets.only(top:8),child:primary?FilledButton(onPressed:busy||!enabled?null:fn,child:Text(text)):OutlinedButton(onPressed:busy||!enabled?null:fn,child:Text(text)));
 Widget card(List<Widget> children)=>Card(child:Padding(padding:const EdgeInsets.all(16),child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:children)));
 Widget field(String label,TextEditingController c,{bool number=false})=>Padding(padding:const EdgeInsets.symmetric(vertical:8),child:TextField(controller:c,onChanged:(_){if(c==message){unawaited(SharedPreferences.getInstance().then((prefs)=>prefs.setString('waouh.room.draft.$owner.$roomId',message.text)));}},keyboardType:number?TextInputType.number:TextInputType.text,decoration:InputDecoration(labelText:label,border:const OutlineInputBorder())));
 Future<Map<String,String>?> form(String title,Map<String,String> values,{Set<String> numeric=const {}}) async {
  final formOwner=owner;
  final controls=values.map((k,v)=>MapEntry(k,TextEditingController(text:v)));
  final labels={'mode':'Mode : assisted / semi_autonomous / autonomous','budget_max':'Plafond · F','initial_offer':'Offre de départ · F (facultatif)','duration_hours':'Durée en heures (1–168)','max_followups':'Relances (0–2)','active_start':'Début · HH:MM · Bénin','active_end':'Fin · HH:MM · Bénin','amount':'Prix total · F','quantity':'Quantité','scope':'Périmètre','deadline':'Remise / délai','exclusions':'Exclusions','expected_result':'Résultat attendu','payment':'Paiement convenu','delivery_mode':'Remise','delivery_address':'Adresse de livraison (si livraison)','delivery_fee':'Frais de livraison · F (facultatif)','text':'Votre message'};
  final result=await showDialog<Map<String,String>>(context:context,builder:(ctx)=>AlertDialog(title:Text(title),content:SizedBox(width:450,child:SingleChildScrollView(child:Column(mainAxisSize:MainAxisSize.min,children:controls.entries.map((e)=>e.key=='delivery_mode'?DropdownButtonFormField<String>(initialValue:e.value.text,decoration:const InputDecoration(labelText:'Remise'),items:const [DropdownMenuItem(value:'pickup',child:Text('Retrait en main propre')),DropdownMenuItem(value:'delivery',child:Text('Livraison par un livreur'))],onChanged:(v)=>e.value.text=v!):e.key=='mode'?DropdownButtonFormField<String>(initialValue:e.value.text,decoration:const InputDecoration(labelText:'Mode'),items:const [DropdownMenuItem(value:'assisted',child:Text('Assisté')),DropdownMenuItem(value:'semi_autonomous',child:Text('Semi-auto')),DropdownMenuItem(value:'autonomous',child:Text('Autonome'))],onChanged:(v)=>e.value.text=v!):field(labels[e.key]??e.key,e.value,number:numeric.contains(e.key))).toList()))),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Annuler')),FilledButton(onPressed:()=>Navigator.pop(ctx,controls.map((k,c)=>MapEntry(k,c.text.trim()))),child:const Text('Confirmer'))]));
  WidgetsBinding.instance.addPostFrameCallback((_){for(final c in controls.values){c.dispose();}});return mounted&&owner==formOwner?result:null;
 }
 // Mandat en un geste : seul le plafond est visible ; le reste est rangé dans « Personnaliser ».
 Future<void> mandate() async {
  final r=room;if(r==null)return;
  final sheetOwner=owner,revision=r['mandate_revision'];
  final selling=r['buyer']==false;
  final cap=TextEditingController(text:selling?'':budget.text),initial=TextEditingController(),start=TextEditingController(text:'${botRoomDefaultRules['active_start']}'),end=TextEditingController(text:'${botRoomDefaultRules['active_end']}');
  String mode='${botRoomDefaultRules['mode']}';int hours=botRoomDefaultRules['duration_hours'] as int,followups=botRoomDefaultRules['max_followups'] as int;
  InputDecoration deco(String label)=>InputDecoration(labelText:label,border:const OutlineInputBorder());
  final ok=await showModalBottomSheet<bool>(context:context,isScrollControlled:true,useSafeArea:true,backgroundColor:Colors.white,
   builder:(ctx)=>StatefulBuilder(builder:(ctx,update)=>Padding(
    padding:EdgeInsets.fromLTRB(20,22,20,20+MediaQuery.of(ctx).viewInsets.bottom),
    child:SingleChildScrollView(child:Column(mainAxisSize:MainAxisSize.min,crossAxisAlignment:CrossAxisAlignment.stretch,children:[
     Row(children:[Image.asset('assets/bot/bot_avatar.png',width:36),const SizedBox(width:10),const Expanded(child:Text('Confier à Bot',style:TextStyle(fontSize:19,fontWeight:FontWeight.w600)))]),
     const SizedBox(height:8),
     const Text('Bot choisit la meilleure offre, négocie dans votre plafond et revient si besoin.',style:TextStyle(fontSize:13,color:Colors.black54)),
     const SizedBox(height:16),
     TextField(controller:cap,keyboardType:TextInputType.number,decoration:deco(selling?'Prix plancher privé · F':'Budget total maximal · F')),
     Theme(data:Theme.of(ctx).copyWith(dividerColor:Colors.transparent),child:ExpansionTile(tilePadding:EdgeInsets.zero,title:const Text('Personnaliser',style:TextStyle(fontSize:13,fontWeight:FontWeight.w600)),children:[
      DropdownButtonFormField<String>(initialValue:mode,decoration:deco('Mode'),items:const [DropdownMenuItem(value:'assisted',child:Text('Assisté')),DropdownMenuItem(value:'semi_autonomous',child:Text('Semi-auto')),DropdownMenuItem(value:'autonomous',child:Text('Autonome'))],onChanged:(v)=>update(()=>mode=v??mode)),
      const SizedBox(height:10),
      TextField(controller:initial,keyboardType:TextInputType.number,decoration:deco('Offre de départ · F (facultatif)')),
      const SizedBox(height:10),
      DropdownButtonFormField<int>(initialValue:hours,decoration:deco('Durée'),items:const [DropdownMenuItem(value:24,child:Text('24 h')),DropdownMenuItem(value:72,child:Text('72 h')),DropdownMenuItem(value:168,child:Text('7 jours'))],onChanged:(v)=>update(()=>hours=v??hours)),
      const SizedBox(height:10),
      DropdownButtonFormField<int>(initialValue:followups,decoration:deco('Relances'),items:const [DropdownMenuItem(value:0,child:Text('0')),DropdownMenuItem(value:1,child:Text('1')),DropdownMenuItem(value:2,child:Text('2'))],onChanged:(v)=>update(()=>followups=v??followups)),
      const SizedBox(height:10),
      Row(children:[Expanded(child:TextField(controller:start,decoration:deco('Début · Bénin'))),const SizedBox(width:10),Expanded(child:TextField(controller:end,decoration:deco('Fin · Bénin')))]),
      const SizedBox(height:8),
     ])),
     const SizedBox(height:12),
     FilledButton(onPressed:()=>Navigator.pop(ctx,true),child:const Text('Confier à Bot')),
     TextButton(onPressed:()=>Navigator.pop(ctx,false),child:const Text('Annuler')),
    ])),
   )),
  );
  final rules={'mode':mode,'budget_max':selling?null:num.tryParse(cap.text.replaceAll(RegExp(r'[^0-9.]'),'')),if(selling)'price_floor':num.tryParse(cap.text.replaceAll(RegExp(r'[^0-9.]'),'')),'initial_offer':selling?null:num.tryParse(initial.text.replaceAll(RegExp(r'[^0-9.]'),'')),'duration_hours':hours,'max_followups':followups,'active_start':start.text.trim(),'active_end':end.text.trim()};
  WidgetsBinding.instance.addPostFrameCallback((_){for(final c in [cap,initial,start,end]){c.dispose();}});
  if(ok!=true||!mounted||owner!=sheetOwner)return;
  await act('delegate',{'mandate_revision':revision,'confirmed':true,'rules':rules});
 }
 // « Confier à Bot » depuis la recherche de cet écran : un geste, avec les autres offres en repli.
 Future<void> delegateFromSearch(NexusDiscoveryItem item) async {
  if(busy)return;
  final alternates=offers.where((o)=>o.fabricId!=item.fabricId).take(3).toList();
  final confirmedLimit=await requestBotLimit(context,initial:num.tryParse(budget.text)??item.priceMin??item.priceMax);
  if(confirmedLimit==null||!mounted)return;
  final v=++generation;setState((){busy=true;error='';notice='';});
  try{final id=await delegateRoomToBot(api,fabricId:item.fabricId,city:city.text,budgetMax:confirmedLimit,alternates:alternates);if(mounted&&v==generation)setState((){roomId=id;botTakeover=true;notice='Bot a pris en charge votre démarche, de bout en bout. Vous êtes prévenu à chaque étape et vous gardez la main.';});}
  catch(e){if(mounted&&v==generation)setState(()=>error=roomError(e));}
  finally{if(mounted&&v==generation)setState(()=>busy=false);}
  if(mounted&&v==generation&&roomId!=null)await load();
 }
 Future<void> propose() async {
  final snapshot=room;
  final account=owner;
  if(snapshot==null)return;
  final terms=await showModalBottomSheet<Map<String,dynamic>>(
   context:context, useSafeArea:true, isScrollControlled:true, showDragHandle:true,
   builder:(_)=>LiveRoomProposalSheet(room:snapshot),
  );
  if(terms==null||!mounted||owner!=account||roomId!=snapshot['deal_room_id'])return;
  if(room?['current_offer_version']!=snapshot['current_offer_version']){
   setState(()=>error='Les conditions ont changé. Relisez la nouvelle version.');
   return;
  }
  await act('propose',{'version':snapshot['current_offer_version'],'terms':terms});
 }
 Future<void> shareSeller(bool open)async{final d=await act('share_link');if(d==null||d['url']==null)return;final out=open?'${d['text']}':'${d['url']}';try{await Clipboard.setData(ClipboardData(text:out));if(mounted)setState(()=>notice=open?'Message copié. Collez-le dans la discussion de l’annonce.':'Lien copié. Envoyez-le au vendeur par le moyen de votre choix.');}catch(_){if(mounted)setState(()=>notice=out);}final src=d['source_url'];if(open&&src is String&&src.isNotEmpty){final uri=Uri.tryParse(src);if(uri!=null)await launchUrl(uri,mode:LaunchMode.externalApplication);}}
 Future<void> copyInvite()async{final d=await act('invite');if(d?['token']==null)return;try{await Clipboard.setData(ClipboardData(text:'https://bot.bj/app/premium#invite=${d!['token']}'));if(mounted)setState(()=>notice='Invitation copiée. Partagez-la pour que l’interlocuteur rejoigne cet échange.');}catch(_){if(mounted)setState(()=>notice='Invitation préparée : https://bot.bj/app/premium#invite=${d!['token']}');}}
 Future<void> receiptPanel() async {
  final r=room;
  if(r==null)return;
  final buyer=r['buyer']==true;
  final version=r['current_offer_version'];
  final account=owner;
  final id=roomId;
  var note='';
  String? photoUrl;
  var uploading=false;
  final confirmed=await showModalBottomSheet<bool>(
   context:context,isScrollControlled:true,useSafeArea:true,showDragHandle:true,
   builder:(ctx)=>StatefulBuilder(builder:(ctx,update)=>Padding(
    padding:EdgeInsets.fromLTRB(20,4,20,20+MediaQuery.viewInsetsOf(ctx).bottom),
    child:SingleChildScrollView(child:Column(mainAxisSize:MainAxisSize.min,crossAxisAlignment:CrossAxisAlignment.stretch,children:[
     Text(buyer?'Réception':'Remise',style:Theme.of(ctx).textTheme.titleLarge),
     ExpansionTile(
      title:const Text('Ajouter une note ou une photo'),
      tilePadding:EdgeInsets.zero,
      expandedCrossAxisAlignment:CrossAxisAlignment.stretch,
      children:[
       TextFormField(initialValue:note,maxLength:500,maxLines:2,onChanged:(value)=>note=value,decoration:const InputDecoration(labelText:'Note')),
       OutlinedButton.icon(
        onPressed:uploading?null:()async{
         update(()=>uploading=true);
         try{
          final file=await ImagePicker().pickImage(source:ImageSource.gallery,imageQuality:82,maxWidth:1600);
          if(file==null||!ctx.mounted)return;
          final url=await nexus.uploadSharedImage(file);
          if(ctx.mounted)update(()=>photoUrl=url);
         }catch(_){
          if(ctx.mounted)ScaffoldMessenger.of(ctx).showSnackBar(const SnackBar(content:Text('Photo non ajoutée.')));
         }finally{
          if(ctx.mounted)update(()=>uploading=false);
         }
        },
        icon:uploading?const SizedBox(width:16,height:16,child:CircularProgressIndicator(strokeWidth:2)):const Icon(Icons.add_a_photo_outlined,size:18),
        label:Text(photoUrl!=null?'Changer la photo':'Ajouter une photo'),
       ),
      ],
     ),
     if(photoUrl!=null)Padding(padding:const EdgeInsets.only(bottom:10),child:ClipRRect(borderRadius:BorderRadius.circular(12),child:Image.network(photoUrl!,height:120,fit:BoxFit.cover))),
     FilledButton(onPressed:uploading?null:()=>Navigator.pop(ctx,true),child:Text(buyer?'J’ai reçu':'J’ai remis')),
    ])),
   )),
  );
  if(confirmed==true&&mounted&&owner==account&&roomId==id){
   await act('receipt',{'version':version,if(note.trim().isNotEmpty)'text':note.trim(),if(photoUrl!=null)'photo_url':photoUrl});
  }
 }
 Widget _receiptRow(String label,dynamic at,String note,dynamic photo)=>Padding(
  padding:const EdgeInsets.only(bottom:8),
  child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
   Text('${at!=null?'✓':'○'} $label',style:TextStyle(fontSize:13,fontWeight:FontWeight.w600,color:at!=null?const Color(0xFF087E70):Colors.black54)),
   if(note.trim().isNotEmpty)Padding(padding:const EdgeInsets.only(top:3),child:Text(note.trim(),style:const TextStyle(fontSize:12,color:Colors.black87))),
   if(photo is String&&photo.isNotEmpty)Padding(padding:const EdgeInsets.only(top:6),child:ClipRRect(borderRadius:BorderRadius.circular(10),child:Image.network(photo,height:90,width:90,fit:BoxFit.cover))),
  ]),
 );
 Widget _receiptStatus(Map evidence){
  final hasAny=evidence['receipt_at']!=null||evidence['receipt_handover_at']!=null;
  if(!hasAny)return const SizedBox.shrink();
  return Container(
   margin:const EdgeInsets.only(bottom:10),
   padding:const EdgeInsets.all(12),
   decoration:BoxDecoration(color:const Color(0xFFF8FAFC),borderRadius:BorderRadius.circular(14),border:Border.all(color:const Color(0xFFE2E8F0))),
   child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
    _receiptRow('Demandeur · réception',evidence['receipt_at'],'${evidence['receipt_note']??''}',evidence['receipt_photo_url']),
    _receiptRow('Interlocuteur · remise',evidence['receipt_handover_at'],'${evidence['receipt_handover_note']??''}',evidence['receipt_handover_photo_url']),
   ]),
  );
 }
 // Annonceur : réponse au dossier transmis (retenu / non retenu), définitive.
 Future<void> outcomePanel() async {
  final r=room;if(r==null)return;
  final sheetOwner=owner;final note=TextEditingController();
  final choice=await showModalBottomSheet<String>(context:context,isScrollControlled:true,useSafeArea:true,backgroundColor:Colors.white,
   builder:(ctx)=>StatefulBuilder(builder:(ctx,update){
    final text=note.text.trim();final valid=text.isEmpty||text.length>=3;
    return Padding(padding:EdgeInsets.fromLTRB(20,22,20,20+MediaQuery.of(ctx).viewInsets.bottom),child:SingleChildScrollView(child:Column(mainAxisSize:MainAxisSize.min,crossAxisAlignment:CrossAxisAlignment.stretch,children:[
     const Text('Répondre au dossier',style:TextStyle(fontSize:19,fontWeight:FontWeight.w600)),
     const SizedBox(height:8),
     const Text('Le candidat sera informé de votre réponse. Elle ne pourra plus être modifiée.',style:TextStyle(fontSize:13,color:Colors.black54)),
     const SizedBox(height:16),
     TextField(controller:note,maxLength:500,maxLines:3,onChanged:(_)=>update((){}),decoration:const InputDecoration(labelText:'Note pour le candidat (facultatif)',border:OutlineInputBorder())),
     const SizedBox(height:12),
     FilledButton(onPressed:valid?()=>Navigator.pop(ctx,'retained'):null,child:const Text('Retenir ce dossier')),
     const SizedBox(height:8),
     OutlinedButton(onPressed:valid?()=>Navigator.pop(ctx,'declined'):null,child:const Text('Ne pas retenir')),
     TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Annuler')),
    ])));
   }));
  final text=note.text.trim();
  WidgetsBinding.instance.addPostFrameCallback((_)=>note.dispose());
  if(choice==null||!mounted||owner!=sheetOwner)return;
  await act('application_outcome',{'outcome':choice,if(text.isNotEmpty)'text':text});
 }
 Future<void> guideAction(String action)async{
  final r=room;if(r==null||!roomGuideActions.contains(action))return;
  final account=owner,a=r['agreement'] as Map?,version=r['current_offer_version'];
  if(action=='refresh'){await load();return;}
  if(action=='invite'){await copyInvite();return;}
  if(action=='propose'){await propose();return;}
  if(action=='message'){
   messageFocus.requestFocus();
   scrollLatest();
   return;
  }
  if(action=='receipt'){await receiptPanel();return;}
  if(action=='application_outcome'){await outcomePanel();return;}
  if(action=='review'&&a!=null){openAgreementReview(a['version'] as int);return;}
  if(action=='rating'){final score=await showDialog<int>(context:context,builder:(ctx)=>AlertDialog(title:const Text('Évaluer cet échange'),content:Wrap(spacing:8,children:[for(var n=1;n<=5;n++)OutlinedButton(onPressed:()=>Navigator.pop(ctx,n),child:Text('$n ★'))]),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Plus tard'))]));if(score!=null&&mounted&&owner==account)await act('rating',{'rating':score});return;}
  if(action=='issue'){await showDialog<void>(context:context,builder:(ctx)=>AlertDialog(title:const Text('Problème signalé'),content:Text('${(r['evidence'] as Map?)?['issue']??'La clôture est suspendue.'}'),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Fermer'))]));return;}
  await act(action,{if(['payment_report','payment_receive','complete','approve_step'].contains(action))'version':version,if(['takeover','resume_bot','approve_step'].contains(action))'mandate_revision':r['mandate_revision'],if(action=='resume_bot')'confirmed':true,if(action=='application_submit')'confirmation':'submitted'});
 }
 bool canConfirmAgreement(Map<String,dynamic> data) {
  final agreement=data['agreement'] as Map?;
  final mine=data['is_owner']==true?'owner_accepted_at':'provider_accepted_at';
  return agreement?[mine]==null&&(data['allowed_actions'] as List? ?? []).contains('accept');
 }

 num agreementFees(Map<String,dynamic> data) {
  final terms=(data['agreement'] as Map?)?['terms'] as Map?;
  final total=data['agreement_total'] as Map?;
  return num.tryParse('${total?['fees']??terms?['delivery_fee']??0}')??0;
 }

 num agreementAmount(Map<String,dynamic> data) {
  final terms=(data['agreement'] as Map?)?['terms'] as Map?;
  final total=data['agreement_total'] as Map?;
  return num.tryParse('${total?['amount']}') ??
   ((num.tryParse('${terms?['amount']}')??0)+agreementFees(data));
 }

 String? privateLimit(Map<String,dynamic> data) {
  if(data['is_owner']!=true) return null;
  final mandate=data['mandate'] as Map?;
  final floor=num.tryParse('${mandate?['price_floor']}');
  final budget=num.tryParse('${mandate?['budget_max']}');
  if(floor!=null) return 'Votre prix plancher · ${money(floor)} · Visible uniquement par vous';
  if(budget!=null) return 'Votre budget maximal · ${money(budget)} · Visible uniquement par vous';
  return null;
 }

 Widget agreementProgress(Map<String,dynamic> data, Map agreement) {
  final mine=agreement[data['is_owner']==true?'owner_accepted_at':'provider_accepted_at']!=null;
  final other=agreement[data['is_owner']==true?'provider_accepted_at':'owner_accepted_at']!=null;
  final count=(mine?1:0)+(other?1:0);
  return Semantics(liveRegion:true,child:Container(
   padding:const EdgeInsets.all(12),
   decoration:BoxDecoration(color:const Color(0xFFEDF3FF),borderRadius:BorderRadius.circular(16)),
   child:Text('$count confirmation${count==1?'':'s'} sur 2',
    style:const TextStyle(fontWeight:FontWeight.w700)),
  ));
 }

 final reviewKey=GlobalKey();
 void openAgreementReview(int version) {
  setState(()=>reviewVersion=version);
  WidgetsBinding.instance.addPostFrameCallback((_){
   final target=reviewKey.currentContext;
   if(mounted&&target!=null) Scrollable.ensureVisible(target);
  });
 }

 Widget agreementReview(Map<String,dynamic> data, Map agreement) {
  final version=agreement['version'] as int;
  final changed=version!=reviewVersion;
  final limit=privateLimit(data);
  return KeyedSubtree(key:reviewKey,child:card([
   Text('Relire les conditions',style:Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight:FontWeight.w800)),
   if(changed)Semantics(liveRegion:true,child:const Text('Les conditions ont changé. Relisez la nouvelle version.')),
   Text('Version $version'),
   for(final entry in (agreement['terms'] as Map).entries.where((e)=>!['workflow_version','delivery_fee'].contains(e.key)))
    Text('${termLabels[entry.key]??'Condition'} · ${termValue('${entry.key}',entry.value)}'),
   if(agreementFees(data)>0) Text('Frais retenus · ${money(agreementFees(data))}'),
   Text('Total · ${money(agreementAmount(data))}',style:Theme.of(context).textTheme.titleMedium),
   if(limit!=null) Text(limit),
   if(changed) button('Relire la version $version',()=>setState(()=>reviewVersion=version),primary:true)
   else if(canConfirmAgreement(data)) ...[
    button('Confirmer la version $version',()async{
     final accepted=await act('accept',{'version':version});
     if(accepted!=null&&mounted)setState(()=>reviewVersion=null);
    },primary:true),
    if((data['allowed_actions'] as List? ?? []).contains('propose') &&
       (data['control_mode'] != 'bot' || data['is_owner'] != true))
     button('Contre-proposer',() async {
      setState(()=>reviewVersion=null);
      await propose();
     }),
    if((data['allowed_actions'] as List? ?? []).contains('reject'))
     button('Refuser cette version',()async{
      final result=await act('reject',{'version':version});
      if(result!=null&&mounted)setState(()=>reviewVersion=null);
     }),
   ],
   button('Fermer',()=>setState(()=>reviewVersion=null)),
  ]));
 }

 void leaveRoom() {
  if(widget.onClose!=null){widget.onClose!();return;}
  if(Navigator.of(context).canPop()){
   Navigator.of(context).pop();
   return;
  }
  final router=GoRouter.maybeOf(context);
  if(widget.roomId!=null||widget.fabricId!=null||widget.componentId!=null){
   router?.go('/app/chat');
   return;
  }
  generation++;
  setState((){roomId=null;room=null;reviewVersion=null;seen='';message.clear();});
  unawaited(load());
 }

 void scrollLatest(){
  WidgetsBinding.instance.addPostFrameCallback((_){
   if(mounted&&chatScroll.hasClients)unawaited(chatScroll.animateTo(chatScroll.position.maxScrollExtent,duration:const Duration(milliseconds:180),curve:Curves.easeOut));
  });
 }
 Future<void> sendMessage() async {
  final text=message.text.trim(), account=owner, id=roomId;
  if(text.isEmpty||busy||id==null)return;
  final d=await act('message',{'text':text});
  if(d!=null&&mounted&&owner==account&&roomId==id){
   message.clear();final prefs=await SharedPreferences.getInstance();await prefs.remove('waouh.room.draft.$account.$id');
   scrollLatest();
  }
 }
 Widget chatComposer(){
  return DecoratedBox(decoration:const BoxDecoration(color:Colors.white,border:Border(top:BorderSide(color:Color(0xFFE0EBE9)))),
   child:Padding(padding:const EdgeInsets.fromLTRB(12,8,12,8),child:Row(crossAxisAlignment:CrossAxisAlignment.end,children:[
    Expanded(child:TextField(key:const ValueKey('waouh-room-composer'),controller:message,focusNode:messageFocus, minLines:1,maxLines:4,maxLength:2000,
     onChanged:(value){final key='waouh.room.draft.$owner.$roomId';unawaited(SharedPreferences.getInstance().then((prefs)=>prefs.setString(key,value)));},
     decoration:InputDecoration(labelText:'Votre message',hintText:'Votre réponse…',counterText:'',isDense:true,filled:true,fillColor:const Color(0xFFF6FAF9),
      border:OutlineInputBorder(borderRadius:BorderRadius.circular(24),borderSide:const BorderSide(color:Color(0xFFD9E8E5)))))),
    const SizedBox(width:8),
    ValueListenableBuilder<TextEditingValue>(valueListenable:message,builder:(_,value,__)=>IconButton.filled(tooltip:'Envoyer',icon:const Icon(Icons.send_rounded),onPressed:busy||value.text.trim().isEmpty?null:sendMessage)),
   ])));
 }
 Widget roomHeader(Map<String,dynamic> data,Map? agreement,Map? guide){
  final steps=guide?['steps'];
  final completed=steps is List?steps.whereType<Map>().where((step)=>step['state']=='complete').length:0;
  final progress=steps is List&&steps.isNotEmpty?completed/steps.length:0.0;
  return ColoredBox(color:Colors.white,child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
    if(!widget.embedded&&MediaQuery.viewInsetsOf(context).bottom==0)Padding(padding:const EdgeInsets.fromLTRB(12,8,12,4),child:Row(children:[
     OutlinedButton.icon(onPressed:()=>context.push('/app/chat/waouh'),icon:const Icon(Icons.smart_toy_outlined,size:16),label:const Text('Bot')),
     const SizedBox(width:8),
     Expanded(child:Container(padding:const EdgeInsets.symmetric(horizontal:12,vertical:10),decoration:BoxDecoration(color:const Color(0xFF087F79),borderRadius:BorderRadius.circular(14)),child:const Row(children:[Icon(Icons.forum_outlined,size:17,color:Colors.white),SizedBox(width:7),Expanded(child:Text('DEAL ROOM',style:TextStyle(color:Colors.white,fontWeight:FontWeight.w800),overflow:TextOverflow.ellipsis))]))),
    ])),
    Padding(padding:const EdgeInsets.symmetric(horizontal:12),child:roomHero(data,agreement)),
    LinearProgressIndicator(value:progress,minHeight:4,backgroundColor:const Color(0xFFE5F5F1),color:const Color(0xFF0FAD89),semanticsLabel:guide?['phase_label']?.toString()??'Avancement de l’échange'),
  ]));
 }
 Widget roomHero(Map<String,dynamic> data, Map? agreement) {
  final product=data['product'] as Map?;
  final photos=product?['photos'];
  final photo=photos is List ? photos.whereType<String>().firstOrNull : null;
  final amount=agreement==null ? data['price'] : agreementAmount(data);
  final messages=data['messages'] as List? ?? [];
  final last=messages.lastOrNull;
  final activity=last is Map?liveWaouhDateTime(last['created_at']):liveWaouhDateTime(data['updated_at']);
  return Padding(
   padding:const EdgeInsets.fromLTRB(0,4,0,8),
   child:Row(children:[
    if(photo!=null)...[
     ClipRRect(borderRadius:BorderRadius.circular(12),
      child:Image.network(photo,width:48,height:48,fit:BoxFit.cover,
       errorBuilder:(_,__,___)=>const SizedBox(width:48,height:48,child:Icon(Icons.inventory_2_outlined)))),
     const SizedBox(width:12),
    ],
    Expanded(child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
     Text(data['title']?.toString()??'Échange',maxLines:2,overflow:TextOverflow.ellipsis,
      style:Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight:FontWeight.w800)),
     if(data['city']!=null)Text(data['city'].toString(),maxLines:1,overflow:TextOverflow.ellipsis,
      style:const TextStyle(color:Color(0xFF59677E),fontSize:13)),
     if(activity!=null)Text(activity,maxLines:1,overflow:TextOverflow.ellipsis,style:const TextStyle(fontSize:10,color:Color(0xFF64748B))),
    ])),
    ...[
     const SizedBox(width:8),
     Flexible(child:Column(crossAxisAlignment:CrossAxisAlignment.end,children:[
      Text(amount==null?'Prix à demander':money(amount),textAlign:TextAlign.end,style:const TextStyle(fontWeight:FontWeight.w800,color:Color(0xFF087F79))),
      if(amount!=null)Text(agreement==null?'Prix affiché':'Total',style:const TextStyle(color:Color(0xFF59677E),fontSize:12)),
     ])),
    ],
   ]),
  );
 }

 @override Widget build(BuildContext context){
  final r=room,a=r?['agreement'] as Map?,allowed=(r?['allowed_actions'] as List? ?? []),bot=r?['control_mode']=='bot';
  final guide=r?['guidance'] is Map&&r?['guidance']['schema']=='waouh.room_guidance.v1'?Map<String,dynamic>.from(r!['guidance'] as Map):null;
  final expired=r?['control_mode']!='manual'&&(DateTime.tryParse('${r?['expires_at']}')?.isBefore(DateTime.now())??false);
  final activeRoom=roomId!=null||widget.fabricId!=null||widget.componentId!=null;
  final action=guide?['action']?.toString();
  final awaitingReview=action=='review'&&r!=null&&!canConfirmAgreement(r);
  final canWrite=r!=null&&allowed.contains('message')&&(!bot||r['is_owner']!=true);
  final roomMessages=r?['messages'] as List? ?? [];
  return Theme(data:Theme.of(context).copyWith(colorScheme:Theme.of(context).colorScheme.copyWith(primary:const Color(0xFF087F79))),child:Scaffold(
   backgroundColor:const Color(0xFFF6F8FC),
   appBar:widget.embedded?null:AppBar(
    title:activeRoom?Row(children:[Image.asset('assets/bot/bot_avatar.png',width:38,height:38),const SizedBox(width:8),Expanded(child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[const Text('WAOUH One',style:TextStyle(fontSize:17,fontWeight:FontWeight.w800)),Text(bot?'Deal Room · Bot vous accompagne':'Deal Room · Échange direct',style:const TextStyle(fontSize:12,color:Color(0xFF59677E)),maxLines:1,overflow:TextOverflow.ellipsis)]))]):const Text('WAOUH'),
    backgroundColor:Colors.white,
    centerTitle:false,
    leading:activeRoom?IconButton(tooltip:'Retour',icon:const Icon(Icons.arrow_back),onPressed:leaveRoom):null,
    actions:[IconButton(tooltip:'Actualiser',onPressed:busy?null:load,icon:const Icon(Icons.refresh))],
   ),
   body:SafeArea(child:Column(children:[
   if(activeRoom&&r!=null)roomHeader(r,a,guide),
   Expanded(child:ListView(controller:chatScroll,padding:const EdgeInsets.fromLTRB(12,10,12,16),children:[
   if(notice.isNotEmpty)Card(color:const Color(0xFFECFAF6),child:Padding(padding:const EdgeInsets.all(12),child:Text(notice,style:const TextStyle(color:Color(0xFF087E70))))),if(error.isNotEmpty)Semantics(liveRegion:true,child:Text(error,style:TextStyle(color:Theme.of(context).colorScheme.error))),if(widget.embedded&&error.isNotEmpty)button('Réessayer',load),if(busy||searching)const LinearProgressIndicator(),
   if(!activeRoom)...[
    Row(children:[Image.asset('assets/bot/bot_avatar.png',width:64),const SizedBox(width:12),const Expanded(child:Text('Que cherchez-vous ?',style:TextStyle(fontSize:24,fontWeight:FontWeight.bold)))]),
    LiveDealGuidance(guide:searchRoomGuidance(searching,offers.isNotEmpty)),
    card([field('Votre besoin',query),field('Ville',city),field('Budget max · F',budget,number:true),DropdownButtonFormField<String>(initialValue:kind,items:const [DropdownMenuItem(value:'purchase',child:Text('Produit')),DropdownMenuItem(value:'service',child:Text('Service')),DropdownMenuItem(value:'opportunity',child:Text('Opportunité'))],onChanged:(v)=>setState(()=>kind=v!)),button('Rechercher',search,primary:true)]),
    if(reasonShown.isNotEmpty)KeyedSubtree(key:reasonKey,child:LiveReasoningFeed(steps:reasonShown,running:searching||reasonQueue.isNotEmpty,summary:!searching&&reasonQueue.isEmpty?reasonSummary:null,onSkip:skipReason,showActions:false)),
    if(offers.isNotEmpty)LiveMarketAnalysisCard(results:offers,city:city.text,nexus:nexus,busy:busy,handled:botTakeover,onInterested:(i)=>unawaited(open(i)),onDelegate:(i)=>unawaited(delegateFromSearch(i))),
    for(final item in offers)card([LiveProductGallery(photos:item.photoUrls,title:item.title,detail:true),Text(item.title,style:const TextStyle(fontSize:19,fontWeight:FontWeight.bold)),Text(money(item.priceMin??item.priceMax),style:const TextStyle(fontSize:25,color:WaouhColors.deep)),Text('${item.city??''} · Disponibilité à confirmer'),if(liveOfferReachable(item))...[button('Intéressé',()=>open(item),primary:true),button('Confier à l’avatar',()=>delegateFromSearch(item))]else if((item.sourceUrl??'').isNotEmpty)button('Voir l’annonce d’origine',()=>unawaited(launchUrl(Uri.parse(item.sourceUrl!),mode:LaunchMode.externalApplication)),primary:true)else const Padding(padding:EdgeInsets.only(top:8),child:Text('Contact non disponible',style:TextStyle(color:Color(0xFF64748B)))),LiveDirectContactBar(item:item,nexus:nexus)]),
    for(final row in rooms)ListTile(title:Text('${row['title']}'),trailing:const Icon(Icons.chevron_right),onTap:(){setState(()=>roomId='${row['deal_room_id']}');unawaited(load());}),
   ]else if(r!=null)...[
    if(reviewVersion!=null&&a!=null)
     agreementReview(r,a)
    else
     LiveRoomJourney(
      flow:r['flow'] as Map?,guidance:guide,busy:busy,
      nextAt:bot?liveWaouhDateTime(r['next_run_at']):null,
      actionLabel:((r['flow'] as Map?)?['action_label']??guide?['action_label'])?.toString(),
      onAction:action==null||!roomGuideActions.contains(action)||awaitingReview?null:()=>unawaited(guideAction(action)),
     ),
    if(a?['status']=='proposed'&&a!=null) ...[
     const SizedBox(height:12),
     agreementProgress(r,a),
     if(guide==null&&reviewVersion==null&&canConfirmAgreement(r))
      button('Relire les conditions',()=>openAgreementReview(a['version'] as int),primary:true),
    ],
    if(a?['status']=='accepted'&&(a?['terms'] as Map?)?['delivery_mode']=='delivery')deliveryBox(),
    if(r['is_owner']==true&&bot&&r['closed']!=true&&action!='takeover')
     TextButton(onPressed:busy?null:()=>act('takeover',{'mandate_revision':r['mandate_revision']}),child:const Text('Reprendre la main')),
    if(allowed.contains('application_outcome')&&action!='application_outcome')
     button('Répondre au dossier',outcomePanel,primary:true),
    if(r['evidence'] is Map&&r['evidence']['issue']!=null)
     card([Text('Problème signalé · ${r['evidence']['issue']}')]),
    Card(child:ExpansionTile(
     title:const Text('Détails'), dense:true,
     childrenPadding:const EdgeInsets.fromLTRB(14,0,14,12),
     expandedCrossAxisAlignment:CrossAxisAlignment.stretch,
     children:[
      if(r['product'] is Map)LiveProductPresentation(value:r['product']),
      if(r['market'] is Map)LiveMarketVerdictCard(market:r['market'] as Map,amount:num.tryParse('${a==null?r['price']:(a['terms'] as Map)['amount']}'),amountLabel:a==null?'Prix affiché':'Offre en cours'),
      Text(externalContactText(r['external_contact'])??(r['provider_joined']==true?'Interlocuteur dans l’échange':'Contact à confirmer')),
      if(privateLimit(r) case final limit?) Text(limit),
      if(r['is_owner']==true&&r['expires_at']!=null)Text('Mandat jusqu’au ${when(r['expires_at'])}'),
      if(r['is_owner']==true&&r['closed']!=true&&!['accepted','completed'].contains(a?['status'])&&!bot)button('Confier à Bot',mandate),
      if(r['is_owner']==true&&bot)button('Mettre en pause',()=>act('pause',{'mandate_revision':r['mandate_revision']})),
      if(r['is_owner']==true&&r['control_mode']=='paused'&&!expired&&action!='resume_bot')
       button('Relancer Bot',()=>act('resume_bot',{'mandate_revision':r['mandate_revision'],'confirmed':true})),
      if(r['is_owner']==true&&allowed.contains('approve_step')&&action!='approve_step')
       button('Autoriser l’étape',()=>guideAction('approve_step')),
      for(final alternative in (guide?['alternatives'] as List? ?? []).whereType<Map>())
       if(roomGuideActions.contains(alternative['action']))
        button(alternative['label']?.toString()??'Voir',()=>guideAction(alternative['action'].toString())),
    if(allowed.contains('application_prepare')&&guide?['action']!='application_prepare')button('Préparer ma démarche',()=>act('application_prepare')),
    if(allowed.contains('application_submit')&&guide?['action']!='application_submit')button('Je confirme avoir transmis mon dossier',()=>act('application_submit',{'confirmation':'submitted'})),
    if(r['evidence'] is Map&&r['evidence']['application_outcome']!=null)Container(margin:const EdgeInsets.only(top:8),padding:const EdgeInsets.all(12),decoration:BoxDecoration(color:r['evidence']['application_outcome']=='retained'?const Color(0xFFECFDF5):const Color(0xFFF8FAFC),borderRadius:BorderRadius.circular(12)),child:Text('${r['evidence']['application_outcome']=='retained'?'✓ Candidature retenue':'Candidature non retenue'}${(r['evidence']['application_outcome_note']??'').toString().isNotEmpty?' — ${r['evidence']['application_outcome_note']}':''}',style:TextStyle(fontWeight:FontWeight.w600,color:r['evidence']['application_outcome']=='retained'?const Color(0xFF047857):const Color(0xFF475569))))
    else if(r['evidence'] is Map&&r['evidence']['application_submitted_at']!=null)const Text('Dépôt enregistré. Réponse de l’annonceur attendue.'),
    if((!bot||r['is_owner']!=true)&&allowed.contains('propose')&&guide?['action']!='propose')button('Proposer un prix / des conditions',propose),
    if(r['is_owner']==true&&r['provider_joined']==true&&(
      (r['external_contact'] is Map && const ['failed','queued','link_shared','waiting'].contains(r['external_contact']['delivery_status']))
      || (r['external_contact']==null&&r['events'] is List&&(r['events'] as List).any((e)=>e is Map&&e['event_type']=='seller_pending'))))card([const Text('Vous pouvez aussi partager le lien de cet échange avec votre interlocuteur.'),button('Écrire au vendeur sur sa page',()=>shareSeller(true)),button('Copier le lien à lui envoyer',()=>shareSeller(false))]),
    if(r['provider_joined']!=true&&r['is_owner']==true&&r['external_contact']==null)...[button('Confirmer la prise de contact',()=>act('contact',{'confirmed':true})),if(guide?['action']!='invite')button('Préparer et copier l’invitation',copyInvite),button('Révoquer l’invitation',()=>act('revoke_invite'))],
    if(a==null&&r['initial_price_proposal'] is Map&&r['initial_price_proposal']['amount']!=null)card([const Text('Prix proposé par Bot'),Text(money(r['initial_price_proposal']['amount'])),Text('Proposition ${r['initial_price_proposal']['revision']} · Conditions à préciser avant l’accord.')]),
    if(allowed.contains('rating'))card([const Text('Évaluer cet échange'),Wrap(spacing:8,children:[for(var score=1;score<=5;score++)OutlinedButton(onPressed:busy?null:()=>act('rating',{'rating':score}),child:Text('$score ★'))])]),
    if(a!=null)card([Text(a['status']=='completed'?(guide!=null&&guide['status']!='completed'?'Clôture à vérifier':'Échange clôturé'):a['status']=='accepted'?'Accord confirmé':a['status']=='rejected'?'Proposition refusée':canConfirmAgreement(r)?'Votre confirmation est attendue':'En attente de l’interlocuteur',style:const TextStyle(fontSize:22,fontWeight:FontWeight.bold)),Text(money(agreementAmount(r)),style:const TextStyle(fontSize:28,color:WaouhColors.deep)),if(a['status']!='accepted'&&a['status']!='completed')...[for(final v in [liveMarketVerdict(num.tryParse('${(a['terms'] as Map)['amount']}'),num.tryParse('${r['market_median']??''}'))])if(v!=null)LiveMarketVerdictLine(verdict:v,referenceLabel:'prix du marché')else for(final w in [liveMarketVerdict(num.tryParse('${(a['terms'] as Map)['amount']}'),num.tryParse('${r['price']??''}'))])if(w!=null)LiveMarketVerdictLine(verdict:w,referenceLabel:'prix affiché')],Text('Version ${a['version']}'),for(final entry in (a['terms'] as Map).entries.where((e)=>!['workflow_version','delivery_fee'].contains(e.key)))Text('${termLabels[entry.key]??'Condition'} : ${termValue('${entry.key}',entry.value)}'),if(agreementFees(r)>0)Text('Frais retenus · ${money(agreementFees(r))}'),
     if(a['status']=='accepted')...[
      if(guide==null)const Text('Réception et paiement à confirmer ensuite.'),
      if(guide==null&&allowed.contains('receipt'))button(r['buyer']==true?'Confirmer la réception':'Confirmer la remise',receiptPanel),
      if(r['evidence'] is Map)_receiptStatus(r['evidence'] as Map),
      if(allowed.contains('issue'))button('Signaler un problème',()async{final p=await form('Signaler un problème',{'text':''});if(p!=null)await act('issue',{'version':a['version'],'text':p['text']});}),
      if(guide==null)for(final e in {'payment_report':'J’ai effectué le paiement','payment_receive':'J’ai reçu le paiement','complete':'Confirmer la clôture'}.entries)if(allowed.contains(e.key))button(e.value,()=>e.key=='receipt'?receiptPanel():act(e.key,{'version':a['version']})),
     ]
    ]),
    ])),
    const Padding(padding:EdgeInsets.symmetric(vertical:8),child:Center(child:Text('Conversation',style:TextStyle(fontSize:12,color:Color(0xFF64748B),fontWeight:FontWeight.w600)))),
    if(r['message_cursor']!=null)button('Messages précédents',()async{final v=generation;try{final older=await api.call('get',{'deal_room_id':roomId,'before_message':r['message_cursor']});if(mounted&&v==generation)setState(()=>room={...room!,'message_cursor':older['message_cursor'],'messages':mergeRoomMessages(older['messages'] as List,room!['messages'] as List)});}catch(_){if(mounted)setState(()=>error='Historique momentanément indisponible.');}}),
    if(roomMessages.isEmpty)const Center(child:Padding(padding:EdgeInsets.all(16),child:Text('Les messages de cet échange apparaîtront ici.'))),
    for(var i=0;i<roomMessages.length;i++) Builder(builder:(context){
     final m=roomMessages[i] as Map;
     final mine=m['mine']==true&&m['author_kind']!='bot';
     final isBot=m['author_kind']=='bot';
     return Align(alignment:mine?Alignment.centerRight:Alignment.centerLeft,
      child:Container(margin:const EdgeInsets.symmetric(vertical:5),constraints:BoxConstraints(maxWidth:MediaQuery.sizeOf(context).width*.84),
       padding:const EdgeInsets.all(12),decoration:BoxDecoration(color:mine?const Color(0xFFE0F5EE):Colors.white,border:Border.all(color:const Color(0xFFDFEAE8)),borderRadius:BorderRadius.circular(16)),
       child:Column(crossAxisAlignment:CrossAxisAlignment.start,mainAxisSize:MainAxisSize.min,children:[
        Row(mainAxisSize:MainAxisSize.min,children:[
         if(isBot)...[Image.asset('assets/bot/bot_avatar.png',width:22,height:22),const SizedBox(width:5)],
         Text(isBot?'BOT':mine?'Vous':'Interlocuteur',style:TextStyle(fontSize:11,fontWeight:FontWeight.w800,color:isBot?const Color(0xFF087F79):const Color(0xFF52627A))),
        ]),
        const SizedBox(height:5),Text('${m['text']}'),
        if(liveWaouhDateTime(m['created_at']) case final stamp?) Padding(padding:const EdgeInsets.only(top:5),child:Text(stamp,style:const TextStyle(fontSize:10,color:Color(0xFF64748B)))),
       ])));
    }),
   ] else if(error.isEmpty) const Padding(padding:EdgeInsets.all(16),child:Column(children:[LinearProgressIndicator(),SizedBox(height:12),Text('Ouverture de votre échange…')]))
   else card([const Text('Votre échange n’a pas pu être chargé. Aucune nouvelle demande ne sera envoyée automatiquement.'),button('Retrouver mon échange',load,primary:true),button('Revenir aux résultats',leaveRoom)]),
  ])),
  if(canWrite)chatComposer(),
  if(activeRoom&&r!=null&&bot&&r['is_owner']==true&&r['closed']!=true) const ColoredBox(color:Colors.white,child:Padding(padding:EdgeInsets.all(12),child:Text('Bot mène cet échange. Vous pouvez reprendre la main à tout moment.',textAlign:TextAlign.center,style:TextStyle(fontSize:12,color:Color(0xFF52627A))))),
  ]))));
 }
}
