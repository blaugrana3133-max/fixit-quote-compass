# RepairNow V125 — Renforcement des en-têtes de sécurité

## Nouveautés
- Protection anti-clickjacking avec `X-Frame-Options: SAMEORIGIN` lorsque l'application ou l'hébergeur n'a pas déjà défini cet en-tête.
- Politique navigateur réduisant l'accès à la géolocalisation et à Topics, deux capacités non requises par les parcours actuellement identifiés.
- Désactivation des politiques de document actif héritées via `X-Permitted-Cross-Domain-Policies: none`.
- Les nouveaux en-têtes sont appliqués par le point d'entrée serveur commun, y compris aux pages d'erreur.
- Les en-têtes explicitement définis en amont sont conservés. Caméra et microphone restent autorisés pour ne pas casser les salons vidéo.

## Périmètre préservé
- Aucun changement du logo, des styles ou des composants visuels.
- Aucune modification de Supabase ou Stripe, des migrations ou du schéma de données.
- Les règles HSTS conditionnelles HTTPS et anti-cache des erreurs 5xx sont conservées.

## Vérification
- `node --test scripts/v125.test.mjs`
- `node --test scripts/v*.test.mjs scripts/preflight.test.mjs`
- Les tests Vitest et le build complet nécessitent les dépendances installées.

## Limite
Ces en-têtes renforcent la défense côté navigateur, mais ne remplacent pas un audit de déploiement, des règles CSP adaptées aux scripts tiers, ni la vérification des politiques RLS et des secrets côté hébergeur.
