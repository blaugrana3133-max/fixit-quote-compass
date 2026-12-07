# RepairNow V131 — confort mobile

## Améliorations
- Zones tactiles d’au moins 44 px pour les commandes usuelles sur petits écrans et appareils tactiles.
- Champs de formulaire conservés à 16 px minimum pour éviter le zoom automatique sur iOS.
- Tableaux et blocs larges consultables par défilement horizontal avec inertie et confinement du geste.
- Boîtes de dialogue limitées à la hauteur réelle de l’écran (`dvh`) et défilables.
- Classe utilitaire `mobile-safe-bottom` pour tenir compte de la zone sûre des appareils avec barre système.
- Prévention du débordement horizontal de la page sur petits écrans.

## Préservation
Aucun changement des composants de marque, de la palette, du logo, des schémas/migrations Supabase ou de l’intégration Stripe. Aucun changement de fonctionnalité métier.

## Validation
Tests V131 dédiés via `npm run test:v131`. Le build complet doit être exécuté dans un environnement avec les dépendances du projet installées.
