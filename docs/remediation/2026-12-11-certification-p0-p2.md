# Certification P0–P2 de BOT.BJ et WAOUH — 11 décembre 2026

**Décision : certification globale ouverte.** Les résultats ci-dessous décrivent les contrôles réalisés et la preuve nécessaire pour clôturer les autres critères. Le déploiement applicatif du 9 décembre est réussi. Le nouveau changement concerne la recette Android.

| Niveau | Critère | Preuve acquise | Validation restante |
|---|---|---|---|
| P0 | Notifications et dette historique | Statuts réconciliés avec historique préservé. Test WhatsApp sortant reçu. Deux acceptations FCM documentées pour le test précédent. Reprise et accusé de lecture vérifiés sur émulateur. | Réception et ouverture d’une notification sur Android physique pendant la session du second compte. |
| P0 | Exécution et rendement des mandats | BIC300 a tourné automatiquement jusqu’au 10 décembre à 13 h 20 au Bénin, puis a expiré avec zéro contact, réponse et qualification. L’annonce neuve à 300 F CFA à Parakou est active. | Demande acheteur entrante, rapprochement et accord traçables en production. Le titulaire a confirmé disposer d’un compte distinct et d’un Android de test. |
| P0 | Prix et provenance | Échantillon BIC d’une référence déclarée avec verdict INCONNU. Un prix en EUR conserve un écart en XOF indéterminé. Les retraits et modifications invalident le cache. | Recette de collecte réelle et preuve de provenance par type de source. |
| P0 | Contrôles d’accès | Matrices propriétaire, invité et service validées sur le périmètre corrigé. Quatre RPC de session réservées au serveur. Inventaire actuel : 67 fonctions SECURITY DEFINER exécutables par anon et 112 par authenticated, dont des fonctions à garde interne ou publiques par contrat. | Revue des autres permissions et politiques. La table d’extension spatial_ref_sys autorise des écritures pour anon et authenticated. Elle appartient à supabase_admin. Le rôle postgres courant ne dispose ni du rôle propriétaire ni du droit de délégation correspondant. Intervention du fournisseur ou d’un administrateur habilité nécessaire. |
| P1 | Parcours Web, UI et six métiers | Les contrôles Web sur ordinateur, tablette et mobile et les contrats isolés des parcours sont réussis. | Recette avec utilisateurs, accessibilité complète et validation réelle des six métiers, avec sources internes et externes et modes manuel et délégué. |
| P1 | Deal Room | Contrats de proposition, double accord, réception déclarée, clôture et contrôle propriétaire. Android a ouvert puis retrouvé la Deal Room attendue après redémarrage. | Accord, réception et clôture avec les comptes du scénario réel. |
| P1 | Android et Google | APK publié 18.52.7. Reconstruction QA avec Firebase réussie. Dernière recette terminée : neuf étapes passent, puis perte de l’émulateur avant la recherche, l’historique et les onglets restants. Les journaux hôte contiennent une alerte KVM WRMSR. | La recette logicielle x86_64 a démarré la VM mais les services système Android ont perdu leur connexion avant installation de l’APK (adb 224). Ce mode est conservé comme diagnostic manuel. Le titulaire a confirmé un téléphone physique. Connexion Google et notification physique à observer. |
| P1 | GUARDIAN | Contrôles internes et hôte à jour. Deux exécutions externes planifiées réussies le 10 décembre, à 04 h 41 et 19 h 56 au Bénin. | La cadence observée dépasse la fenêtre de fraîcheur de quinze minutes et déclenche OBSERVATION_STALE. Il faut valider une planification externe qui respecte ce seuil. |
| P2 | Base | Trois index strictement dupliqués supprimés le 9 décembre et six autres le 11 décembre. Index équivalents et contraintes vérifiés. Index de preuves ajoutés. Le plan SQL des notifications en attente utilise le nouvel index partiel. | Mesures sous charge, autres doublons avec contraintes à examiner et restauration éprouvée avant mise à jour PostgreSQL. |
| P2 | Livraison | Déploiement Web 48362075172, Web/Edge 48359126140 et convergence 48359126217 réussis. | Déploiement Web 48736868093 et CI 48736867835 réussis. Les recettes réelles restantes conditionnent la certification. |

## Mesures du 11 décembre

Mesures SQL en production, par EXPLAIN ANALYZE sur deux lectures ciblées de vingt lignes au maximum. La sélection de notifications non lues en attente de push donne p50 0,061 ms et p95 0,084 ms sur vingt exécutions. La sélection des mandats actifs dont le prochain passage est dû donne p50 0,097 ms et p95 1,298 ms sur douze exécutions. Ces mesures portent sur le temps d’exécution du serveur et sur l’état observé. Les statistiques cumulées enregistrent toutefois des maxima de 2,225 s pour les requêtes liées aux mandats et de 6,462 s pour les notifications, toutes formes de requêtes confondues.

## Preuves

- [Déploiement Web vérifié](https://github.com/starlab007007/botbenin/actions/runs/48362075172)
- [Recette Web publique et contrats des parcours](https://github.com/starlab007007/botbenin/actions/runs/48351903778)
- [Déploiement et contrats de convergence](https://github.com/starlab007007/botbenin/actions/runs/48359126217)
- [Recette Android avec Firebase](https://github.com/starlab007007/botbenin/actions/runs/48362075244)
- [Recette Android en émulation CPU logicielle](https://github.com/starlab007007/botbenin/actions/runs/48735868207)
- [Contrôles GUARDIAN planifiés](https://github.com/starlab007007/botbenin/actions/runs/48622188063) et [exécution précédente](https://github.com/starlab007007/botbenin/actions/runs/48466322312)
- [Détail des corrections et migrations](2026-12-09-execution.md)

## Recette BIC du 11 décembre à 8 h 35 au Bénin

Le formulaire Flutter a envoyé la demande et le serveur a retourné l’annonce interne BIC à Parakou à 300 F CFA. La session correspondait au vendeur. Le filtre d’achat exclut désormais tous les profils du même compte pour les annonces internes et conserve l’annonce pour le compte acheteur. Le contrôle SQL sur les deux comptes confirme cette distinction. Les libellés d’état sont traduits et les fourchettes de marché de secours basées sur le prix de l’annonce retirées. Livraison du webhook à contrôler dans le run 48739157752. La demande WhatsApp et la Deal Room entre deux comptes restent à vérifier.

## Suite de la recette avec le second compte

Le 11 décembre à 8 h 48 au Bénin, le compte acheteur a trouvé l’annonce dans le parcours Flutter et ouvert la Deal Room liée au compte vendeur. À 8 h 49, l’acheteur a proposé 250 F CFA et confirmé la version 1, puis a délégué le suivi à Bot. Une exécution de Bot a été enregistrée. Le prochain passage planifié était le 12 décembre à 8 h 49. La proposition est en attente de confirmation du vendeur. L’annonce est à 300 F CFA. Les notifications de l’échange ont été enregistrées côté vendeur.

Le téléphone Android du second compte s’est enregistré. Firebase a accepté le push de test à 8 h 50, en une tentative. La lecture sur téléphone et le retour de connexion Google restent à vérifier. Le correctif d’exclusion de ses propres annonces et de traduction des états est passé par le déploiement Native Messaging 48739157794. Le parcours utilisateur simplifié est en validation dans la PR #247.
