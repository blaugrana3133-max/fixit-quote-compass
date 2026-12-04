# RepairNow V67 — troisième vague de sources constructeur et nomenclatures

## Périmètre

V67 poursuit l'alimentation du registre local de compatibilité modèle ↔ pièce depuis V66. Les données ajoutées sont issues de pages publiques consultées le 3 décembre 2026. Aucune base externe, API, licence ou connexion n'est activée ; aucune donnée Supabase n'est modifiée.

## Nouvelles couvertures de sources officielles

### Samsung — catalogue de familles de pièces multi-appareils

Source : https://www.samsung.com/fr/support/spare-parts-list/

La page Samsung France décrit les familles de pièces accessibles selon le type d'appareil et le profil (particulier ou réparateur professionnel) :
- TV et moniteurs : carte principale, dalle, alimentation externe, télécommande, modules sans fil, haut-parleurs et connecteurs.
- Lave-vaisselle : joints, filtres, bras d'aspersion, paniers, pompes, électrovannes, chauffage, capteurs et cartes électroniques.
- Lave-linge / lavante-séchante : moteurs, courroies, pompes, amortisseurs, ressorts, tambours, roulements, manchettes, verrous, chauffage et cartes.
- Réfrigérateurs : thermostats, capteurs, circuits imprimés, éclairage, loquets, charnières, bacs et étagères.
- Smartphones / tablettes : batteries, écrans, coques, caméras, connecteurs, boutons, microphones, haut-parleurs et charnières/mécanismes pliants.
- Galaxy Book : stockage, écran, batterie, chargeur, ventilateur, clavier, carte mère, pavé tactile et lecteur d'empreinte.
- Aspirateurs : batterie, moteur, rouleau-brosse, chargeur, tube, flexible, filtres, carte de commande, afficheur, poignée et roues.

Limite : ce sont des familles publiées, pas des références OEM associées à toutes les variantes. Le code produit complet, le pays et le manuel propre au modèle restent obligatoires.

### Bosch — pièces détachées électroménager

Sources :
- https://www.bosch-home.fr/nos-produits/pieces-detachees
- https://www.bosch-home.fr/nos-services/spare_parts_top_200

Le catalogue officiel propose une recherche par E-Nr et publie des désignations de pièces couvrant notamment lave-linge, lave-vaisselle, sèche-linge, réfrigérateurs/congélateurs, fours/cuisson, hottes et machines à café. Exemples de familles visibles : manchettes, tambours, pompes, résistances, amortisseurs, verrous, modules, bras d'aspersion, filtres, paniers, AquaStop, joints, charnières, balconnets, bacs, vitres, ventilateurs, moulins et réservoirs.

Limite : une désignation dans le catalogue multi-modèles ne prouve pas sa compatibilité avec un appareil donné. Le E-Nr complet (suffixe inclus) doit être utilisé pour résoudre la pièce exacte.

### DJI — manuels de réparation et listes de pièces d'origine

Source : https://support.dji.com/help/content?customId=en-us03400008037&documentType=artical&lang=en&paperDocType=paper&re=US&spaceId=34

DJI indique publier des listes de pièces et des manuels d'inspection/réparation pour plusieurs séries : Mavic, Avata/Neo, Inspire, Osmo Action/Nano/360, Osmo Pocket, Osmo Mobile, DJI Mic, Ronin, DJI Power et RoboMaster S1.

Limite : le registre référence les familles de manuels disponibles, pas un inventaire de pièces de chaque variante. Le manuel de la génération exacte doit être ouvert pour relever la référence individuelle.

### Nintendo — réparation officielle

Source : https://www.nintendo.com/fr-fr/Assistance/Reparations/Reparations-1106617.html

Le portail français permet d'initier une réparation pour Nintendo Switch 2, Switch/OLED, Switch Lite et Joy-Con. Nintendo indique utiliser des pièces d'origine dans ses réparations certifiées.

Limite : le portail SAV n'est pas un catalogue public de références OEM ; aucune référence ou compatibilité de pièce n'est déduite.

### Automobile — TecAlliance TecDoc

Source : https://www.tecalliance.net/fr/produits/cartes/tecdoc-catalogue

La page officielle annonce plus de 1 200 marques, 260 000 types de véhicules, 12,8 millions de données articles et des liaisons véhicule/pièce. Les recherches peuvent s'appuyer sur VIN, numéro de pièce ou numéro OE.

Limite : il s'agit d'une base professionnelle sous licence. V67 ajoute un accès documentaire uniquement et ne copie ni ne contourne ses données. Une intégration future nécessiterait un contrat et une autorisation explicite.

### Electrolux et Miele — identification de la plaque

- Electrolux : https://shop.electrolux.fr/faq — recherche par PNC, numéro produit de 9 à 11 chiffres selon les indications du constructeur.
- Miele : https://www.miele.fr/c/plate-finder.htm — repérage de la plaque et des références modèle/matériel/fabrication.

Ces pages améliorent la méthode d'identification mais ne constituent pas une nomenclature universelle de pièces.

## Règles de preuve

1. Une famille de pièces n'est jamais présentée comme une référence OEM.
2. Les données catalogue génériques doivent être résolues par E-Nr, PNC, code produit ou modèle exact.
3. Les manuels DJI sont spécifiques à une série/variante ; ne pas extrapoler entre générations.
4. Le portail Nintendo confirme un canal SAV et des pièces d'origine dans les réparations certifiées, pas l'identité d'une pièce détachée.
5. TecDoc reste sous licence ; aucune donnée n'est copiée dans RepairNow.
6. Les compatibilités non documentées restent à confirmer et ne doivent pas être transformées en suggestion certaine.

## Modifications et limites

- Extension des listes de catalogues et sources de recherche visibles dans la base de connaissances.
- Ajout de fiches de couverture sourcées pour Samsung, Bosch et les séries DJI.
- Ajout de liens de service/identification pour Nintendo, TecDoc, Electrolux et Miele.
- Aucun changement CSS, logo, Stripe, Supabase, migrations, schéma ou intégration réseau.
- Pas de synchronisation automatique, d'API connectée ni de disponibilité de stock affirmée.
