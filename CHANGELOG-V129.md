# RepairNow V129 — Vérification renforcée des paiements

- Vérification serveur du montant exact, de la devise EUR, de l'identifiant de session, du client de référence et des métadonnées Stripe avant de marquer un paiement comme confirmé.
- Revalidation du devis accepté et du rattachement de l'intervention au client connecté lors de la page de confirmation.
- Application des mêmes contrôles à la synchronisation des paiements en attente dans l'espace client.
- Refus de créer un Checkout à partir d'un montant de devis invalide ou non positif.
- Aucun changement des migrations, des règles Supabase, de la configuration Stripe, du logo, des styles ou de l'identité visuelle.

## Vérification

Tests statiques et tests ciblés V129 exécutés. Le build complet nécessite l'installation des dépendances du projet. Les paiements réels doivent toujours être validés en environnement Stripe de test puis en production avec les clés et URL propres au compte RepairNow.
