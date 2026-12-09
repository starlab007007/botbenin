# BOT.BJ / WAOUH — attestation de livraison en production

Point de contrôle : 9 décembre 2026 à 18 h 29 (Bénin).

La livraison Web et serveur est effectuée. La certification intégrale P0–P2 et Android n’est pas prononcée.

| Élément | Résultat observé |
|---|---|
| Image Web servie | Manifeste public `91a433463b4489648489c8cecb6084078e3f7779`, build 17:22:27 UTC. |
| Migrations sources | 418 ; dernière `20261209171257_legacy_session_rpc_direct_access.sql`. Le manifeste décrit les sources ; les migrations correctives ont aussi été appliquées et vérifiées séparément dans PostgreSQL. |
| Déploiement Web | Run 48359126246 réussi, avec contrôle des moteurs et conservation des images de retour arrière. Application vendeur actualisée puis mandat BIC accessible. |
| CI Web / Edge | Run 48359126140 réussi, dont contrôles responsive ordinateur/tablette/mobile et contrats de prix. |
| Convergence | Contrats et déploiement Edge du run 48359126217 réussis. Chat v2 48353533835 et Native Messaging 48353533744 réussis. |
| Accès complémentaires | Quatre anciennes RPC de mutation de session réservées au service ; vérification réelle des signatures : visiteurs/utilisateurs refusés, service autorisé. Matrice SQL isolée réussie, appels internes privilégiés préservés. Jetons de session retirés des journaux client. |
| Mandat BIC300 | Neuf, Parakou, prix/plancher 300 F CFA. Mandat actif, exécution vérifiée à 18 h ; contact/réponse/qualification 0/0/0. Aucun rendement commercial inventé. |
| Recette Android terminée | Run 48358392954 : neuf étapes réussies, puis émulateur déconnecté ; résultat global en échec. La remise du lanceur natif ne suffit pas à résoudre la déconnexion. Compte et fixtures QA nettoyés automatiquement. |
| Correction Firebase QA | Les journaux de publication 46176774532 attestent la présence de Firebase dans l’APK publié. Sa reconstruction x86_64 omettait cette configuration. Correctif `1627313a704a90189c882ebcc575863a0997e538` enregistré sur prod ; étape de restauration/validation Firebase du nouveau run 48362075244 réussie. Compilation et recette complète encore en cours. |

Le complément `1627313a` modifie la recette Android et sa documentation ; il ne remplace pas l’APK public. Son déploiement Web automatique 48362075172 est en cours à ce point de contrôle. La version applicative vérifiée ci-dessus est celle effectivement servie, pas une version seulement mise en file d’attente.

## Ce qui est livré

Preuves distinctes de traitement, acceptation fournisseur et lecture des notifications ; idempotence des réponses et qualifications des mandats ; classement traçable de la dette historique sans renvoi massif ; garde-fous de prix, devises, modèle exact, fraîcheur et provenance ; invalidation du cache après modifications/modération ; contrôles propriétaire et restrictions des RPC privilégiées ; corrections de schéma et de session ; index strictement dupliqués retirés et index de preuves ajoutés ; navigation et vocabulaire harmonisés ; identité des images et retour arrière vérifiables.

Le cas BIC a prouvé un envoi WhatsApp reçu selon le titulaire et l’exécution automatique du mandat. Les acceptations FCM serveur et la récupération d’une notification après arrêt de l’application sont des preuves distinctes ; elles ne certifient pas une remise FCM sur téléphone physique.

## Conditions encore ouvertes

- Android : déconnexion de l’émulateur non résolue ; parcours restants et retour Google sur téléphone à certifier. Aucun APK non certifié n’est publié en remplacement.
- Commerce : demande acheteur différée par le titulaire ; réponse, accord, réception et clôture réels à éprouver, ainsi que les six métiers en manuel/délégué et les sources internes/externes.
- GUARDIAN : contrôles de déploiement et observations internes disponibles ; cadence externe GitHub non observée malgré planification active. Une ancienne observation externe reste périmée, pas « saine » indéfiniment.
- Accès : revue exhaustive des politiques et fonctions du projet partagé à terminer. L’alerte RLS résiduelle concerne spatial_ref_sys détenue par supabase_admin, rôle absent de la connexion disponible ; pas de contournement de ces droits.
- Base : mise à jour PostgreSQL avec restauration éprouvée et mesures p50/p95 ; les autres index potentiellement dupliqués restent soumis à analyse des contraintes.
- UI/UX : accessibilité et tests d’utilisabilité complets avec de nouveaux utilisateurs restent à conduire.

## Preuves consultables

- Manifeste public : https://bot.bj/waouh-build-manifest.json
- Mandat vendeur : https://bot.bj/app/missions?mandate=89d20947-85b8-412d-85e7-df452b9d353e
- Déploiement Web vérifié : https://github.com/starlab007007/botbenin/actions/runs/48359126246
- CI Web/Edge : https://github.com/starlab007007/botbenin/actions/runs/48359126140
- Convergence serveur : https://github.com/starlab007007/botbenin/actions/runs/48359126217
- Recette Android terminée : https://github.com/starlab007007/botbenin/actions/runs/48358392954
- Nouvelle recette avec Firebase restauré : https://github.com/starlab007007/botbenin/actions/runs/48362075244
- Détail des corrections : docs/remediation/2026-12-09-execution.md
