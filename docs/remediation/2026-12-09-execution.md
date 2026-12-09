# BOT.BJ / WAOUH — état de livraison et preuves du 9 décembre 2026

Livraison Web et Edge du commit `dc15af33d5488b49d2d9e2bf2f0c093cc833c620` réussie (runs 48353644194 et 48353644240). Le manifeste public vérifié précédemment portait `232aecca90982d8f6383321f2209f23b7db70abd`, 417 migrations sources dont `20261209163342`. Une vérification publique après cette dernière livraison complète l’attestation CI.

Les états « corrigé », « testé » et « résultat commercial » sont distincts. Ce document remplace les états intermédiaires du suivi de chantier. Les PR #245 et #246 ont été fusionnées ; les correctifs complémentaires et migrations sont versionnés sur prod. La clôture intégrale P0–P2 n’est pas prononcée.

| Priorité | Sujet | Réalisé et preuve | Reste à valider |
|---|---|---|---|
| P0 | Prix et sources | Les recommandations UI exigent modèle exact, prix/devise vérifiés, fraîcheur, joignabilité et budget. Le comparateur serveur exige XOF explicite, observation de moins de sept jours, modèle et variante exacts ; exclut accessoires, doublons et offres masquées/supprimées. Une devise étrangère ou inconnue ne reçoit plus de conversion supposée. Les labels de prix sont déterministes et prudents si l’échantillon est faible. Cache partitionné par tous les critères, invalidé après édition/retrait/modération, avec contrôle d’expiration. | Recette réelle des différentes sources collectées et des écrans Web/Flutter. Le comparateur partagé ne peut certifier le contenu réel d’une annonce ni convertir les devises sans référence de change vérifiée ; ces cas restent exclus de son échantillon. |
| P0 | Accès | Réparations/diagnostics privilégiés restreints au service ; historiques, notifications, quotas, propriétaires, statistiques et liens courts protégés. Tests visiteur/A/B/admin/service, session expirée, collision et idempotence réussis. | Revue exhaustive des politiques et fonctions du projet partagé ; PostGIS spatial_ref_sys appartient à supabase_admin, rôle non disponible via la connexion postgres. Les alertes SECURITY DEFINER ne sont pas toutes des vulnérabilités : plusieurs RPC publiques ont des gardes internes vérifiées. |
| P0 | Mandats | Réponses et qualifications idempotentes et corrélées ; qualification fondée sur une approbation enregistrée. Publication BIC via le compte vendeur et premier cycle réussi. Cycle automatique confirmé à 14 h 10 puis dernier passage vérifié à 17 h 30, heure du Bénin : zéro contact, zéro réponse, zéro qualification. | Demande acheteur réelle différée par le titulaire ; contact/réponse/accord et rendement commercial à démontrer. |
| P0 | Notifications | Historique reclassé : 772 recorded, 22 expired, 659 unknown ; anciens états conservés, aucun renvoi massif. WhatsApp BIC300 reçu selon confirmation du titulaire. Push test : deux acceptations FCM, une tentative par appareil. | Affichage push sur téléphone et retour WhatsApp entrant corrélé au mandat. recorded ne signifie ni remis ni lu ; les 659 remises historiques ne sont pas reconstructibles sans preuve. |
| P1 | GUARDIAN | Dates invalides/périmées affichées inconnues ; contrôle externe de déploiement réussi à 13 h 45 heure du Bénin ; hôte/interne opérationnels. Planification GitHub en lecture seule sur la branche par défaut prod, workflow actif. | Premier passage planifié et cadence régulière à prouver. L’observation externe de déploiement ne reste pas fraîche indéfiniment. Collecteurs signalés paused/POLICY_PAUSED. |
| P1 | Six métiers | Contrats isolés de parcours, commerce autonome et sources ; routes publiques sur trois formats ; contrôle responsive du dernier lot réussi. | Recette réelle de chaque métier en manuel/délégué, source interne/externe, avec réponse et issue vérifiables. |
| P1 | Deal Room | Contrats SQL : proposition versionnée, double accord, réception/clôture déclarées, invité externe, contrôle propriétaire et reprise sans doublon. Android : ouverture et récupération de la même Room réussies avant incident émulateur. | Accord/réception/clôture avec interlocuteur réel ; aucun paiement ni vente réelle inféré des fixtures. |
| P1 | Android et WhatsApp | Session centrale WORKING, identité et webhook conformes, fournisseur opérationnel. APK publié 18.52.7, commit source f0c98e74 ; compilation x86_64 exacte réussie. Premier run : installation, accueil, connexion, Room, reprise notification, navigation Room et lecture PostgreSQL réussis. | Deux recettes interrompues par déconnexion de l’émulateur 37.3.10 au même endroit, y compris après réglage KVM : cette hypothèse seule ne résout pas le problème. Troisième recette également en échec sur la version stable officielle précédente 37.2.13, build 16740729. Erreurs natives ColorBuffer/texture observées ; elles orientent le diagnostic sans prouver seules la cause racine. La quatrième recette avec ANGLE/swangle échoue plus tôt, au lancement. Configuration swiftshader rétablie, runtime stable épinglé. Android reste non certifié ; aucune étape absente n’a été retirée de la recette. Achat/résultats/chat/missions/historique et retour Google OAuth non certifiés à ce stade. |
| P1 | UI/UX | Navigation principale regroupée ; outils professionnels dépliables ; vocabulaire/stock harmonisés ; faux badge global retiré ; état du produit exigé explicitement. Nouvelle interface observée sur bot.bj. | Audit complet tactile, contrastes, lecteur d’écran et utilisabilité avec nouveaux utilisateurs. |
| P2 | Base | Trois index strictement identiques supprimés ; contraintes/index uniques conservés. Index des preuves et du suivi push ajoutés. | Mesures p50/p95 avant/après, autres doublons avec analyse des dépendances, mise à jour PostgreSQL avec restauration éprouvée. Aucun gain de latence généralisé annoncé. |
| P2 | Livraison | Vite/Vitest et lockfile cohérents ; TypeScript global réussi. Manifeste public avec SHA, versions déclarées et digest des migrations sources. Build Docker corrigé pour recevoir le SHA sans Git ; identité de l’image vérifiée en CI. | Un manifeste de sources ne prouve pas l’identité de tous les services/APK déployés ; conserver les attestations propres à chaque livraison. |

