# Changelog V89

- Contrôle qualité atelier renforcé : un résultat « non applicable » ne valide plus la restitution sans justification écrite (8 caractères minimum).
- Tout contrôle en échec bloque la restitution, qu'il soit critique ou non ; les échecs critiques restent signalés séparément.
- Ajout d'un export JSON local du contrôle qualité : statuts, notes de justification, horodatage et résumé. Aucun envoi réseau ni sauvegarde automatique.
- Réinitialisation du contrôle qualité efface désormais statuts et justifications.
- Aucun changement de schéma Supabase, aucune migration, aucun changement d'authentification ou de paiement.
- Tests unitaires et tests statiques V89 ajoutés.
