# RepairNow V63 — Référentiel marques, appareils et pièces

## Objectif

V63 enrichit le catalogue de devis avec un annuaire transversal de fabricants et un référentiel de familles de pièces pour les appareils grand public, informatiques, électroménagers, domotiques, de mobilité, de santé et d'atelier.

## Contenu livré

- 36 catégories d'appareils conservées, avec listes de marques étendues par famille.
- 650 noms de marques/écosystèmes distincts référencés dans le répertoire consolidé.
- 948 associations marque ↔ catégorie, car un fabricant peut couvrir plusieurs familles.
- 35 familles d'appareils avec 540 types de pièces et sous-ensembles.
- Informations de marque disponibles selon les données connues : pays d'origine de la marque, familles d'appareils associées, repère sur la marque et conseil d'identification du modèle.
- Le formulaire de devis présente les repères de marque et les familles de pièces possibles après le choix de l'appareil.
- Références documentaires de réparation et d'écosystèmes de fabricants ajoutées au référentiel.

## Sources de recherche consultées

- iFixit — guides de réparation par appareil : https://www.ifixit.com/Guide/
- iFixit — familles de pièces et composants : https://www.ifixit.com/Parts
- Thirdparty Repair Wiki — base d'appareils, fabricants et guides : https://wiki.thirdparty.repair/
- Fixability Index — modèles, composants et documentation de réparabilité : https://fixabilityindex.com/devices/
- Micromobility Industries — entreprises et composants de micromobilité : https://micromobility.io/landscape
- MOTORWATT — fabricants de mobilité électrique : https://ev.motorwatt.com/ev-manufacturers
- VSPik — exemples de références OEM et liens de compatibilité : https://vspik.com/fr/

## Limites importantes

Il n'existe pas de liste statique fiable de « toutes les marques du monde » ni de nomenclature universelle de « toutes les pièces de chaque produit ». Les fabricants, marques locales, gammes et références changent continuellement. Ce référentiel est donc une base étendue et maintenable, pas une exhaustivité mondiale certifiée.

Les listes de pièces sont des familles possibles, pas des pièces déclarées présentes sur chaque modèle. Une même marque peut commercialiser des appareils conçus par des OEM différents. Aucune compatibilité n'est déduite de la marque seule.

Pour enregistrer une pièce réellement compatible, conserver au minimum : marque, désignation commerciale, code modèle complet, variante/région, révision si connue, type de pièce, référence fabricant/OEM, fournisseur, URL de la preuve et niveau de preuve. Une référence seulement similaire ou une compatibilité au nom commercial reste non vérifiée. Le flux de compatibilité existant conserve ses états de vérification.

Le pays indiqué est celui associé à l'origine de la marque, pas nécessairement celui du groupe propriétaire actuel, du siège de la filiale, de la conception ou de la fabrication de l'appareil. Les profils sans pays documenté le signalent comme inconnu plutôt que d'inventer une origine.

## Sécurité

Les familles haute tension des véhicules électriques sont signalées comme réservées aux professionnels formés et habilités. Les batteries, condensateurs, éléments thermiques, lames et mécanismes présentent des risques spécifiques. Les catégories de pièces ne constituent pas des instructions d'intervention.

## Fichiers

- `src/lib/brand-parts-catalog.ts` : marques, pays connus, pièces par famille, sources et fonctions de recherche.
- `src/lib/catalog.ts` : fusion des marques dans les catégories utilisées par le formulaire et la validation serveur.
- `src/routes/devis.tsx` : affichage des repères marque et des familles de pièces possibles.
- `src/test/catalog.test.ts` : contrôles de couverture, unicité et références documentaires.
