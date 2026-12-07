# RepairNow V98 — Réservations partagées client / réparateur

## Fonctionnalités
- Les réparateurs vérifiés définissent leurs horaires hebdomadaires et leur fuseau horaire depuis l'espace professionnel.
- Les clients connectés peuvent demander un rendez-vous depuis une intervention active qui leur appartient.
- Le réparateur voit les demandes, puis peut confirmer ou refuser. Le client peut annuler une demande ou un rendez-vous futur.
- Les statuts sont partagés entre les deux espaces et persistés dans Supabase.
- Les horaires, durées, dates futures et chevauchements sont contrôlés côté serveur / PostgreSQL.
- Un verrou transactionnel par réparateur protège la création et la confirmation contre les doubles réservations concurrentes.
- Les tables sont protégées par RLS et aucun accès direct n'est accordé à `anon` ou `authenticated`. Les opérations passent par des fonctions RPC réservées à `service_role`, appelées depuis les fonctions serveur authentifiées.

## Migration indispensable
La migration `drizzle/migrations/0019_shared_appointments.sql` doit être appliquée à la base Supabase/Lovable avant d'utiliser le planning V98. Le code V98 ne peut pas créer les tables à distance tout seul. Après migration, les réparateurs doivent enregistrer leurs disponibilités dans leur espace professionnel.

## Limites restantes
- Aucun e-mail, SMS ou push n'est envoyé lors d'une demande, confirmation, annulation ou refus.
- Le client doit être connecté et avoir une intervention active attribuée à son compte.
- Les créneaux sont contrôlés côté serveur au moment de la demande et de la confirmation ; il ne s'agit pas encore d'un calendrier visuel avec génération automatique des créneaux disponibles.
- La migration n'a pas été exécutée sur le projet Supabase réel : aucune connexion à la base de production n'est disponible depuis cette session.
- Aucun déploiement du site en ligne n'a été effectué.

## Vérifications
Tests statiques V98 ajoutés. Le build TypeScript/Vite et la suite Vitest complète nécessitent les dépendances (`node_modules`), absentes de l'archive de travail.
