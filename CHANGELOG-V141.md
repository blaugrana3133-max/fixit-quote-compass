# RepairNow V141 — Pilotage économique de la plateforme à distance

## Changement de modèle métier
RepairNow agit comme plateforme de mise en relation entre clients et réparateurs partenaires. L'exploitant de la plateforme n'est pas présenté comme la personne qui réalise les réparations. Le calcul de rentabilité basé sur les heures de main-d'œuvre et les pièces utilisées par un réparateur a donc été retiré de l'espace professionnel.

## Ajouts
- Nouveau panneau économique réservé à l'administration protégée, alimenté par les paiements `repair_payments` dont le statut est `paid`.
- Indicateurs du mois courant et cumul historique : volume net encaissé, commissions estimées, reversements partenaires et contribution estimée de la plateforme.
- Paramètres modifiables : commission plateforme, frais de paiement estimés (pourcentage et fixe), coût opérationnel par dossier, frais fixes mensuels et volume mensuel attendu.
- Calcul du reversement partenaire estimé à partir du montant net encaissé et de la commission.
- Saisie locale du remboursement réel et, facultativement, du reversement partenaire réel par paiement.
- Export CSV des paiements confirmés et des estimations.
- Les devis acceptés mais non payés ne sont pas considérés comme de l'argent encaissé.

## Limites importantes
- Les taux par défaut (commission 20 %, frais de paiement 1,5 % + 0,25 €, coût opérationnel 1,50 €) sont des hypothèses modifiables, pas des conditions contractuelles ni les frais réels de Stripe.
- Les remboursements et reversements réels sont saisis manuellement : aucun transfert Stripe Connect, paiement à un réparateur ou remboursement n'est déclenché.
- Les paramètres et ajustements sont conservés dans le navigateur de l'administrateur, pas dans Supabase ; ils ne sont pas synchronisés entre appareils et ne constituent pas une comptabilité.
- Les données affichées sont limitées aux 5 000 derniers paiements confirmés et aux 2 000 derniers devis renvoyés par la requête d'administration.
- La contribution estimée répartit les frais fixes actuels selon le volume mensuel configuré ; elle ne constitue pas un résultat comptable ou fiscal.

## Préservation
Aucune migration Supabase, aucun changement du schéma de paiement, aucune modification Stripe, aucun transfert financier, aucun changement du logo ou du design global. Le tableau est ajouté à la page d'administration des professionnels et le panneau de rentabilité basé sur le travail manuel est retiré de l'espace partenaire.

## Vérifications réalisées
- 273 tests de régression historiques et V141 : réussis.
- 6 tests spécifiques V141 : réussis.
- Compilation TypeScript stricte du calculateur économique : réussie.
- Scénarios de calcul commission / remboursement / reversement : réussis.
- Préflight : 0 erreur bloquante et 7 points de préparation à la production à traiter.
- Build complet non exécuté dans cet environnement car `node_modules` n'est pas installé.
