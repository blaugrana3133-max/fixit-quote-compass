# RepairNow V60 — laboratoire de mathématiques approfondies

## Objectif

V60 prolonge exclusivement la base V59. Le centre de connaissances devient un parcours de mathématiques de niveau avancé, recherche et calcul scientifique. Les fiches donnent des repères de définition, hypothèses, limites, questions de contrôle et éléments à consigner. Elles ne remplacent ni un cours complet, ni un article de recherche, ni une démonstration détaillée.

## 28 nouveaux domaines

1. Théorie analytique des nombres, fonctions zêta et fonctions L.
2. Théorie algébrique des nombres, corps de nombres et idéaux.
3. Équations diophantiennes et géométrie arithmétique.
4. Combinatoire additive et ensembles de sommes.
5. Analyse harmonique avancée et intégrales singulières.
6. Ondelettes et analyse multirésolution.
7. Analyse microlocale et front d’onde.
8. Formes différentielles et cohomologie de de Rham.
9. Géométrie symplectique et systèmes hamiltoniens.
10. Géométrie de contact et dynamique.
11. Théorie K algébrique et topologique.
12. Algèbres d’opérateurs, algèbres C* et de von Neumann.
13. Géométrie non commutative et triplets spectraux.
14. Théorie des modèles.
15. Calculabilité, complexité et théorie de la preuve.
16. Théorie descriptive des ensembles.
17. Géométrie tropicale.
18. Théorie des singularités et catastrophes.
19. Théorie des nœuds et invariants topologiques.
20. Homologie persistante et topologie des données.
21. Commande optimale et principe du maximum de Pontryagin.
22. Théorie des jeux et conception de mécanismes.
23. Optimisation robuste sous incertitude.
24. Problèmes inverses et régularisation.
25. Algèbre linéaire numérique et calcul spectral.
26. Différentiation automatique.
27. Géométrie de l’information.
28. Calcul fractionnaire.

> Le contenu ajouté comporte 28 fiches spécialisées. Les fiches abordent les cadres et hypothèses sans prétendre fournir une couverture exhaustive de ces domaines.

## Nouvelles fonctions de calcul locales

Le module `src/lib/math-toolkit.ts` reçoit :

- Intégration composite de Simpson pour fonctions suffisamment régulières, avec nombre pair de sous-intervalles.
- Dérivée numérique par différences centrées, explicitement approximative.
- Recherche de racine par itération de Newton avec indication de convergence et résidu.
- Évaluation polynomiale par schéma de Horner.
- Résolution de systèmes linéaires par élimination de Gauss avec pivot partiel et détection de singularité numérique.
- Transposition de matrices rectangulaires.

Ces fonctions sont pures, locales, sans stockage ni appel réseau. Les résultats flottants restent soumis à l’arrondi, au conditionnement et aux hypothèses numériques. Newton n’est pas garanti convergent ; une dérivée par différences finies est une approximation ; Simpson suppose une régularité suffisante ; l’élimination de Gauss ne remplace pas des méthodes spécialisées pour les très grands systèmes creux ou mal conditionnés.

## Formation et cas pratiques

- 12 questions supplémentaires pour vérifier les notions avancées.
- 8 cas pratiques supplémentaires : vérification d’une affirmation sur la fonction zêta, problème inverse, système mal conditionné, équilibre de Nash, persistance topologique, commande optimale, gradients automatiques et optimisation robuste.
- Les cas sont liés à leur fiche d’appui et les bonnes réponses sont contrôlées automatiquement par les tests.

## Rigueur et limites

- Une simulation, un calcul sur un nombre fini de cas ou une approximation ne constitue pas une preuve générale.
- Les conjectures et problèmes ouverts restent explicitement identifiés comme tels ; aucun résultat ouvert n’est présenté comme résolu.
- Les hypothèses, domaines, conventions, conditions aux limites, unités, normes et critères de convergence doivent être explicités.
- Les résultats numériques doivent être examinés au regard du conditionnement, des résidus, de la précision et d’une validation indépendante.
- Ces outils pédagogiques ne doivent pas piloter seuls un équipement physique, médical, financier ou de sécurité.

## Vérifications réalisées

- Compilation TypeScript ciblée des modules de connaissances et de calcul.
- Contrôle runtime des identifiants uniques, des réponses de quiz et des références des cas.
- Tests numériques de fumée sur Simpson, dérivée centrée, Newton et résolution linéaire.
- 6 tests de précontrôle réussis ; le script de préproduction conserve 7 points déjà connus à traiter avant lancement.
- Les tests applicatifs complets et le build de production n’ont pas été exécutés faute de dépendances installées dans l’environnement.

## Fichiers V60

- `src/lib/mathematics-specialist.ts`
- `src/lib/math-toolkit.ts`
- `src/test/mathematics-specialist.test.ts`
- `src/test/math-toolkit.test.ts`
- `GUIDE-MATHEMATIQUES-MONSTRUEUSES-V60.md`
- `REPAIRNOW-CHANGES.md`

Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégration.
