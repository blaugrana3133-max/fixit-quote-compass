# RepairNow V48 — connaissances et performance

## Nouveaux contenus techniques

Le centre de connaissances ajoute deux fiches générales, non spécifiques à une marque :

- **Diagnostic avancé de la charge USB-C** : vérification des accessoires, des spécifications du modèle et de la négociation d’alimentation ; limites des mesures ; critères d’arrêt en cas d’humidité, d’échauffement ou de dommage.
- **Diagnostic des caméras, microphones et haut-parleurs** : isolation du symptôme, vérifications non destructives, confidentialité des tests et limites liées aux calibrations/appairages.

Les procédures exactes du fabricant et les règles de sécurité applicables restent prioritaires. Ces fiches ne donnent pas de valeurs électriques universelles et ne remplacent pas une formation pratique.

## Optimisations

- Les champs de recherche normalisés du catalogue de connaissances sont calculés une seule fois au chargement du module, plutôt qu’à chaque frappe et pour chaque article.
- La recherche conserve la correspondance de tous les mots saisis, ignore les accents et classe les résultats les plus pertinents en tête (titre, puis mots-clés, puis contenu).
- Les groupes de la grille de contrôle qualité sont pré-calculés et réutilisés au rendu, au lieu de reconstruire les groupes et filtrer toute la liste à chaque mise à jour d’état.

Un microbenchmark local Node.js sur 12 000 recherches (3 requêtes répétées) a mesuré 2 249,4 ms pour V47 contre 230,5 ms pour V48, soit environ 9,76× plus rapide dans ce test. Les résultats des fiches V47 ont été comparés sur ces requêtes ; les résultats supplémentaires proviennent des deux nouvelles fiches. Ce microbenchmark n’est pas une mesure de chargement navigateur : le build et les mesures Lighthouse doivent être réalisés sur la préproduction avec les dépendances installées et un environnement constant.

## Périmètre

Aucun changement de design/CSS, logo, Stripe, Supabase, schéma, migration, intégration ou configuration n’est inclus. La recherche et les outils ajoutés restent locaux à l’application ; aucun nouvel appel réseau ni stockage n’est introduit.
