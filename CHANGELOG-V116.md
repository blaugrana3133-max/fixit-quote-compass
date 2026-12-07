# RepairNow V116 — performance opérationnelle et fiabilité des exports

## Périmètre
Cette version poursuit l'amélioration de l'application principale. Aucun travail pédagogique n'a été ajouté à RepairNow Academy, conformément à la demande.

## Améliorations
- Ajout du hook `useVisibleInterval`, qui arrête les mises à jour périodiques lorsque l'onglet est masqué, puis rafraîchit immédiatement les données au retour.
- Le chronomètre d'intervention (1 seconde) et le tableau de suivi SLA (60 secondes) utilisent ce mécanisme : moins de travail React inutile dans les onglets inactifs, sans dérive du temps affiché puisque le temps écoulé reste calculé depuis l'horodatage de départ.
- Protection des exports CSV du chronomètre contre l'interprétation de cellules comme formules de tableur (`=`, `+`, `-`, `@`, y compris après espaces/contrôles initiaux).
- Révocation différée de l'URL Blob du CSV afin de laisser au navigateur le temps d'initialiser le téléchargement.
- Ajout de tests de régression dédiés V116 et d'un test Vitest pour les cellules CSV dangereuses.

## Limites de mesure
- Aucun gain chiffré de CPU, mémoire ou temps de chargement n'est revendiqué sans profilage navigateur comparatif.
- Build Vite, ESLint, Vitest et Lighthouse restent à exécuter dans un environnement avec les dépendances installées.

## Périmètre protégé
- Aucun fichier `supabase/` ou `drizzle/` modifié.
- Aucun changement d'authentification, de RLS, de RPC, de secrets ou de flux Stripe.
- Aucun changement à RepairNow Academy.
