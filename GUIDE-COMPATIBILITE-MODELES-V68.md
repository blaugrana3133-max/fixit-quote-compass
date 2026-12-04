# RepairNow V68 — résolution modèle exact et références de pièces

## Objectif

V68 renforce la recherche de compatibilité en privilégiant l'identification exacte de l'appareil avant toute sélection de pièce. Le registre ne transforme pas un nom commercial, une famille de composants ou une référence de remplacement en compatibilité OEM certaine.

## Nouvelle couverture documentée : Dell Latitude 5440

- Modèle : Dell Latitude 5440 (Latitude 14 5440).
- Source constructeur : https://www.dell.com/fr-fr/shop/dell-parts/partsforyourdell
- Page de support modèle : https://www.dell.com/support/product-details/fr-fr/product/latitude-14-5440-laptop/resources/articles
- Dell propose une recherche de pièces par modèle, Service Tag ou numéro de pièce ; les catégories du sélecteur comprennent notamment batteries/adaptateurs, réseau, claviers, écrans LCD, cartes mères, cartes d'extension et éléments de châssis.
- Limite : les catégories du sélecteur ne constituent pas une nomenclature spécifique à chaque configuration Latitude 5440. Aucun numéro OEM n'est ajouté dans cette fiche. La résolution par Service Tag ou numéro de pièce reste obligatoire et la disponibilité varie selon la région.

## Profils d'identification par constructeur

La base affiche maintenant une fiche de méthode pour Dell, Lenovo, Samsung, Bosch, Electrolux, Miele, Xiaomi, Apple et l'automobile multi-marques.

| Constructeur / famille | Identifiant prioritaire | Recoupements nécessaires |
|---|---|---|
| Dell | Service Tag ou modèle exact | Numéro de pièce et configuration régionale |
| Lenovo | Type machine / MTM ou numéro de série | FRU / part number et nom produit |
| Samsung | Code modèle / référence produit complète | Suffixe régional, révision et référence de pièce |
| Bosch électroménager | E-Nr complet avec suffixe | Données de fabrication si demandées et numéro d'article |
| Electrolux | PNC | Référence modèle et numéro d'article |
| Miele | Référence modèle | Numéros de matériel et de fabrication |
| Xiaomi / Redmi / POCO | Code modèle matériel | Région, SKU, révision et référence imprimée |
| Apple | Modèle exact et manuel associé | Numéro de pièce Apple et identifiant de pièce de commande |
| Automobile | VIN résolu dans un catalogue autorisé | Code moteur, type véhicule, période de production et numéro OE |

Ces profils sont des procédures d'identification et non des tables de compatibilité. Les numéros de série, IMEI, VIN complet et identifiants personnels ne doivent pas être conservés dans les exports non sécurisés.

## Renforcement de la preuve OEM

Le moteur de statut ne promeut plus un dossier en « catalogue constructeur — modèle listé » si le champ de référence OEM est vide, même si une référence de remplacement/SKU est renseignée. Une référence de remplacement seule reste au niveau « référence listée — validation technique nécessaire ».

Pour le statut supérieur, le dossier doit encore renseigner le code modèle, la région, la révision, le connecteur, les dimensions, le statut de supersession et une référence OEM issue du catalogue constructeur. Le statut reste une preuve documentaire, pas une garantie de montage : la validation finale par un technicien et la documentation de service demeurent nécessaires.

## Sources consultées

- Dell Parts, Batteries & Upgrades : https://www.dell.com/fr-fr/shop/dell-parts/partsforyourdell
- Dell Support Latitude 5440 : https://www.dell.com/support/product-details/fr-fr/product/latitude-14-5440-laptop/resources/articles
- Lenovo Parts Lookup : https://support.lenovo.com/fr/fr/parts-lookup
- Samsung France — liste des pièces détachées : https://www.samsung.com/fr/support/spare-parts-list/
- Bosch Home — pièces détachées : https://www.bosch-home.fr/nos-produits/pieces-detachees
- Electrolux — FAQ pièces et PNC : https://shop.electrolux.fr/faq
- Miele — repérage de plaque : https://www.miele.fr/c/plate-finder.htm
- Xiaomi / Spare-Parts MI : https://spare-parts.mi.com/fr/collections/all
- Apple Self Service Repair : https://support.apple.com/fr-fr/self-service-repair
- TecAlliance TecDoc : https://www.tecalliance.net/fr/produits/cartes/tecdoc-catalogue

## Limites

- Aucun catalogue payant/sous licence n'est aspiré ou recopié.
- Aucun numéro OEM non explicitement publié n'est inventé.
- Aucun service externe, API, connecteur ou stockage distant n'est ajouté.
- Les fiches de pièces restent locales et exportables ; elles ne sont pas synchronisées avec un compte ni un fournisseur.
- La suite de tests complète et le build de production doivent être exécutés dans l'environnement avec les dépendances du projet installées.
