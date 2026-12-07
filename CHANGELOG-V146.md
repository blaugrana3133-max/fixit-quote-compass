# RepairNow V146 — Messagerie centralisée de la marketplace

## Objectif métier
RepairNow est une plateforme à distance. V146 donne à l'administrateur une vue centralisée des conversations déjà ouvertes entre clients et réparateurs partenaires, afin de suivre les dossiers et d'intervenir dans les échanges sans effectuer les réparations.

## Changements
- Ajout d'une boîte de réception centralisée dans l'administration des demandes.
- Regroupement des messages existants par intervention, avec appareil, ville, partenaire, statut et date du dernier message.
- Recherche dans les conversations et leur dernier message.
- Lecture de l'historique et identification du rôle de l'expéditeur lorsque les identifiants client/partenaire sont disponibles.
- Envoi d'un message au nom de RepairNow dans la conversation existante, uniquement par un compte dont le rôle est strictement `admin`.
- Actualisation périodique toutes les 20 secondes lorsque l'onglet est visible.
- Consultation seule pour les interventions terminées ou refusées ; l'envoi est limité aux statuts `assigned`, `accepted` et `in_progress`.
- Les messages sont enregistrés dans la table existante `repair_messages` et restent visibles aux participants du dossier via leur messagerie actuelle.

## Sécurité et limites
- Les fonctions serveur appellent `authorize('remove')` et vérifient explicitement le rôle `admin` pour lire la boîte ou envoyer un message.
- Les requêtes d'administration utilisent les tables existantes `repair_interventions`, `repair_messages`, `repair_requests` et `repairer_profiles`.
- Limites de lecture : 2 000 interventions et 5 000 messages les plus récents.
- Aucun email, SMS, push ou canal externe n'est déclenché. Aucun message n'est envoyé automatiquement.
- Les messages administrateur sont envoyés dans la conversation du dossier ; ils sont donc visibles par les participants autorisés de cette intervention.

## Préservation
Aucune migration ni modification du schéma Supabase. Aucun changement de Stripe, de logo ou de design global. Aucun changement des fonctions de paiement.

## Vérifications
Les tests ciblés V146 et la suite de régression sont exécutés avant livraison. Le build complet nécessite les dépendances du projet.
