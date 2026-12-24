// Compact, source-backed business facts; never infer availability or a price floor.
Map<String,String> livePriorityFacts(Map<String,dynamic> row,String journey,{String? guided}) {
 final e=row['evidence'] is Map ? row['evidence'] as Map : const {};
 String read(List<String> keys){for(final k in keys){final v=row[k]??e[k];if(v is String&&v.trim().isNotEmpty)return v.trim();if(v is num&&v.isFinite)return '$v';if(v is List){final s=v.whereType<String>().join(' · ');if(s.isNotEmpty)return s;}}return '';}
 String money(List<String> keys){final n=num.tryParse(read(keys));return n!=null&&n.isFinite&&n>0?'${n.round()} FCFA':'';}
 String availability(){final s=read(['availability','stock_status','available_at','time_slot']);if(s.isNotEmpty)return s;final b=row['in_stock']??e['in_stock'];return b==true?'En stock':b==false?'Indisponible':'';}
 String source(){final url=Uri.tryParse(read(['source_url']));return url!=null&&url.host.isNotEmpty?url.host:read(['source']);}
 Map<String,String> facts;
 switch(journey){
 case 'sale': facts={'Budget acheteur':money(['price','price_max','price_min']),'Quantité':read(['quantity','requested_quantity']),'Prix plancher':money(['price_floor']),'Localisation':read(['city'])};break;
 case 'opportunity': facts={'Organisme':read(['organization','organizer','provider_name']),'Échéance':read(['deadline','closing_date','expires_at']),'Éligibilité':read(['conditions','eligibility','eligibility_conditions']),'Dossier':read(['required_documents','application_documents','application_requirements'])};break;
 case 'service': facts={'Périmètre':read(['scope','deliverables','service_scope']),'Créneau':availability(),'Frais de visite':money(['visit_total','visit_cost','diagnostic_fee']),'Devis':money(['total_cost','total_price','price','price_min','price_max']),'Garantie':read(['warranty','guarantee'])};break;
 case 'project': facts={'Créneau':availability(),'Délai (jours)':read(['delivery_days','duration_days','delai_jours']),'Livrables':read(['deliverables','scope']),'Lieu':read(['city']),'Coût total':money(['total_cost','total_price'])};break;
 default: facts=guided=='demander'?{'Réponse':read(['response','summary','description','title','subject']),'Conditions':read(['conditions','requirements','scope']),'Source':source()}:guided=='trouver'?{'Correspondance':read(['match_verdict','match']),'Localisation':read(['city']),'Source':source(),'Disponibilité':availability()}:{'État':read(['condition']),'Stock':availability(),'Livraison':read(['delivery_mode','delivery','delivery_options']),'Vendeur':read(['seller_name','seller_label','provider_name'])};
 }
 return facts.map((k,v)=>MapEntry(k,v.isEmpty?'À confirmer':v));
}

/// Les informations connues d'abord ; les inconnues tiennent en une mention (parité Web).
String livePriorityLine(Map<String,String> facts) {
 final shown=facts.entries.where((f)=>f.key!='Localisation'&&f.key!='Source');
 final known=shown.where((f)=>f.value!='À confirmer').take(2).map((f)=>'${f.key} : ${f.value}');
 final missing=shown.where((f)=>f.value=='À confirmer').map((f)=>f.key.toLowerCase());
 return [...known,if(missing.isNotEmpty) 'À demander : ${missing.join(', ')}'].join(' · ');
}

({String heading, String empty, String others}) liveSearchJourneyCopy(String? kind) => switch (kind) {
  'vendre' => (heading: 'Pistes d’acheteurs', empty: 'Aucun acheteur correspondant pour le moment', others: 'Acheteurs'),
  'trouver' => (heading: 'Pistes trouvées', empty: 'Aucune piste assez proche', others: 'Autres pistes'),
  'demander' => (heading: 'Réponses à votre demande', empty: 'Aucune réponse pertinente pour le moment', others: 'Réponses à la demande'),
  'service' => (heading: 'Services repérés', empty: 'Aucun service correspondant', others: 'Services'),
  'prestation' => (heading: 'Prestataires repérés', empty: 'Aucun prestataire correspondant', others: 'Prestataires'),
  'opportunite' => (heading: 'Opportunités repérées', empty: 'Aucune opportunité ouverte et pertinente', others: 'Opportunités'),
  _ => (heading: 'Offres trouvées', empty: 'Aucune offre assez proche', others: 'Autres offres'),
};
