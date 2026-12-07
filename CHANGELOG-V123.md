# RepairNow V123 — base de connaissances métier contextualisée

## Nouveautés
- Le résultat de prédiagnostic affiche jusqu'à trois références métier rapprochées des symptômes décrits.
- Chaque référence expose un résumé, des questions de clarification et les conditions d'arrêt/sécurité utiles.
- Les contenus proviennent de la base `repair-knowledge.ts` déjà présente dans le projet ; aucune connaissance externe ni compatibilité de pièce n'est inventée.
- Le rapprochement est présenté comme une aide à la vérification, jamais comme une confirmation de panne.
- Les références et les conditions de sécurité sont affichées après le résultat, sans modifier les données enregistrées ni les appels de paiement.

## Limites assumées
- Cette version n'ajoute pas d'apprentissage automatique à partir de l'historique client : aucun historique transversal n'est créé ni consulté.
- Les recommandations restent génériques lorsque la documentation exacte du fabricant/modèle n'est pas disponible.
- Les articles sont limités à trois pour garder une interface lisible et des performances prévisibles.

## Périmètre préservé
- Logo, styles globaux, Supabase, migrations, authentification/RLS et Stripe non modifiés.
- Aucun envoi, paiement, changement de devis ou intervention déclenché automatiquement.

## Vérification
- Tests statiques V123 dédiés.
- Régression complète et build de production à exécuter dans un environnement avec les dépendances installées.
