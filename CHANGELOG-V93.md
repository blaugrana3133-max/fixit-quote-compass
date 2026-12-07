# RepairNow V93 — suivi des délais et relances professionnelles

- Ajout d'un tableau de pilotage des interventions actives dans l'espace des réparateurs vérifiés.
- Calcul du temps passé dans le statut courant à partir du dernier événement d'historique correspondant, avec repli sur la date de création lorsque l'historique ne fournit pas ce statut.
- Ajout de seuils internes d'attention configurés à 24 h après attribution, 48 h après acceptation et 72 h après démarrage. Ces seuils sont des repères de suivi et ne constituent pas des engagements contractuels.
- Mise en évidence des dossiers dépassant leur seuil et possibilité de préparer une relance par e-mail via un brouillon `mailto:`. Aucun message n'est envoyé automatiquement.
- Ajout d'une durée moyenne entre création et clôture, calculée uniquement sur les dossiers disposant d'événements de clôture cohérents, avec affichage du nombre de dossiers mesurés.
- Les dates absentes, invalides ou futures sont écartées du calcul et signalées.
- Le tableau utilise les interventions et historiques déjà chargés dans l'espace professionnel. Aucun stockage local supplémentaire, aucune nouvelle requête, aucun changement de schéma Supabase, aucune migration, aucune modification d'authentification ou de paiement.
