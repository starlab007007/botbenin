# Changelog plateforme Bot.bj / WAOUH

Format de version plateforme : `YYYY.MM.JJ` suivi d'un indice `.N` pour les livraisons du même jour (proposition, voir docs/PLAN_HARMONISATION.md).
Chaque entrée relie Web, Flutter et Supabase.

## Non publié — parcours fluide (24/12/2026)
- **Visiteur** : les résultats s'affichent sans compte (consultation publique, aucune écriture). La connexion n'arrive que pour contacter, confier à Bot, activer une veille ou vendre ; l'offre ou la recherche est conservée 30 minutes.
- **« Bot, occupe-t'en »** : la phrase reprend le dernier besoin et ouvre une veille de 7 jours, sans aucun droit de contact.
- **Recherche sans résultat** : elle reste active et prévient quand une piste arrive, au lieu de se clôturer au premier passage. Le seuil de contact ne filtre plus les simples recommandations.
- **Négociations confiées à Bot** : la reprise échouait depuis la migration `20261209121333` (relation ambiguë entre démarches et mandats) ; la relation est nommée et une lecture en échec est journalisée.
- **Fausses recherches** : un bouton ou une annonce envoyés par l'application mobile ne créent plus de mission d'achat.
- **Lien direct vers une Deal Room** : un compte connecté n'est plus renvoyé vers la connexion pendant le chargement de sa session.
- **Durée unique** : 7 jours par défaut partout. Un réglage déjà enregistré par la personne reste prioritaire.
- **Annonces** : « Prix à demander » au lieu de « 0 FCFA » ; la ville écrite dans l'annonce est enregistrée ; « Je cherche à acheter » n'est plus doublé.
- **Fiche d'offre** : seules les informations connues ont une case ; les autres tiennent sur une ligne « À demander ». « Intéressé » et « Confier à Bot » ont le même poids.
- **Relecture d'un accord** : le prix est formaté (« 145 000 F ») et les trois boutons sont alignés.
- **Aucun résultat** : « Bot, occupe-t'en » est la première action ; les compteurs à zéro ne s'affichent plus.
- **Bot ne reste plus muet devant une bonne piste** : s'il lui manque le droit de mise en relation, il demande l'accord de la personne pour cette piste précise ; le mandat n'est jamais élargi.
- **Annonce sans prix** : Bot propose de demander le prix au vendeur au lieu d'échouer ; la discussion s'ouvre dès que le prix est ajouté.
- **Ses propres annonces** : Bot ne les propose plus à la personne qui les a publiées.
- **Vente unique** : un article promis à un acheteur est réservé, puis vendu ; un second accord est refusé avec une explication (migration `20261224120000`). Le stock déclaré est respecté.
- **Annonces publiées avec « Publier »** : visibles sans compte et joignables par Bot, comme celles du chat.
- **Vendeur** : « Répondre aux offres » ouvre l'échange (le bouton Web ne faisait rien).
- **Fil du chat** : l'écran se met à jour après « Accepter », « Cash » ou « Confirmer » même si le temps réel est coupé.
- **Panne de l'IA** : le chat continue de répondre avec ses règles locales.
- **Offre à 0 F** refusée. « Offre produit » n'est plus étiquetée « Demande d'un acheteur » et les codes internes (« COMMERCE », « PROPOSED ») ne s'affichent plus.
- **Pages sans compte** (vendeur invité, livreur) : en-tête lisible sur téléphone.
- **« Intéressé » ouvre toujours la Deal Room guidée** (Web et Android), avec ou sans prix affiché, depuis les résultats, les statuts, le Radar ou en écrivant « intéressé 2 ». Aucune offre ne part sans confirmation.
- **Échange déjà commencé avec ce vendeur** : il est rouvert ; aucune seconde négociation, aucun message de plus.
- **Côté vendeur** : l'alerte ouvre la Deal Room concernée (migration `20261224200000`) et le point de l'avatar propose « Ouvrir la demande ».
- **SMS/RCS** : le traitement planifié vise sa propre fonction (migration `20261224110000`). Le canal reste désactivé.

