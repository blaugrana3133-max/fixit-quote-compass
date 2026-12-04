# RepairNow V64 — Registre de compatibilité modèle ↔ pièce OEM

## Ce que V64 apporte

Le référentiel V63 donne des familles d'appareils, des marques et des familles de composants. V64 ajoute une fiche structurée pour documenter une correspondance exacte entre un appareil précis et une pièce précise.

Une fiche peut contenir :
- famille d'appareil, marque, modèle commercial et code modèle/type complet ;
- année ou plage de production, région/marché et révision matérielle ;
- sous-ensemble, référence OEM, référence de remplacement, supersession et SKU fournisseur ;
- connecteur, brochage/détrompage, dimensions et contraintes mécaniques ;
- type de source, titre exact, URL HTTPS et date de consultation ;
- constat observé et six recoupements : modèle, région, révision, connecteur, dimensions et supersession.

Les fiches sont locales à la page. L'utilisateur peut exporter chaque dossier en JSON pour l'archiver ou le transmettre. Il n'y a pas de stockage serveur, de connecteur fournisseur ni de synchronisation automatique.

## Niveaux de preuve

- **Nom commercial uniquement** : non vérifié ; ne permet pas de commander ou monter.
- **Modèle non listé / incompatibilité** : résultat négatif conservé explicitement.
- **Confirmation fournisseur** : à recouper avec le catalogue ou la documentation constructeur.
- **Référence listée** : recoupements techniques encore requis.
- **Catalogue constructeur + six recoupements cochés** : entrée documentée dans une source constructeur ; une validation finale selon la documentation de service et par un technicien reste requise.

Le registre n'émet volontairement jamais un statut « montage garanti ». Un statut élevé décrit les preuves saisies par l'utilisateur, pas une expertise automatique indépendante.

## Sources de recherche et limites d'accès

- iFixit — pièces et compatibilité : https://www.ifixit.com/Parts
- Agoraplus — API petit électroménager, produits, pièces et nomenclatures : https://support.agoraplus.com/en/support/solutions/articles/43000714911-api-process-sda-small-domestic-appliances-
- TecAlliance OneDB — données véhicule, VIN, numéros OE et pièces : https://developer.tecalliance.cn/en/introduction/index.html
- Common Parts — registre ouvert de pièces numériques : https://commonparts.org/
- VSPik — exemples de correspondances OEM : https://vspik.com/en/

Agoraplus documente des services permettant de récupérer produits, pièces, taux de main-d'œuvre, codes erreur et nomenclatures, selon les fabricants et l'accès accordé. TecAlliance précise que l'API OneDB est destinée aux clients autorisés. Les données de ces catalogues ne sont donc pas copiées dans RepairNow et ne peuvent pas être considérées comme disponibles sans contrat ou identifiants.

## Méthode d'identification recommandée

1. Relever le code modèle/type complet dans les paramètres ou sur la plaque signalétique. Ne pas publier IMEI, numéro de série complet, VIN complet ni données personnelles.
2. Relever la région, la capacité/variante et l'indice de révision lorsque ces informations existent.
3. Rechercher la pièce dans un catalogue constructeur ou distributeur agréé.
4. Copier séparément la référence OEM, la référence de remplacement et le SKU fournisseur. Une référence similaire n'est pas une équivalence.
5. Vérifier explicitement les éventuelles références remplacées/supersédées et la date d'effet.
6. Recouper connecteur, brochage, dimensions, fixations, caractéristiques électriques et fonctions conservées selon la documentation du modèle.
7. Conserver le titre, l'URL HTTPS et la date de la preuve. Exporter le dossier JSON.
8. En cas d'incertitude, demander une confirmation écrite au constructeur ou au fournisseur et ne pas monter la pièce.

## Limites assumées

Il n'existe pas de base publique universelle et libre couvrant tous les modèles et toutes les pièces de toutes les marques. Les bases industrielles sont fragmentées, évolutives et parfois sous licence. V64 fournit un outil de collecte et de contrôle des preuves, pas un dump de catalogues propriétaires ni une promesse d'exhaustivité. Aucun identifiant de pièce n'a été inventé pour remplir artificiellement des compatibilités.

## Sécurité

Les pièces de batteries, chargeurs, alimentation secteur, condensateurs, dispositifs de sécurité, véhicules électriques et systèmes haute tension nécessitent les procédures constructeur et les compétences/habilitations applicables. Le registre de compatibilité ne constitue pas une instruction d'intervention.
