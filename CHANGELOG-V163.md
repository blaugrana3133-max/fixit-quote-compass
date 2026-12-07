# RepairNow V163 — tableau de bord client synthétique

## Objectif
Réunir dans une vue d'ensemble les informations déjà disponibles dans l'espace client, sans changer le schéma de données ni les intégrations.

## Changements
- Ajout d'un tableau de bord client avec compteurs de demandes, interventions actives, devis à examiner et paiements confirmés.
- Ajout d'une action prioritaire contextuelle : paiement à finaliser, devis à examiner, intervention active ou consultation du suivi.
- Ajout de raccourcis vers les demandes, les échanges avec les réparateurs et les devis/paiements.
- Réutilisation exclusive des données déjà chargées par l'espace client et des états de paiement existants.

## Compatibilité et limites
- Aucun changement de logo ni de design global ; composants et classes visuelles existants réutilisés.
- Aucun changement Supabase, Stripe, table, migration, RPC ou règle d'accès.
- Les compteurs décrivent les états effectivement enregistrés ; aucun délai ou paiement n'est supposé.