## 2026.10.04.2
- **WAOUH Opportunity OS / Avatar autonome borné** : NEXUS ne renvoie plus seulement un match ; chaque opportunité peut recevoir un **Contact Pack** avec readiness **R0–R5**, Actionability Score, meilleur canal et **Next Best Action**. Le classement combine désormais qualité du match et capacité réelle de Bot à agir. Les contacts C1 professionnels publics deviennent immédiatement exploitables après confirmation utilisateur. Nouveau **Channel Router** (WAOUH → WhatsApp → fallbacks déclarés, sans simuler un provider absent), apprentissage des canaux (envoi, échec, réponse, délai moyen), et **Universal Conversation Bus** reliant fabric/journey/mandate/article/thread/negotiation/deal entre Chat, NEXUS, WhatsApp et Deal Room.
- **Mandats Avatar** : modes Assisté / Semi-autonome / Autonome, durée, seuils de match/actionability et canaux autorisés. Une demande devient une **intention persistante** réévaluée par un worker service/tick toutes les 10 min. Le scheduler réutilise le secret interne WAOUH déjà présent (`waouh_tel_internal_secret`) et n'ajoute aucun secret Vault. `max_contacts` est un plafond **cumulé sur tout le mandat**, pas par tick ; les relances sont espacées d'au moins 24 h, limitées par `max_followups` et désactivées en mode Assisté. Aucun paiement, changement de budget ou révélation de contact privé n'est accordé par le mandat.
- **Web** : Avatar Commerce, Global Discovery, Chat cards et Contact Sheet affichent readiness, actionability, meilleure action, canal et activité multicanale ; bouton « Confier à Bot · 24 h ». **WAOUH One / Chat Center** affiche désormais le Conversation Bus (WAOUH, WhatsApp, NEXUS, relances et Deal Room) dans son journal Activité. **Flutter 18.27.0+1790884001** : même modèle Contact Pack, C1 actionnable, mandat Avatar, cartes NEXUS et activité multicanale. Cache Web `v15-opportunity-os-20261004`.
- **Backend** : nouvelles tables `waouh_avatar_mandates`, `waouh_persistent_intents`, `waouh_contact_packs`, `waouh_conversation_bus_events` ; enrichissement de `waouh_entity_contacts` et `waouh_opportunity_journeys` ; nouveau worker `waouh-opportunity-worker`. Les C0 **business publics** peuvent être pré-enrichis via Firecrawl avec garde SSRF, chiffrement des coordonnées et cadence max 1 fois/24 h. Un téléphone business C1 est testé par WAHA avant envoi WhatsApp ; un contact privé/inconnu n'est jamais promu automatiquement en C1. `shared_by_user` reste une provenance et non un consentement. Les succès/échecs/réponses apprennent le meilleur canal. CI ajoute contrats Opportunity OS / Channel Router, Deno check worker+webhook et parsing pglast des migrations. Les deux migrations Opportunity OS sont volontairement exclues du `db push` générique à cause du drift historique de migrations de production : elles doivent être appliquées seules lors de la release contrôlée.


## 2026.10.04.1
- **Admin NEXUS / Signal Fabric** : l’écran `/admin/waouh/data-control` n’est plus limité à l’ancien enum `partner/chat/radar`. Deux RPC admin-only en lecture seule exposent `waouh_signal_fabric` avec toutes les sources réellement collectées (WAOUH interne, Partner, WhatsApp, Radar IA, Apify, SerpAPI, réseaux sociaux, Maps, Scouts et signaux NEXUS externes), sans révéler les contacts complets des tiers. L’UI ajoute statistiques Signal Fabric, familles/sources dynamiques, intentions BUY/SELL/ANNOUNCE/RFQ, contactabilité C0–C4, qualité/completude, confiance, provenance, état opérationnel et registre des connecteurs. Les mutations restent limitées aux lignes historiques `waouh_unified_catalog`; les autres signaux sont en lecture seule. Navigation Admin renommée « NEXUS · Signal Fabric ». Cache Web `v14-signal-fabric-admin-20261004`. Flutter inchangé (**18.26.0**).


