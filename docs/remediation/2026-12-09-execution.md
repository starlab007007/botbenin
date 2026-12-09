# BOT.BJ / WAOUH — état de livraison et preuves du 9 décembre 2026

Version publique vérifiée : `540baaacd541d6033139c5ce300a7b017024677b`, 415 migrations sources dont `20261209130147`, build du 9 décembre à 14 h 06 heure du Bénin.

Les états « corrigé », « testé » et « résultat commercial » sont distincts. Ce document remplace les états intermédiaires du suivi de chantier. La PR #245 a été fusionnée ; les correctifs complémentaires et migrations sont versionnés sur prod. La clôture intégrale P0–P2 n’est pas prononcée.

| Priorité | Sujet | Réalisé et preuve | Reste à valider |
|---|---|---|---|
| P0 | Prix et sources | Les recommandations UI exigent modèle exact, prix/devise vérifiés, fraîcheur, joignabilité et budget ; les pistes non prouvées sont signalées. | Vérification serveur homogène de toutes les sources, suppressions, comparaison Web/Flutter et recette complète des prix atypiques. |
| P0 | Accès | Réparations/diagnostics privilégiés restreints au service ; historiques, notifications, quotas, propriétaires, statistiques et liens courts protégés. Tests visiteur/A/B/admin/service, session expirée, collision et idempotence réussis. | Revue exhaustive des politiques et fonctions du projet partagé ; PostGIS spatial_ref_sys appartient à supabase_admin, rôle non disponible via la connexion postgres. Les alertes SECURITY DEFINER ne sont pas toutes des vulnérabilités : plusieurs RPC publiques ont des gardes internes vérifiées. |
| P0 | Mandats | Réponses et qualifications idempotentes et corrélées ; qualification fondée sur une approbation enregistrée. Publication BIC via le compte vendeur et premier cycle réussi. Cycle automatique suivant à 14 h 10, heure du Bénin : zéro candidat exploitable, zéro contact, zéro réponse. | Demande acheteur réelle différée par le titulaire ; contact/réponse/accord et rendement commercial à démontrer. |
| P0 | Notifications | Historique reclassé : 772 recorded, 22 expired, 659 unknown ; anciens états conservés, aucun renvoi massif. WhatsApp BIC300 reçu selon confirmation du titulaire. Push test : deux acceptations FCM, une tentative par appareil. | Affichage push sur téléphone et retour WhatsApp entrant corrélé au mandat. recorded ne signifie ni remis ni lu ; les 659 remises historiques ne sont pas reconstructibles sans preuve. |
| P1 | GUARDIAN | Dates invalides/périmées affichées inconnues ; contrôle externe de déploiement réussi à 13 h 45 heure du Bénin ; hôte/interne opérationnels. Planification GitHub en lecture seule sur la branche par défaut prod, workflow actif. | Premier passage planifié et cadence régulière à prouver. L’observation externe de déploiement ne reste pas fraîche indéfiniment. Collecteurs signalés paused/POLICY_PAUSED. |
| P1 | Six métiers | Contrats isolés de parcours, commerce autonome et sources ; routes publiques sur trois formats ; contrôle responsive du dernier lot réussi. | Recette réelle de chaque métier en manuel/délégué, source interne/externe, avec réponse et issue vérifiables. |
| P1 | Deal Room | Contrats SQL : proposition versionnée, double accord, réception/clôture déclarées, invité externe, contrôle propriétaire et reprise sans doublon. Android : ouverture et récupération de la même Room réussies avant incident émulateur. | Accord/réception/clôture avec interlocuteur réel ; aucun paiement ni vente réelle inféré des fixtures. |
| P1 | Android et WhatsApp | Session centrale WORKING, identité et webhook conformes, fournisseur opérationnel. APK publié 18.52.7, commit source f0c98e74 ; compilation x86_64 exacte réussie. Premier run : installation, accueil, connexion, Room, reprise notification, navigation Room et lecture PostgreSQL réussis. | Deux recettes interrompues par déconnexion de l’émulateur 37.3.10 au même endroit, y compris après réglage KVM : cette hypothèse seule ne résout pas le problème. Troisième recette également en échec sur la version stable officielle précédente 37.2.13, build 16740729. Erreurs natives ColorBuffer/texture observées ; elles orientent le diagnostic sans prouver seules la cause racine. Nouvelle recette préparée avec le backend graphique ANGLE/swangle sur 37.3.10 épinglé ; résultat non certifié. Achat/résultats/chat/missions/historique et retour Google OAuth non certifiés à ce stade. |
| P1 | UI/UX | Navigation principale regroupée ; outils professionnels dépliables ; vocabulaire/stock harmonisés ; faux badge global retiré ; état du produit exigé explicitement. Nouvelle interface observée sur bot.bj. | Audit complet tactile, contrastes, lecteur d’écran et utilisabilité avec nouveaux utilisateurs. |
| P2 | Base | Trois index strictement identiques supprimés ; contraintes/index uniques conservés. Index des preuves et du suivi push ajoutés. | Mesures p50/p95 avant/après, autres doublons avec analyse des dépendances, mise à jour PostgreSQL avec restauration éprouvée. Aucun gain de latence généralisé annoncé. |
| P2 | Livraison | Vite/Vitest et lockfile cohérents ; TypeScript global réussi. Manifeste public avec SHA, versions déclarées et digest des migrations sources. Build Docker corrigé pour recevoir le SHA sans Git ; identité de l’image vérifiée en CI. | Un manifeste de sources ne prouve pas l’identité de tous les services/APK déployés ; conserver les attestations propres à chaque livraison. |

## Cas vendeur BIC300

- Compte vendeur authentifié par le titulaire ; état neuf, Parakou, prix et plancher 300 F CFA.
- Mandat : `89d20947-85b8-412d-85e7-df452b9d353e`, actif. Dernière recherche vérifiée : 14 h 10 le 9 décembre ; prochain cycle vers 14 h 40 (Bénin).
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

Migrations appliquées : 20261209121301, 20261209121333, 20261209121430, 20261209121447, 20261209122527, 20261209125338 et 20261209130147.

Version de l’émulateur épinglée d’après l’archive officielle : https://developer.android.com/studio/emulator_archive . Le changement de version est une tentative contrôlée de résolution, pas une preuve de cause racine.

Nettoyage des fixtures Android : la suppression du compte peut échouer tant que waouh_room_requests référence encore l’acteur QA. Le nettoyage du seul acteur jetable validé par email/run, métadonnée waouh_validation et autonomie suspendue supprime désormais ce reçu après les éléments de la Room. Les anciens comptes bloqués restent à contrôler ; aucune suppression générale des utilisateurs n’est autorisée par ce script.
