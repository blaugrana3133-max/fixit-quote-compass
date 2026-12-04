# RepairNow V58 — Encyclopédie mathématique

## Objectif

V58 ajoute un parcours mathématique très large, de la logique élémentaire aux mathématiques contemporaines et à leurs applications. Les fiches sont accessibles hors ligne dans le centre de connaissances, avec recherche et filtre « Mathématiques — fondamentales à avancées ».

## Domaines couverts

1. Logique, ensembles, preuves et raisonnement.
2. Arithmétique, théorie des nombres, congruences et conjectures célèbres.
3. Algèbre, polynômes, groupes, anneaux et corps.
4. Algèbre linéaire, matrices, espaces vectoriels, valeurs propres et SVD.
5. Analyse réelle, limites, dérivées, intégrales, suites et séries.
6. Calcul multivarié, optimisation et équations différentielles.
7. Analyse complexe, Fourier, Laplace, signaux et automatique.
8. Géométrie euclidienne, sphérique, non euclidienne, projective et différentielle.
9. Probabilités, Bayes, statistiques, lois et théorèmes limites.
10. Combinatoire, graphes, réseaux, théorie des jeux et information.
11. Analyse numérique, calcul scientifique, interpolation et approximation.
12. Analyse dimensionnelle, unités, incertitudes et modélisation physique.
13. Tenseurs, relativité, topologie, analyse fonctionnelle et théorie de la mesure.
14. Cryptographie mathématique, fractales, chaos, apprentissage automatique et mathématiques quantiques.
15. EDP, méthodes variationnelles, mathématiques financières et actuarielles.

## Évaluation

- 12 nouvelles questions d'auto-évaluation.
- 8 cas pratiques avec une fiche associée : unités, Bayes, conditionnement numérique, causalité, échantillonnage, optimisation, cryptographie et statut des conjectures.
- Les cas et quiz sont pédagogiques et ne constituent ni certification ni validation professionnelle.

## Bibliothèque de calcul locale

`src/lib/math-toolkit.ts` expose des fonctions pures testées : PGCD, PPCM, primalité, factorisation, moyenne, médiane, variance, produit scalaire, multiplication de matrices, déterminant 2×2, dichotomie et régression linéaire.

Les entrées invalides sont rejetées explicitement. Les fonctions ne font aucun appel réseau, n'écrivent aucune donnée et n'effectuent aucune action sur un système externe.

## Précautions scientifiques

- Une approximation numérique n'est pas une démonstration.
- Une corrélation n'établit pas une causalité.
- Un résultat dépend toujours de son domaine, de ses hypothèses, des unités et de la précision des données.
- Les conjectures ouvertes (dont l'hypothèse de Riemann) sont identifiées comme telles, sans prétendre les résoudre.
- Les modèles mathématiques ne remplacent pas la validation métier, médicale, financière, industrielle ou de sécurité.

## Périmètre technique

Ajout local dans `mathematics-specialist.ts`, `math-toolkit.ts`, tests dédiés et intégration à la recherche/catégorie du centre existant. Aucun changement de CSS ou design, logo, Stripe, Supabase, migrations, schéma ou intégration.
