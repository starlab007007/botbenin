# Archivage des conversations directes
- Toutes les lignes existantes au moment de la migration ont été masquées de la liste active, sans supprimer de messages, états, transactions ou Deal Rooms.
- Les nouvelles conversations sont actives par défaut. Un message réellement postérieur à archived_at rouvre une conversation sans réimporter les badges non lus précédents.
- L'archive reste soumise aux règles de propriété existantes ; pas d'extension des permissions.
- Proposition d'automatisation : quotidien à 02h00 heure du Bénin, archivage des conversations inactives 30 jours, à condition de n'avoir aucun mandat en cours, accord, livraison, paiement, litige ni transaction ouverte ; garder les preuves et le contenu intégral ; réouverture sur nouvelle activité, journal agrégé et restauration manuelle. Ne pas activer de purge définitive ni de politique automatique sans validation du délai.
- Ce mécanisme concerne les conversations directes de WAOUH, pas les autres bots, modèles de données ou états commerciaux.
