# RepairNow V102 — actualités et alertes dans l'espace client

- Ajout d'un fil d'actualités dans l'espace client authentifié.
- Affichage des devis reçus avec leur montant et leur date.
- Affichage des événements de progression connus : affectation, acceptation, refus, réparation en cours et intervention terminée.
- Filtrage strict des événements d'historique sur les interventions appartenant au compte client.
- Tri du plus récent au plus ancien et limite d'affichage à 12 éléments.
- Le centre de notifications et les préférences existants des réparateurs sont conservés.
- Le fil utilise les données déjà chargées par l'espace de travail et bénéficie donc de son actualisation périodique existante.

## Limites

- Il s'agit d'actualités dans l'espace client, pas d'un service d'e-mail, SMS ou notifications push.
- Les événements de rendez-vous restent visibles dans le module de réservation ; ils ne sont pas dupliqués dans ce fil.
- Aucun changement de schéma Supabase, migration, RLS, authentification, stockage, paiement ou secret.
- Les tests V102 sont des tests de régression statiques. Build complet et suite Vitest à exécuter avec les dépendances installées.
