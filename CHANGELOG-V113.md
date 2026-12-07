# RepairNow V113 — amélioration SEO et accessibilité

- Correction de la structure HTML de `/formation` : suppression d'un élément `<main>` imbriqué dans le `<main>` global de l'application.
- Ajout de l'URL canonique et des métadonnées Open Graph/Twitter à la page Formation, en s'appuyant sur `siteUrl()` pour respecter le domaine configuré au build.
- Ajout de `/formation` au sitemap public avec une date de dernière modification cohérente.
- Ajout de quatre tests de régression couvrant la structure sémantique, les métadonnées, la présence de la route et l'exclusion des parcours privés du sitemap.
- Aucun changement Supabase, Drizzle, migration, RLS, authentification, paiement Stripe, clé ou secret.
