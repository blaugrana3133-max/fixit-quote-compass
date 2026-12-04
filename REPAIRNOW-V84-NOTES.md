# RepairNow V84 — Fournisseurs et rentabilité des interventions

## Base
- Évolution de l'archive RepairNow V83 fournie dans la conversation.
- Conservation du CRM, du planning local, de la préparation de document non fiscal, du stock local et du suivi des interventions existants.

## Nouveautés

### Carnet fournisseurs
- Ajout, consultation et suppression de fiches fournisseurs.
- Champs : société, contact, e-mail, téléphone et notes.
- Validation minimale et limites de longueur sur les champs.
- Sauvegarde JSON exportable pour archivage manuel.

### Estimation de rentabilité par devis accepté
- Saisie des coûts directs de pièces, du temps passé et d'un taux horaire interne.
- Calcul indicatif de la marge directe : montant du devis accepté moins pièces et main-d'œuvre estimée.
- Export CSV des montants et coûts saisis, avec neutralisation des cellules susceptibles d'être interprétées comme formules.
- Les résultats ne sont pas présentés comme une marge comptable ou un résultat net : frais fixes, taxes, cotisations et autres charges ne sont pas inclus.

### Indicateur de stock
- Lecture du stock local existant pour afficher une valorisation indicative fondée sur les prix unitaires renseignés et les quantités disponibles.
- Aucun mouvement de stock automatique n'est réalisé lors de la saisie des coûts d'une réparation.

## Données et limites
- Les fournisseurs et les coûts sont conservés dans le localStorage du navigateur, sous une clé isolée par compte professionnel.
- Le stock existant reste local à l'appareil selon son fonctionnement antérieur.
- Le JSON exportable est une sauvegarde manuelle ; aucune sauvegarde cloud, synchronisation multi-appareils, commande fournisseur, paiement ou écriture comptable n'est activée.
- Le module ne génère pas de facture réglementaire et n'invente pas de taux de TVA.

## Vérifications effectuées
- Archive V83 extraite et contrôlée avant modification.
- Contrôle ZIP de l'archive source : réussi.
- Tests Node de préproduction existants : 6/6 réussis.
- Script de préproduction : 0 erreur bloquante, 7 points à vérifier (configuration du domaine public, mentions légales et contact).
- Installation npm tentée mais interrompue par expiration du délai ; build, TypeScript, lint et suite Vitest du projet n'ont donc pas pu être exécutés.
