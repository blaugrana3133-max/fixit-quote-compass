# Catalogue des appareils RepairNow — V62

## Audit de départ

La V61 ne possédait pas un inventaire exhaustif des appareils demandés. Le catalogue partagé `src/lib/catalog.ts` contenait 12 catégories générales : smartphones, iPhone, Samsung, tablettes, ordinateurs portables, ordinateurs fixes, consoles, télévisions, électroménager, trottinettes, vélos électriques et autres appareils. La page `/reparations` présentait elle aussi 12 cartes, avec plusieurs types d'appareils uniquement regroupés dans « autres » ou dans une famille générique.

## Extension livrée

Le catalogue partagé compte maintenant 36 catégories à slugs uniques. Elles alimentent le formulaire de devis, la validation serveur des demandes et la page de découverte des réparations. Les familles couvrent :

- Téléphones, tablettes, montres/bracelets connectés, liseuses et audio Bluetooth.
- Téléviseurs, vidéoprojecteurs, audio/Hi-Fi, platines vinyle, lecteurs Blu-ray/DVD, photo/vidéo et drones.
- Ordinateurs portables/fixes, moniteurs, NAS/serveurs, imprimantes/scanners, stockage externe, routeurs/box, consoles et VR/AR.
- Robots cuiseurs, Air Fryer, machines à café, blenders, micro-ondes, fours, aspirateurs, appareils de confort et domotique.
- Soin personnel et appareils électroniques de santé.
- Jardin électrique, robots tondeuses, outillage sans fil, nettoyeurs haute pression et instruments électroniques.
- Trottinettes, VAE, gyropodes, hoverboards, monoroues, skateboards/longboards, voitures électriques/hybrides, motos, quads et karts.

Les termes détaillés sont également indexés comme mots-clés afin qu'une recherche comme « Thermomix », « GoPro », « NAS », « hoverboard » ou « tensiomètre » retrouve la bonne famille sans créer une catégorie distincte pour chaque modèle.

## Compatibilité et limites

- Les slugs existants ont été conservés pour ne pas invalider les brouillons de devis déjà enregistrés ni les demandes en cours.
- Chaque nouvelle catégorie a un slug stable et une liste de marques adaptée ; les marques restent indicatives et le champ modèle conserve la saisie libre.
- La page `/reparations` conserve sa présentation existante et affiche les nouvelles familles avec leurs détails, symptômes et termes de recherche.
- Le formulaire et la validation serveur partagent la même source de catégories.
- Le catalogue signifie que RepairNow sait classer et recevoir une demande pour ces appareils ; il ne garantit pas qu'un réparateur, une pièce ou une procédure de réparation soit disponible pour chaque modèle.
- Les véhicules électriques/hybrides, batteries et appareils de santé peuvent relever de réglementations, habilitations ou procédures fabricant spécifiques. Le catalogue n'autorise pas une intervention technique non qualifiée.

## Fichiers modifiés

- `src/lib/catalog.ts`
- `src/routes/reparations.tsx`
- `src/test/catalog.test.ts`
- `REPAIRNOW-CHANGES.md`

Aucun changement de CSS, logo, Stripe ou Supabase.