## Cas vendeur BIC300

- Compte vendeur authentifié par le titulaire ; état neuf, Parakou, prix et plancher 300 F CFA.
- Mandat : `89d20947-85b8-412d-85e7-df452b9d353e`, actif. Dernière exécution vérifiée : 17 h 30 le 9 décembre ; prochain cycle prévu vers 18 h (Bénin). Contactés/réponses/qualifications : 0/0/0. L’exécution technique est démontrée ; le rendement commercial ne l’est pas encore.
- Le titulaire a choisi d’envoyer la demande acheteur plus tard. Aucune demande, réponse, acceptation ni transaction n’est fabriquée pour clôturer la recette.

## Rendement et statuts historiques

120 missions terminées visaient des recommandations : 48 avec pistes, 72 sans correspondance. Elles ne constituent pas 120 ventes. Un mandat de transaction contient un événement historique d’accord corrélé ; il ne prouve pas à lui seul un paiement ou une livraison réelle. Les compteurs de réponse historiques à zéro ne sont pas réécrits sans reçu attribuable. Le rapport SQL distingue objectif, issue, accord et événement de livraison.

## Références de validation

- PR : https://github.com/starlab007007/botbenin/pull/245
- Première recette Android avec diagnostics et captures : https://github.com/starlab007007/botbenin/actions/runs/48304503250
- Recette Android après correctif KVM : https://github.com/starlab007007/botbenin/actions/runs/48307395541
- Dernier contrôle Web/Edge : https://github.com/starlab007007/botbenin/actions/runs/48307975378
- Dernier déploiement Web : https://github.com/starlab007007/botbenin/actions/runs/48307975297
- Manifeste : https://bot.bj/waouh-build-manifest.json

Migrations appliquées : 20261209121301, 20261209121333, 20261209121430, 20261209121447, 20261209122527, 20261209125338, 20261209130147, 20261209155719 et 20261209163342.

Version de l’émulateur épinglée d’après l’archive officielle : https://developer.android.com/studio/emulator_archive . Le changement de version est une tentative contrôlée de résolution, pas une preuve de cause racine.

Nettoyage des fixtures Android : la suppression du compte peut échouer tant que waouh_room_requests référence encore l’acteur QA. Le nettoyage du seul acteur jetable validé par email/run, métadonnée waouh_validation et autonomie suspendue supprime désormais ce reçu après les éléments de la Room. Après accord explicite du titulaire, les trois anciens comptes QA et leurs reçus ont été supprimés dans une transaction bornée. Vérification : zéro compte QA ciblé restant ; compte vendeur conservé et mandat BIC toujours actif. Aucune suppression générale des utilisateurs n’est autorisée par ce script.

Complément prix : sept tests de provenance/comparables réussis, invalidation SQL vérifiée sur les quatre tables, contrôle Deno du module et TypeScript global réussis. Le déploiement Chat v2 48353533835 a publié les trois consommateurs du comparateur : price-compare, webhook et Deal Room. Le déploiement Native Messaging 48353533744 a également réussi.

Le comparateur exclut également les budgets BUY et les variantes/accessoires différents. Un montant proposé dans une devise étrangère explicite n’est pas étiqueté en XOF. Le cache mémoire 30 minutes propre à la Deal Room a été remplacé par une simple mutualisation des requêtes simultanées, pour respecter l’invalidation commune. La comparaison par identifiant d’article ne lit que les annonces actives.


## Contrôles de production complémentaires — 17 h 58 (Bénin)

