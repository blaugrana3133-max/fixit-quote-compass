# V84

- Ajout d'un carnet fournisseurs dans l'espace professionnel.
- Ajout d'une estimation de marge directe par devis accepté à partir des coûts de pièces et du temps de main-d'œuvre.
- Ajout d'exports CSV des estimations et JSON des données fournisseurs/coûts.
- Ajout d'un indicateur de valorisation du stock local.
- Conservation explicite des limites : stockage local, absence de synchronisation cloud et calcul non comptable.

## Passe complémentaire — SEO configurable (V85)
- Centralisation des URL canoniques, Open Graph, Twitter et données structurées via `src/lib/site-url.ts`.
- Ajout de `VITE_SITE_URL` comme variable publique de build, à configurer avec la même origine HTTPS que `APP_URL` lors du choix du domaine définitif.
- Renforcement du préflight : contrôle du format HTTPS, de la cohérence entre `VITE_SITE_URL` et `APP_URL`, et refus d'un domaine Lovable de prévisualisation en production.
- Aucun domaine définitif inventé ; le domaine Lovable reste un secours de préproduction tant que la configuration n'est pas renseignée.
- Aucun changement des migrations, données Supabase, clés Stripe, logo ou styles.
