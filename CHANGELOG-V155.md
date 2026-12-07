# RepairNow V155 — Garanties partenaires et retours après réparation

## Ajouts
- Centre administratif local de suivi des durées de garantie annoncées par les partenaires après une intervention terminée.
- Création d'une garantie uniquement à partir d'une intervention terminée dont la date de clôture est présente dans l'historique existant.
- Calcul de date de fin en mois calendaires, avec gestion des fins de mois et années bissextiles.
- Signalements après réparation : même panne récurrente, nouvelle panne, réparation incomplète ou autre.
- Cycle de suivi du signalement, compte rendu, notes administratives et historique horodaté.
- Indicateurs de période enregistrée, signalements ouverts et récurrences signalées.
- Export/import JSON validé pour sauvegarde et transfert manuel.

## Limites explicites
- Stockage local navigateur uniquement ; pas de synchronisation multi-appareils ou Supabase.
- La durée est saisie par l'administrateur et doit correspondre à l'engagement confirmé par le partenaire.
- Le calcul de période est indicatif et ne décide pas de l'éligibilité contractuelle ou légale.
- Aucun message n'est envoyé et aucune intervention corrective n'est automatiquement planifiée.
- Aucune migration, table, modification Stripe, logo ou refonte du design global.
