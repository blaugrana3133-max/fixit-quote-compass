# RepairNow V91

## Parcours client et cycle de vie des devis

- Ajout d'un état métier déterministe pour les devis côté client : à examiner, expiré, refusé, accepté avec paiement à effectuer, payé ou état inconnu.
- Les dates de validité absentes, invalides ou échues ne permettent plus de présenter un devis comme encore actionnable.
- Ajout d'indicateurs de suivi des devis côté client.
- Association des paiements aux devis par identifiant stable, sans dépendre de l'ordre des tableaux.
- Affichage défensif des dates de validité invalides dans le portail.
- Aucun changement de schéma Supabase, d'authentification ou de configuration Stripe.

## Vérifications

- Tests statiques V91 et tests Node des versions précédentes exécutés séparément.
- Les tests Vitest complets et le build de production ne sont pas déclarés exécutés si les dépendances ne sont pas installées.
