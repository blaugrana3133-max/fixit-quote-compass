# RepairNow V122 — diagnostic IA structuré

## Nouveautés
- L'assistant IA peut présenter jusqu'à quatre hypothèses de panne structurées.
- Chaque hypothèse distingue une plausibilité qualitative, les éléments compatibles, les informations manquantes et une étape de validation prudente.
- Le prompt interdit de présenter cette plausibilité comme une probabilité ou une certitude.
- L'interface affiche ces éléments séparément du diagnostic préliminaire et des contrôles.
- Les champs ajoutés restent optionnels dans le schéma de lecture afin de préserver la compatibilité des diagnostics historiques.

## Périmètre préservé
- Aucun changement au logo, aux feuilles de style globales, à Supabase, aux migrations ou à Stripe.
- Aucune action automatique sur les devis, paiements ou interventions.
- Les contrôles de sécurité et l'autorisation serveur existants sont conservés.

## Vérification
- Tests statiques V122 dédiés.
- Build complet à exécuter dans un environnement avec les dépendances installées.