## 2026.10.01.4
- UI uniquement, sans changement backend : **responsive premium sur toutes les pages et menus** (petit téléphone, téléphone, tablette portrait/paysage, fenêtre web réduite, grand écran). Échelle typographique fluide : plus aucun texte d'interface sous 11 px (371 tailles figées 8–11 px rendues fluides, menus ERP compris) ; police sans-serif unifiée (titres Space Grotesk, texte Inter) ; icônes minuscules agrandies sur écran tactile ; puces, onglets et bascules ≥ 36 px au doigt ; champs à 16 px sur mobile (pas de zoom iOS). En-tête WAOUH allégé sur petit téléphone ; composeur compact. Web réduit (1180–1440 px) : actions de l'en-tête jamais écrasées, photo de profil de nouveau visible. Flutter **18.26.0** : échelle de texte adaptative (tablette ×1,08–1,14, préférence d'accessibilité respectée) et 193 tailles minuscules relevées. Audit : textes < 11 px 548 → 0, cibles tactiles < 32 px 211 → ~50 (restantes sur pages hors application). Cache Web `v13-responsive-20261001`.

## 2026.10.01.3
- UI uniquement, sans changement backend : **Bot prend le visage de l'avatar officiel WAOUH** (portrait au casque « W », Web + Flutter), animé : il flotte, respire, incline la tête ; halo d'état coloré et badge d'action ; 7 expressions liées aux moments réels de WAOUH : Bonjour, Écoute, Parle, Réfléchit, Travaille, Questionne, Célèbre. Accueil : trois messages puis une **question avec choix** (Acheter · Vendre · Trouver une opportunité / Voir mes missions) ; Bot **glisse vers la conversation** quand on choisit. Chat : le dernier message de Bot l'anime (il parle ou questionne). Deal Room : l'expression suit l'étape (analyse, négociation, confirmation, accord) et rappelle qu'aucun paiement ne part sans confirmation. Même personnage partout (avatars compacts compris). Web : cache `v12-bot-character-20261001`. Flutter **18.25.0+1790880000** (`BotCharacter` natif, image `assets/bot/bot_avatar.png`).

## 2026.10.01.2
- UI uniquement, sans changement backend : la **page d'accueil bot.bj (`/`) et `/app/avatar`** reçoivent aussi le Bot vivant V3 (avatar animé, accueil en trois messages, bandeau « Bot travaille », entrée « Dites à Bot… »), sur mobile, tablette et grand écran. Le correctif 2026.10.01.1 ne couvrait que `/app/chat`. Cache Web `v11-bot-home-20261001`.

## 2026.10.01.1
- UI V3 uniquement, sans changement backend : **Bot devient le cœur de WAOUH** sur Web mobile/tablette et Flutter. Bot vivant (respiration, halo, clignement des yeux, bouche animée quand il parle — animations coupées si l'appareil les réduit), accueil en **trois messages courts** joués une fois par session (« … » puis message), entrée « Demandez à Bot… », trois actions (Démarrer · Trouver une opportunité · Négocier) et bandeau **« Bot travaille »** qui montre en continu ce que fait le système (NEXUS, Signal Fabric, Contact protégé, nombre réel de Deal Rooms). WAOUH One en accès direct (Acheter · Vendre · Chercher · Comparer), puis Conversations & Deals. Retirés : bande « Parcours WAOUH », boutons en double, démonstration toujours visible (repliée pour les invités). Tailles fluides (`clamp()` Web, facteur de largeur Flutter). Deal Room : **« Bot conduit cette discussion »** avec objectif, position actuelle et prochaine étape (calculées depuis le fil affiché). Chat grand écran : meilleure fiche ≤ 560 px, photo 170–300 px, bulles ≤ 680 px. Cache Web `v10-bot-avatar-20261001`. Flutter **18.24.0+1790851200**.

## 2026.09.30.19
- UI V2 fidèle aux écrans validés, sans changement backend : grand Hero **Bot** sur Web mobile/tablette et Flutter, CTA « avec Bot », WAOUH One en second niveau, Parcours WAOUH et Conversations & Deals réorganisés. Desktop : Bot devient copilote visible dans la Deal Room, avec contexte produit latéral compact et fil prioritaire ; médias produit réduits. Web : Service Worker invalidé (`v9-bot-avatar-20260930`) et recette de déploiement enrichie pour contrôler `/app/chat`, les marqueurs UI et `waouh-ui-version.txt`. Migration locale du nom historique « Ayo » vers « Bot ». Flutter **18.23.0+1790807220**.

## 2026.09.30.18
- UI/UX uniquement, sans changement backend : Bot devient le nom d’avatar par défaut sur Web + Flutter ; accueil mobile/tablette réorganisé avec Bot comme guide principal, WAOUH One en second niveau, navigation plus légère et responsive ; Deal Room Web/Flutter assistée visuellement par Bot ; médias produit et pièces jointes plafonnés pour préserver la lecture du fil ; libellés Muse/Ayo visibles harmonisés vers Bot. Flutter 18.22.0.

## 2026.09.30.17
- Chat (Web + Flutter) plus dégagé : un seul en-tête fin par Deal Room (fiche produit, prix, ville, interlocuteur + progression en 7 étapes dans le même bloc) ; le panneau « Canal protégé » devient une pastille avec infobulle ; la note d'origine se réduit à une pastille dès que la conversation a commencé (Web). Flutter : en-tête en carte arrondie unique, suggestions intelligentes déplacées juste au-dessus de la zone de saisie (le fil gagne la hauteur), fond doux. Aucune logique métier modifiée. Flutter 18.21.2.

## 2026.09.30.16
- Ouverture des sources au chat : recherche élargie automatiquement quand elle est pauvre (moins de 6 fiches au seuil strict → seuil élargi, fiches classées après avec leur phrase de référence) ; au plus 4 fiches par source (`diversifyBySource`, aucune source n'écrase les autres) ; jusqu'à 12 cartes (8 avant). SerpAPI activé (plan gratuit, test de clé « ok ») et planifié une fois par jour ; source de découverte « serpapi » en « live » — migration `20260930200000` (redéfinit aussi `waouh_install_background_ticks`).

## 2026.09.30.15
- Tâches de fond : le point automatique de l'avatar (toutes les heures), le suivi des offres Nexus (toutes les heures) et le traitement des signaux Radar (5 min ; collecte Apify et sites toutes les 6 h) sont planifiables sans créer de secret : `waouh_install_background_ticks()` (migration `20260930190000`). Les appels sécurisés sont vérifiés par `waouh_verify_tick_secret` (secret interne déjà présent dans le Vault) via `isTickCaller`. Non planifiés volontairement : campagnes Radar et auto-contrôle (écrivent à des tiers ; automatisation en pause jusqu'au 30/09 23:53), SerpAPI (désactivé).

## 2026.09.30.14
- Unification des sources et classement équitable : toutes les sources (chat, partenaires, WhatsApp, Radar, signaux Nexus, API) passent par le Signal Fabric ; `_shared/waouh-unified-quality.ts` évalue la complétude (photo, prix, contact) avec le même barème pour tous, retire 8 points par information manquante, place en dernier les fiches sans photo, prix ni contact, et ajoute une phrase de référence (« demandez à l'Avatar de contacter la source »). Les demandes d'achat ne sont pas pénalisées pour l'absence de photo. Vue `waouh_signal_fabric` enrichie (evidence : has_contact, photos/contact des signaux Nexus) — migration `20260930170000` (déjà appliquée en production). CI : les tests Deno écrits pendant la session (dedupe, identités, avatar, vendeur partenaire, qualité) n'étaient pas exécutés (un nom `-test.ts` n'est pas découvert automatiquement) : ajoutés à la CI, avec `deno check` de channel-in, buyer-interest et notify-dispatch.
- Audit des sources hors partenaires (Nexus, Radar, annonces externes) : `docs/AUDIT_SOURCES_DONNEES_2026-09-30.md`. Migration `20260930180000` (déjà appliquée) : `waouh_external_listings` réservée aux administrateurs, 17 lignes de test « e2e_radar » retirées du Signal Fabric.

## 2026.09.30.12
- Test ciblé produit partenaire en production (retour réel) : (1) trois intérêts simultanés créaient 2 négociations (2 confirmations acheteur) → `openBuyerDeal` garde la négociation la plus ancienne et retire les autres ; (2) le vendeur d'un produit partenaire ne voyait la notification « Nouvel acheteur » que dans la table des notifications (et par WhatsApp), pas dans la Deal Room → `waouh-notify-dispatch` écrit aussi le message dans le fil quand le destinataire a un compte de l'application, sans second envoi WhatsApp.

## 2026.09.30.11
- Appels simultanés à `waouh-buyer-interest` : seul l'appel qui crée la négociation prévient le vendeur (les autres, dans les 60 s, ne renotifient pas). Script de test ciblé `scripts/waouh-chat/recette/test-interet-partenaire.mjs` (3 intérêts simultanés, vendeur notifié une fois avec Accepter/Contre-offre/Refuser, contre-offre reçue, refus du propriétaire).

## 2026.09.30.10
- Intérêt sur un produit de catalogue partenaire (retour d'essai utilisateur) : (1) le vendeur ne recevait rien — l'article avait pour vendeur une ligne « téléphone » sans compte, partagée entre deux partenaires ; le vendeur devient la ligne canonique du compte propriétaire (`linkPartnerSellerAccount`, + correction des données de production) et un acheteur qui est ce même compte reçoit `self_article` ; (2) 3 notifications identiques — l'ouverture de la fenêtre (évènement doublé + tampon) appelait 3 fois `waouh-buyer-interest` en parallèle : un seul appel par article et session sur 30 s côté Web, pas d'écho acheteur si la négociation existe déjà, et le vendeur n'est plus notifié deux fois (vérification aussi dans `waouh_notifications`).

## 2026.09.30.9
- Recette Flutter de production : une offre faite après un refus ouvre un nouveau fil ; « Retirer mon offre » envoyé avec l'ancien fil échouait (`out_of_stage`). `waouh-commerce-action` résout désormais le fil par la négociation (qui n'appartient qu'à un fil) avant le fil transmis. Lecture admin du fil (RLS) documentée dans la recette.

## 2026.09.30.8
- Retrait d'offre : le vendeur reçoit « L'acheteur a retiré son offre » (clé `offer_withdrawn_other`) au lieu de « a refusé ». Constaté en recette de production (S4h). Recettes : limite de 10 annonces/24h par compte à prendre en compte (les articles ZZ TEST sont antidatés après les essais).

## 2026.09.30.7
- Recette Flutter de bout en bout (`flutter_waouh_app/test/recette/recette_flutter_prod_test.dart`) : mêmes scénarios S1–S8 que la recette Web, exécutés avec le code de l'application (client d'action v3, boutons serveur → requêtes, historique, chat libre, avatar). Ignorée sans identifiants ; aucun effet sur la CI.

## 2026.09.30.6
- Nettoyage et mise au propre : « Retirer mon offre » (acheteur, offre en attente) sur Web, Flutter et serveur (`offer_withdrawn`, alias `retirer-offre`) ; typage `source_mix` et fixtures du guide avatar ; retrait des fichiers parasites (`deno.lock`, `__noop__`, sauvegarde `main.dart.bak_*`, `dist-mobile/`, `.temp` Supabase) et de 8 imports Flutter inutilisés ; `.gitignore` complété.

## 2026.09.30.5
- Recette de production (62/71) : historique vide pour les comptes à plus de 100 identités (lecture qui excluait la ligne canonique, la plus ancienne). `waouh-match-history` et `waouh-deal-ops` lisent toutes les identités ; Web : plus anciennes + plus récentes (`identityIds.ts`). Détail : docs/RECETTE_COMPLETE_2026-09-30.md §7.

## 2026.09.30.4
- Recette Flutter + Web : script `scripts/waouh-chat/recette/recette-comptes.mjs` (8 scénarios : vendeur, acheteur, vendeur-acheteur, refus, questions, garde-fous, concurrence, chat libre, avatar), audit de production en lecture seule, rapport `docs/RECETTE_COMPLETE_2026-09-30.md`. Recette de production à lancer par le propriétaire.

## 2026.09.30.3 (branche claude/harmonisation-phase-0-1)
- Correctif général des identités (publication qui recréait une ligne `waouh_users`, lectures plafonnées, choix de ligne non déterministe) et garde anti-doublon des messages (`buyer_interest`, `new_buyer`, écho de réouverture). Détail : docs/E2E_PRODUCTION_2026-09-30.md.

## 2026.09.30.2 (branche claude/harmonisation-phase-0-1, NON déployé)
- Test de bout en bout en production : le vendeur était refusé (403 « non participant ») sur la contre-proposition car seules 50 identités par compte étaient lues (B en a 96, A en a 177, une ligne par session Web).
  Correctif : lecture paginée des identités (`waouh-identity.ts`) et recherche du fil par lots. Détail : docs/E2E_PRODUCTION_2026-09-30.md.

## 2026.09.30.1 (branche claude/harmonisation-phase-0-1)
- Test de bout en bout acheteur/vendeur (parcours 1, 2, 3) sur le projet de test : accord, négociation, préparation conformes, thread_id canonique stable à chaque étape. Défaut corrigé : notifications dans l'application sans `thread_id` (livraison, paiement, `new_buyer`) — `_shared/waouh-notif-thread.ts`.
  Livreur → Terminé non exécutés (compte admin de test). Détail : docs/E2E_ACHETEUR_VENDEUR_THREAD_2026-09-30.md.

## 2026.09.29.11 (branche claude/harmonisation-phase-0-1)
- Web /app/chat dégagé : la conversation occupe tout l'espace ; Échanges, Statuts et Radar passent dans un tiroir à gauche (boutons dans l'en-tête, lien `?tab=radar|statuses`), épinglable à côté du chat dès 1280 px (choix mémorisé).
  Tablette / portable 13" (768–1279 px) : chat pleine largeur, tiroir par-dessus, boutons tactiles ; téléphone : parcours mobile inchangé. Un seul en-tête (le bouton du tiroir rejoint l'en-tête de Muse).
  La carte PrivatAI quitte le chat pour le menu « Agents IA » ; les pastilles « 99+ » deviennent un chiffre (≤ 9, sinon « 9+ ») et seulement sur le Chat. Aucun changement Flutter ni Supabase. Détail : docs/CHAT_ESPACE_DEGAGE_2026-09-29.md.

## 2026.09.29.10 (branche claude/harmonisation-phase-0-1)
- Avatar ACTIF (Web + Flutter) : tableau de mission en direct dans la barre du guide (à vous · recherches · contacts · négociations · veilles · commandes),
  points qui parlent des recherches, contacts et négociations en cours et rappellent l'objectif d'une mission ; nouvelle action `status` de `waouh-avatar-briefing`.
  Notification dans l'application pour tout message spontané (point planifié, relance, voie de contact ouverte) : ligne `waouh_notifications` (`avatar_point`) reçue en même temps par le Web (cloche, toast, notification navigateur)
  et par Flutter (bannière premium, tap = ouvre le chat), même si l'autre client est ouvert. Aucune migration. Détail : docs/AVATAR_LIVE_CHAT_2026-09-29.md.

## 2026.09.29.9 (branche claude/harmonisation-phase-0-1)
- L'avatar PARLE dans le chat : accueil, points, rapports et prochaines étapes arrivent comme 2 à 3 bulles de conversation déjà lisibles (plus de carte à ouvrir), avec « l'avatar écrit… » et apparition séquencée en direct
  (l'historique s'affiche d'un coup), boutons sur la dernière bulle. Ouverture sans nouveauté : une seule phrase courte, jamais le même point répété.
  Évènements d'offre (relance possible, voie ouverte, clôture) : bulle dans la Deal Room + WhatsApp par défaut (réglable) ; bilans réguliers : chat seulement, WhatsApp sur option.
  Nouveau : migration `20260929180000` (`notify_events` actif, `notify_digest` coupé). Anciennes cartes de l'historique toujours lues. Détail : docs/AVATAR_LIVE_CHAT_2026-09-29.md.

## 2026.09.29.8 (branche claude/harmonisation-phase-0-1, NON déployé en production)
- L'avatar guide (Web + Flutter) : accueil et point à chaque ouverture (2 à 3 phrases, aide « Je peux aussi »), « Faire le point » à la demande, points réguliers réglables (jamais / 1 h / 4 h / jour / semaine)
  avec heures calmes, carte premium (activités, veilles, contacts, prochaines étapes, boutons), barre du guide et réglages ; jamais d'envoi à un tiers.
  Nouveau : fonction `waouh-avatar-briefing`, migration `20260929160000` (`waouh_avatar_prefs`, installeur `waouh_schedule_avatar_briefing`). Détail : docs/AVATAR_GUIDE_2026-09-29.md.

## 2026.09.29.7 (branche claude/harmonisation-phase-0-1, NON déployé en production)
- Deal Room vivante : politique de contact C0–C5 sans impasse (`_shared/waouh-contact-path.ts`, le consentement du tiers n'est jamais contourné : veille de l'avatar quand l'envoi n'est pas possible),
  points d'avancement et synthèse de l'avatar (Web + Flutter), suivi `waouh-nexus-followup` (notes et boutons, aucun envoi automatique), relance manuelle limitée à 1/24 h, migration d'installation du suivi.
  Corrige aussi : montant absent du message d'accroche (colonne inexistante), double envoi au double tap. Détail : docs/AVATAR_DEAL_ROOM_VIVANTE_2026-09-29.md.

## 2026.09.29.6 (branche claude/harmonisation-phase-0-1, NON déployé en production)
- E7 : la publication rend l'issue du fan-out acheteurs (`buyers_notified`), plus d'échec silencieux. E8 : `waouh-sell/buy/negotiate-handler` retirés (HTTP 410), Flutter route tout vers `waouh-channel-in`.
  E9 : `waouh-notify-dispatch` réservé à la clé service. Pointage public : PIN limité (migration `20260929140000`, HTTP 429). `waouh-stock-ingest` : garde SSRF.
  P2 : migration renommée `20260929131943_…` (identique à la base). Imports supabase-js épinglés sur la chaîne du chat. Workflow « Deploy WAOUH Chat v2 » étendu.
  Détail : docs/RAPPORT_DURCISSEMENT_E7-E9_2026-09-29.md.

## 2026.09.29.5 (branche claude/harmonisation-phase-0-1, NON déployé en production)
- Résultats Nexus sans article → Deal Room directe (matérialisation d'un vendeur stub, action `transmit_offer` « Envoyer mon offre », politique de contact C0–C5 conservée, interrupteur `nexus_direct_deal`) — docs/NEXUS_DEAL_ROOM_DIRECTE_2026-09-29.md.
- Runbook de déploiement production (préparé, non exécuté) — docs/RUNBOOK_DEPLOIEMENT_PROD_2026-09-29.md.

## 2026.09.29.4 (branche claude/harmonisation-phase-0-1, NON déployé en production)
- Corrections E1–E6 du parcours (boutons de la notification vendeur, notification vérifiée, ordre de l'écho, « article vendu », identité du lecteur
  par le jeton, erreurs internes tracées) — docs/RAPPORT_CORRECTIONS_E1-E6_2026-09-29.md.
- E10/E11 : les acheteurs évincés sont prévenus (négociation fermée, boutons périmés retirés, reprise « De nouveau disponible » si l'accord tombe) ;
  une offre sur un article réservé/vendu est refusée. Nouveau module `_shared/waouh-evict.ts`.
- Fenêtres chaudes : boutons dans tous les états d'attente (Modifier mon offre, Poser une question, Annuler la commande) ; cartes produit avec
  bouton de prix intelligent (« Proposer 270 000 FCFA », un geste) ; libellés « contacter / trouver un moyen de contacter » remplacés partout
  (Web, Flutter 18.21.0, `waouh-agentic-core`) par un vocabulaire d'action commun (`docs/contracts/chat/hot-labels-fixtures.json`) avec garde-fou de test.
- Flutter 18.21.0+1786179221.

## 2026.09.29.3 (correctif appliqué en production le 29/09 avec l'accord de l'utilisateur, versionné 20260929131943 en base)
- Défaut trouvé par le test de bout en bout : le garde-fou `waouh_resolve_message_thread` (migration 20260929065700) utilise `min(id)` sur un uuid,
  agrégat inexistant : les insertions concernées échouent (11 erreurs relevées en production le 29/09). Correctif :
  supabase/migrations/20260929131943_waouh_v3_thread_guard_fix_uuid_min.sql. Détail : docs/E2E_PARCOURS_VENDEUR_ACHETEUR_2026-09-29.md.
- Ajout du banc `scripts/waouh-chat/verify/run-journey-e2e.sh` (parcours vendeur A / acheteur B sur Postgres local).

## 2026.09.29.2 (branche claude/harmonisation-phase-0-1, non déployé)
- Flutter 18.20.0+1786092821 : parité du chat avec le Web (`/app/chat`, référence) — boutons serveur via `waouh-commerce-action`,
  historique par `waouh-match-history`, verrou des conversations clôturées, requête d'envoi alignée (`product_title`, `correlation_id`),
  libellés de la liste. Détail et écarts restants : docs/PARITY_CHAT_WEB_FLUTTER.md.
- Tests de parité communs Web/Flutter (docs/contracts/chat/parity-fixtures.json).
- Web : aucun changement de code.

## 2026.09.29.1 (branche claude/harmonisation-phase-0-1, non déployé)
- Backend uniquement : embeddings alignés sur `gemini-embedding-2` (768 dimensions, normalisés) — voir docs/EMBEDDINGS_GEMINI_2.md.
- Rapatriement dans le dépôt de 22 fonctions Supabase déployées sans source (dont `a`, avec `a/agent-ai-studio.ts`) — voir supabase/functions/DEPLOYED_MANIFEST.md.
- Flutter : version 18.19.1+1786092820 (montée de version uniquement, aucun changement de code) pour produire un nouvel APK de test via la CI de la PR. Web : aucun changement de code, pas de nouvelle version.
- À faire au déploiement : redéployer `waouh-agent-ingest`, `waouh-agent-chat`, `waouh-agent-webhook`, puis `scripts/supabase/reindex-agent-chunks.mjs --apply`.

## 2026.09.29
- Base : `prod` @ f9b240e (identité canonique des produits, Deal Room premium).
- Flutter : 18.19.0+1786092819 (package `bj.bot.waouhapp`).
- Web : pas de version propre (package.json 0.0.0) ; référence = commit ci-dessus.
- Supabase `mvynepqulhflxtyymtzs` : dernière migration 20260929065715.
- Ajout au dépôt des migrations déjà appliquées en production :
  `20260929065700_waouh_v3_canonical_thread_guard`,
  `20260929065715_waouh_v3_commerce_events_rls_lockdown`.

## Historique Flutter (pubspec.yaml)
| Version | Date (+01:00) | Jalon |
|---|---|---|
| 18.14.1 | 2026-09-24 20:38 | Intégration NEXUS Global Discovery |
| 18.15.0 | 2026-09-25 13:20 | APK Deal Graph |
| 18.15.1 / 18.15.2 | 2026-09-28 18:24 / 18:41 | Android |
| 18.16.0 | 2026-09-28 19:47 | Parité Chat Web |
| 18.16.1 | 2026-09-28 20:47 | Chat UI restauré |
| 18.17.0 / 18.18.0 | 2026-09-28 21:59 / 22:35 | Chat Center canonique |
| 18.19.0 | 2026-09-28 23:55 | Identités catalogue/article séparées, Deal Room premium |
| 18.19.1 | 2026-09-29 | Montée de version seule (nouvel APK de test, backend embeddings gemini-embedding-2) |
| 18.20.0 | 2026-09-29 | Parité du chat avec le Web (boutons v3, historique serveur, conversation clôturée, requête d'envoi) |
