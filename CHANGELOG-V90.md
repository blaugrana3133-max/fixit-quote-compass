# Changelog V90

- Ajout d'un audit de fiabilité des preuves de compatibilité modèle ↔ pièce.
- Hiérarchisation explicite des sources : constructeur, documentation constructeur, distributeur agréé / base sous licence, catalogue indépendant, fiche fournisseur.
- Contrôle strict des dates de consultation (date réelle ISO, date future bloquée, preuve de plus de 12 mois signalée).
- Contrôle renforcé des URL HTTPS : refus des identifiants intégrés et des hôtes locaux.
- Signalement des données techniques manquantes et de chaque recoupement non effectué.
- Les incompatibilités, modèles absents et correspondances au seul nom commercial restent des blocages explicites.
- Export JSON mis à jour en schéma v2 avec niveau de source et rapport d'audit.
- Aucun changement de schéma Supabase, migration, authentification ou paiement.
- Tests unitaires ciblés et tests statiques V90 ajoutés.
