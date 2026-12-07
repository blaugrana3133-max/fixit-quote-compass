# RepairNow V157 — Espace partenaire de contrôle qualité

- Ajout d'un formulaire de dossier qualité dans chaque intervention active d'un partenaire vérifié.
- Reprise des 16 contrôles, des descriptions/références de preuves avant et après intervention et des observations/réponses aux demandes de correction.
- Transmission inter-comptes par la messagerie sécurisée existante `repairnow_send_message`, avec vérification serveur de l'identité du partenaire et de son affectation à l'intervention.
- Dossier transmis au format JSON directement importable dans le centre qualité administratif V156 (import manuel depuis le message reçu).
- Aucune nouvelle table, migration, fonction SQL, modification Stripe, modification du logo ou refonte du design.
- Pas de téléversement de fichiers : seules les descriptions et références de preuves sont transmises.
- La transmission est proposée pendant les statuts `accepted` et `in_progress`, car la fonction de messagerie existante ferme les conversations une fois l'intervention clôturée.
