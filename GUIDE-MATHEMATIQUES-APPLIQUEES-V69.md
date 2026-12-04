# RepairNow V69 — Mathématiques appliquées avancées

## Périmètre

La V69 complète l'encyclopédie mathématique existante par 13 fiches structurées :

1. Processus stochastiques et chaînes de Markov.
2. Séries temporelles et prévision.
3. Plans d'expériences et inférence expérimentale.
4. Fiabilité, survie et analyse des défaillances.
5. Théorie de l'information et entropie.
6. Méthodes asymptotiques et perturbations.
7. Éléments finis : formulation, maillage et convergence.
8. Volumes finis et lois de conservation.
9. Optimisation numérique et conditions KKT.
10. Propagation des incertitudes et métrologie.
11. Analyse dimensionnelle et similitude.
12. Traitement du signal et analyse fréquentielle.
13. Modèles graphiques probabilistes.

Chaque fiche contient une synthèse, des mots-clés, des questions de cadrage, des contrôles méthodologiques et des éléments à consigner. Huit questions de quiz et six études de cas complètent les nouveaux thèmes.

## Méthode et limites

Les fiches sont des supports pédagogiques de cadrage, pas des certificats de compétence ni des solveurs validés pour une application industrielle. Les hypothèses, unités, conditions aux limites, incertitudes, résidus et domaines de validité doivent être vérifiés avant toute utilisation. Les modèles numériques ne remplacent ni l'étalonnage ni la validation expérimentale.

Les thèmes ont été recoupés avec des programmes universitaires publics de mathématiques appliquées et d'ingénierie :
- UC3M, programme de mathématiques appliquées : algèbre matricielle, calcul numérique, calcul vectoriel, probabilités/statistiques, EDO/EDP et variables complexes : https://www.uc3m.es/bachelor-degree/mathematics-applied
- MIT Course Catalog, analyse numérique : recherche de racines, interpolation, approximation, intégration, EDO et algèbre linéaire directe/itérative : https://catalog.mit.edu/subjects/18/
- IIT Dharwad, programme de mathématiques d'ingénierie avancées : calcul tensoriel/vectoriel, transformées, EDP, méthodes numériques, optimisation et probabilités : https://iitdh.ac.in/sites/default/files/2025-01/Mechanical%20Material%20and%20Aerospace%20Engineering%2001-15-25.pdf

Ces références justifient la pertinence des domaines, mais ne constituent pas une validation externe de chaque explication de l'application.

## Modifications techniques

- `src/lib/mathematics-specialist.ts` : 13 fiches, 8 quiz et 6 cas pratiques supplémentaires.
- `src/test/mathematics-specialist.test.ts` : vérification des identifiants, liens entre cas et fiches, et cohérence des réponses.
- Aucun changement de styles, composants visuels, logo, Stripe, Supabase, migrations, schéma ou intégration distante.
