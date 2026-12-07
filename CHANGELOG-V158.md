# RepairNow V158 — Synchronisation qualité automatique

- Le centre qualité administratif lit automatiquement les conversations existantes et détecte les soumissions `REPAIRNOW_QC_V157`.
- Les dossiers reçus sont fusionnés automatiquement dans le stockage local du centre V156, sans copier/coller manuel.
- Actualisation automatique toutes les 20 secondes lorsque l'onglet d'administration est visible, avec bouton d'actualisation immédiate.
- L'administration peut confirmer la réception, demander une correction ou valider administrativement le contrôle ; chaque décision est publiée dans la conversation existante.
- L'espace partenaire relit automatiquement les messages et affiche le dernier retour administratif, avec actualisation toutes les 20 secondes.
- Aucun nouveau schéma, table, migration, fonction SQL, stockage serveur ou changement Stripe n'est ajouté. Les messages continuent d'utiliser les RPC et tables existants.
- Les décisions qualité n'altèrent jamais le statut de l'intervention. Une validation est une revue administrative des éléments transmis, pas une expertise technique indépendante.
- Les échanges qualité sont possibles tant que la conversation d'intervention existante accepte les messages (`assigned`, `accepted`, `in_progress`). Une intervention clôturée reste consultable mais ne permet pas de nouvel échange par ce canal.
