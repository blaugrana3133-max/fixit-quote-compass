# RepairNow V133 — Acquisition et découverte des réparations

## Améliorations
- Ajout de recherches rapides (iPhone, PS5, batterie, écran, lave-linge) dans le catalogue existant ; elles pilotent le filtre déjà présent et disposent d'un état accessible `aria-pressed`.
- Ajout d'un bouton de remise à zéro du filtre sans changer le parcours de sélection d'une catégorie vers le devis prérempli.
- Ajout d'une FAQ visible et d'un balisage structuré `FAQPage` construits depuis la même constante, afin d'éviter les divergences entre contenu affiché et données SEO.
- Clarification du titre et de la description SEO de la page catégories, sans promesse de couverture géographique ou de classement Google.

## Préservation
Aucun changement du logo, du système visuel, de Supabase, de Stripe, des migrations ou du catalogue de catégories. Aucun contenu de ville ou de couverture locale n'a été inventé.

## Validation
- Tests V133 dédiés : 4/4 réussis.
- Suite de régression Node et préflight : 235/235 réussis.
- Préflight opérationnel : 0 erreur bloquante, 7 points à vérifier avant production.
- Build complet non exécuté : les dépendances ne sont pas installées dans l'environnement de travail.
