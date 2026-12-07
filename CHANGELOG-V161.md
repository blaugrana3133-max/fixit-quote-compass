# RepairNow V161 — Rapport opérationnel partageable

## Améliorations
- Ajout d'une action explicite « Copier le rapport » dans le centre d'alertes opérationnelles.
- Génération d'un compte rendu texte des alertes actuellement visibles, en respectant le filtre de priorité sélectionné.
- Inclusion de la date de génération, des compteurs, du partenaire, de l'identifiant d'intervention, du détail et de la prochaine étape recommandée.
- Ajout d'un retour visuel accessible confirmant la copie ou signalant son échec, avec une solution de repli lorsque l'API Clipboard n'est pas disponible.

## Compatibilité et périmètre
- Basé sur la version V160.
- Aucun changement du logo ou du design global.
- Aucun changement de Supabase, Stripe, schéma, migration, RPC ou table.
- Aucun envoi automatique ni modification de dossier : le rapport est généré localement à la demande de l'administrateur.

## Vérifications
- Tests ciblés V159, V160 et V161 exécutés.
- Contrôles de préproduction exécutés.
- Intégrité de l'archive ZIP vérifiée après création.
- Build complet non exécuté si les dépendances ne sont pas présentes dans l'environnement.