- Prix : requêtes HTTP réelles via pg_net après déploiement. Article inactif/inexistant : 404 article_unavailable. Stylo BIC à Parakou, offre 300 XOF : 200, une référence à 300, evidence_kind owner_declared, observation du jour, verdict INCONNU. Même requête avec 5 EUR : 200, écart en XOF nul et verdict INCONNU. La référence est l’annonce du vendeur ; elle ne prouve ni prix indépendant de marché ni disponibilité physique ni vente.
- OAuth serveur : déploiement Edge 48353644240 réussi. Diagnostics booléens : Google activé, client et secret présents, schéma natif enregistré, callback exact autorisé ; OTP 600 secondes et protection contre les mots de passe divulgués active. Aucun secret n’est inclus dans les diagnostics. Le retour Google sur téléphone reste à éprouver.
- Android : cinquième recette 48353533982, compilation exacte réussie ; neuf étapes réussies puis émulateur déconnecté, donc recette globale en échec. Configuration swiftshader rétablie ; sorties noyau invité et logcat en continu conservées pour diagnostiquer la perte de connexion. Aucune certification globale annoncée avant résultat.
- GUARDIAN externe : aucun déclenchement planifié de ce workflow trouvé dans les derniers runs schedule. Le passage de déploiement ancien ne valide pas une surveillance externe continue ; la cadence reste ouverte.
- Nettoyage autorisé : nouvelle vérification SQL, aucun des trois comptes QA désignés restant. Le compte vendeur et le mandat sont conservés.

Références complémentaires :

- PR prix/provenance et diagnostics Android : https://github.com/starlab007007/botbenin/pull/246
- Déploiement prix / Chat v2 : https://github.com/starlab007007/botbenin/actions/runs/48353533835
- Déploiement Native Messaging : https://github.com/starlab007007/botbenin/actions/runs/48353533744
- Diagnostic OAuth en production : https://github.com/starlab007007/botbenin/actions/runs/48353644240
- Cinquième recette Android : https://github.com/starlab007007/botbenin/actions/runs/48353533982
- Livraison Web du complément : https://github.com/starlab007007/botbenin/actions/runs/48353644194


## Finalisation de production demandée par le titulaire

Les livraisons Web, Edge, Chat v2 et Native Messaging sont réussies. La recette Android 48353533982 est terminée en échec : neuf étapes valides, puis déconnexion avant historique/recherche/résultats/chat/missions. Les nouveaux journaux ont permis de constater une boucle FallbackHome après désactivation du lanceur par le script QA. Cette désactivation artificielle a été retirée ; cela corrige la fixture, sans prétendre prouver la cause unique de la disparition de l’émulateur. Les contrôles obligatoires et la configuration GPU sont conservés. Une nouvelle recette est déclenchée par le correctif. Aucun nouvel APK non certifié ne remplace la version publiée. Le nettoyage automatique du compte QA du cinquième run a réussi.

La production Web/serveur est livrée ; la certification commerciale et Android reste explicitement distincte. L’envoi acheteur différé, la cadence externe GUARDIAN non observée, les droits PostGIS gérés par le fournisseur, la revue exhaustive des politiques et les mesures de performance restent ouverts.


Complément accès avant clôture : la migration 20261209171257_legacy_session_rpc_direct_access a été appliquée. Les quatre anciennes RPC de mutation de session (reconcile_bot_user_session_token, reconcile_session_final, save_message_final et create_bot_user_if_not_exists) ne sont pas utilisées directement par les clients livrés ; leur appel API direct est maintenant réservé au serveur. Cela ferme notamment la recherche de jeton par motif ILIKE et la création de messages via une session arbitraire. Les appels internes de fonctions privilégiées conservent leurs droits. Vérification réelle des quatre signatures : anon=false, authenticated=false, service_role=true. Test SQL isolé réussi : refus des appels directs visiteur/A/B, maintien du chemin interne et serveur. Les journaux client ne contiennent plus le jeton retourné lors de la création de session. Le dernier scanner reste à 1 erreur de RLS, sur spatial_ref_sys gérée par supabase_admin ; les avertissements de fonctions privilégiées nécessitent une revue métier, pas une révocation générale.


Dernière recette Android : run 48358392954, après restauration du lanceur natif, toujours neuf étapes réussies puis perte de connexion ; hypothèse du lanceur insuffisante. Le nettoyage de son compte QA a réussi. Les erreurs Flutter résiduelles concernent FirebaseOptions absentes dans la reconstruction QA. Le journal de publication de l’APK source f0c98e74 (run 46176774532) confirme au contraire que google-services.json était installé dans la build publiée. La recette x86_64 omettait cette restauration ; le workflow restaure désormais le secret Firebase de production avant compilation, valide le package bj.bot.waouhapp et bloque la recette si la configuration manque. Tests du chargeur : configuration valide, absence et mauvais package ; aucun contenu de configuration imprimé. Cette correction rétablit la configuration QA, sans assimiler la récupération d’une notification en base à une remise FCM sur téléphone et sans résoudre à elle seule la perte de l’émulateur.
