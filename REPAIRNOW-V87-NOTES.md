# RepairNow V87 — dossier de diagnostic mieux qualifié

## Évolution principale
- Le résultat de diagnostic affiche désormais un indicateur de complétude du dossier, calculé côté serveur à partir des informations réellement saisies : catégorie, marque, modèle, panne initiale, contexte d’apparition, longueur de description et photos jointes.
- Les éléments manquants sont explicitement listés pour aider le réparateur à compléter le dossier avant de conclure.
- Le score est normalisé sur 100 et classé en informations limitées, partielles ou bien renseignées.
- L’interface précise clairement que ce score mesure la complétude des informations, jamais la probabilité d’une panne ni la fiabilité du diagnostic.
- Les libellés sont disponibles en français et en anglais.

## Compatibilité et données
- Le champ `evidence` est facultatif dans le schéma : les diagnostics historiques sans ce champ restent lisibles.
- Le score est ajouté au résultat après validation de la réponse IA ; il n'est pas demandé au modèle et ne peut donc pas être inventé par lui.
- Aucun changement de table, migration, politique RLS, authentification, Stripe ou secret n'est inclus.
- Aucun contenu de diagnostic existant n'est écrasé.

## Vérifications
- Tests statiques V84, V85, V86, V87 et préproduction : 18/18 réussis avec Node test runner.
- La suite Vitest, le lint et le build complet restent à exécuter dans un environnement où les dépendances du projet sont installées.
- Le contrôle de préproduction doit encore être exécuté pour l'état complet des avertissements.
