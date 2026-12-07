# RepairNow V132 — SEO fiable et aligné sur le domaine public

## Améliorations
- Génération automatique de `public/sitemap.xml` et `public/robots.txt` avant chaque build (`prebuild`).
- Utilisation de `VITE_SITE_URL` comme origine canonique commune ; conservation du domaine Lovable existant comme secours tant que le domaine définitif n'est pas renseigné.
- Validation stricte de l'origine : HTTPS obligatoire hors développement local, sans chemin, identifiants, paramètres ni fragment.
- Sitemap limité aux pages publiques indexables disposant déjà d'une URL canonique ; exclusion des espaces privés, de la connexion, des confirmations de paiement et des liens de reprise.
- Date `lastmod` mise à jour lors de la génération du sitemap.

## Préservation
Aucun changement de logo, de design, de contenu commercial, de Supabase, de Stripe ou de migration. Les pages et métadonnées existantes restent la source du contenu SEO ; cette version aligne les fichiers d'exploration sur le domaine configuré.

## Validation
- Tests V132 dédiés : 5/5 réussis.
- Suite complète des tests Node de régression et préflight : à confirmer dans le rapport de livraison.
- Le build complet nécessite les dépendances installées et `VITE_SITE_URL` configuré avec le domaine public définitif.
