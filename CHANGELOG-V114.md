# RepairNow V114 — cohérence du sitemap et des routes

- Le contrôle de préproduction compare désormais chaque chemin du sitemap aux chemins déclarés dans `src/routeTree.gen.ts` et signale les URLs sans route correspondante (`sitemap-route-missing`).
- Le contrôle vérifie la structure élémentaire du XML (`urlset`) et exige une balise `<loc>` par entrée `<url>`.
- Ajout de tests de régression dédiés aux routes absentes et aux sitemaps XML incomplets.
- Les vérifications restent statiques : elles ne remplacent pas une validation HTTP réelle du site publié.
- Aucun code métier, fichier Supabase/Drizzle, migration, règle RLS, authentification, stockage, paiement Stripe, clé ou secret n'a été modifié.

## V115

Voir `CHANGELOG-V115.md` : extension du parcours de formation, amélioration de la validation de progression locale et nouveaux tests.

## V115 — formation et performances

Les six outils lourds de la page Formation sont désormais en chunks séparés et montés à la demande. Le parcours Academy est étendu à 8 domaines et 32 leçons, avec 24 questions et 8 cas. Voir `CHANGELOG-V115.md`.
