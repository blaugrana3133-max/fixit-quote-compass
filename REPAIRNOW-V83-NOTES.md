# RepairNow V83 — CRM, préparation documentaire et planning d'atelier

## Nouveautés

### CRM client à partir des données autorisées
- Regroupement des demandes accessibles par adresse e-mail, avec repli sur l'identifiant de demande lorsque l'adresse est absente.
- Recherche des fiches par nom, e-mail, téléphone, ville, marque, modèle et motif de réparation.
- Vue synthétique du nombre de demandes et d'interventions liées.
- Export CSV des contacts avec échappement des champs et neutralisation des caractères de formule.
- Avertissement explicite sur la présence de données personnelles dans l'export.

### Préparation de document à partir d'un devis accepté
- Génération d'un document HTML préparatoire depuis les devis acceptés et les informations client déjà accessibles.
- Échappement HTML des données injectées dans le document.
- Mention visible « document non fiscal » et liste des éléments légaux/comptables à compléter.
- Aucun numéro de facture, taux de TVA ou statut comptable n'est inventé ; ce module ne prétend pas produire une facture réglementaire.

### Planning d'atelier
- Affectation d'une date, heure et note à une intervention active.
- Liste triée chronologiquement et possibilité de retirer un créneau.
- Stockage local séparé par compte professionnel, avec validation des données relues.
- Limite indiquée dans l'interface : planning non synchronisé, sans écriture serveur et sans modification des statuts d'intervention.

## Sécurité et limites
- Le CRM ne lit que les demandes déjà retournées par l'espace professionnel vérifié ; aucune nouvelle requête élargissant les permissions n'a été ajoutée.
- Les exports sont déclenchés explicitement par l'utilisateur.
- Le planning local n'est pas une sauvegarde et peut disparaître avec les données du navigateur.
- Le document préparatoire n'est pas une facture conforme. Une vraie facturation exige notamment les informations légales du vendeur, la numérotation réglementaire, les règles de TVA et une intégration serveur/comptable validée.
- Aucun changement de schéma Supabase, de RLS, de secrets, de paiement ou de rôles.

## Vérifications
- Contrôle statique du diff et des fichiers ajouté/modifié effectué.
- Build, TypeScript, lint et tests automatisés restent à exécuter dans l'environnement du projet avec les dépendances installées.
