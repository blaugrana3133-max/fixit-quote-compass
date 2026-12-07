# RepairNow V99 — Agenda visuel des rendez-vous

## Améliorations
- Remplacement de la liste chronologique unique par un agenda hebdomadaire sur sept jours dans l’espace réparateur.
- Navigation semaine précédente / suivante.
- Filtres par statut : tous, à confirmer, confirmés, refusés et annulés.
- Affichage des rendez-vous à l’heure du fuseau configuré pour le réparateur.
- Conservation des actions de confirmation, refus et annulation existantes.
- Aucun changement de base de données, migration, règle RLS, authentification, paiement ou secret.

## Limites
- L’agenda présente les rendez-vous déjà enregistrés ; il ne génère pas encore automatiquement les créneaux libres côté client.
- La synchronisation V98 nécessite toujours l’application de la migration `0019_shared_appointments.sql`.
- Le build complet et la suite Vitest doivent être exécutés dans un environnement avec les dépendances installées.
