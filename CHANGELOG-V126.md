# RepairNow V126 — Protection des réponses privées et des liens de reprise

## Corrections
- Les Server Functions protégées par `requireSupabaseAuth` renvoient désormais `Cache-Control: private, no-store, max-age=0`, `Pragma: no-cache` et `Vary: Authorization, Cookie` pour éviter la conservation ou la réutilisation de réponses contenant des données privées.
- La révocation d'un lien de reprise de devis passe désormais par le même contrôle anti-abus côté serveur que sa création, sa consultation et son renouvellement.

## Périmètre préservé
- Aucun changement du logo, des styles ou des composants visuels.
- Aucune modification de Supabase, Stripe, des migrations ou du schéma de données.
- Les règles d'autorisation existantes et les contrôles atomiques SQL restent inchangés.

## Vérifications
- `node --test scripts/v126.test.mjs`
- `node --test scripts/v*.test.mjs scripts/preflight.test.mjs`
- Le build complet et Vitest nécessitent l'installation des dépendances du projet.
