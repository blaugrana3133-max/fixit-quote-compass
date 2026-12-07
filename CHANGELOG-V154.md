# RepairNow V154 — Gestion des réclamations et litiges

- Ajout d'un centre d'administration pour ouvrir et suivre les réclamations liées à une demande existante.
- Catégories : qualité, retard, dommage signalé, facturation/paiement, communication et autre.
- Niveaux de gravité et statuts de traitement, dont attente client ou partenaire.
- Conservation d'une description factuelle, de références de preuves, de la réponse du partenaire consignée par l'administrateur, des notes internes et de la solution retenue.
- Historique horodaté des changements de statut et des mises à jour importantes.
- Indicateurs de dossiers actifs, critiques, en attente partenaire et résolus.
- Export/import JSON avec fusion sans écraser les dossiers existants, pour sauvegarde et transfert manuel entre appareils.
- Stockage local navigateur uniquement : aucune nouvelle table, migration ou requête Supabase ; aucune notification ou réponse n'est envoyée automatiquement.
- Rappel de ne pas stocker de données bancaires, mots de passe ou pièces sensibles dans les champs libres ; aucune pièce jointe n'est téléversée.
- Intégration dans l'administration des demandes ; aucune modification de Stripe, du logo ou de l'identité visuelle.
