# RepairNow V98

## Réservations partagées client / réparateur
La V98 remplace le planning local V97 par un système de rendez-vous partagé, persisté côté Supabase : disponibilités hebdomadaires du réparateur, demande côté client, confirmation/refus côté réparateur et annulation côté client.

### Migration à appliquer avant utilisation
Appliquer `drizzle/migrations/0019_shared_appointments.sql` à la base Supabase/Lovable du projet. Sans cette migration, les appels de planning renverront une erreur explicite. Après migration, chaque réparateur vérifié doit enregistrer ses disponibilités.

### Sécurité
Les tables sont protégées par RLS, sans accès direct `anon` ou `authenticated`. Les opérations passent par des fonctions PostgreSQL `SECURITY DEFINER` dont l'exécution est réservée à `service_role`, appelées depuis les fonctions serveur après authentification. Les demandes sont vérifiées par rapport au client, à l'intervention, au statut et aux horaires du réparateur. Un verrou transactionnel par réparateur empêche les réservations concurrentes sur le même créneau.

### Limites
Pas de notifications e-mail/SMS/push, pas de déploiement effectué, pas de migration appliquée sur la base réelle depuis cette session. Les dépendances n'étant pas présentes dans l'archive, build TypeScript/Vite et suite Vitest complète non exécutés.

### Tests statiques
`node --test scripts/v98.test.mjs`
