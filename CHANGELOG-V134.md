# RepairNow V134 — Espace client enrichi

## Améliorations
- Ajout de trois indicateurs dans « Mes demandes de réparation » : total des demandes, demandes encore actives et demandes terminées.
- Ajout d'une recherche client sur la référence, la marque, le modèle, la catégorie, le problème et la ville.
- Recherche insensible aux accents et à la casse, avec temporisation via `useDeferredValue` pour préserver la fluidité de saisie.
- Tri des demandes de la plus récente à la plus ancienne ; les dates invalides restent à la fin.
- Conservation de la progression, de l'historique et du formulaire d'avis existants.
- État vide explicite lorsque la recherche ne retourne aucun résultat.

## Préservation
Aucune modification du logo, du système visuel, de Supabase, de Stripe, des migrations ou des flux de paiement. La recherche opère uniquement sur `data.clientRequests`, déjà fourni à l'espace client par la logique serveur existante.

## Validation
- Tests V134 dédiés : 4 tests.
- Suite de régression Node et tests de préflight exécutés séparément.
- Le build applicatif doit être confirmé dans un environnement avec les dépendances installées.
