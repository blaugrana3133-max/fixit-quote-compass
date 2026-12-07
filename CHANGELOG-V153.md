# RepairNow V153 — Surveillance continue des partenaires

- Ajout d'un tableau de suivi des partenaires sur une fenêtre glissante de 90 jours.
- Indicateurs : interventions attribuées, terminées, refusées et en cours ; taux de clôture positive et taux de refus.
- Calcul des délais de clôture uniquement lorsqu'un événement `completed` correspondant existe dans l'historique.
- Signaux d'attention conditionnés à des échantillons minimaux : refus élevés, faible taux de clôture, délais documentés élevés et avis clients faibles.
- Utilisation des avis locaux déjà importés et attribués explicitement à un partenaire ; aucune note n'est inventée.
- Intégration dans l'administration des professionnels avec les données déjà chargées.
- Aucune nouvelle table, migration, requête Supabase, modification Stripe ou changement d'identité visuelle.
- Les indicateurs sont descriptifs et ne constituent ni une sanction automatique ni une garantie de qualité.
