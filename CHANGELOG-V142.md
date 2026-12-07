# RepairNow V142 — Pilotage opérationnel de la marketplace

## Objectif métier
RepairNow est une plateforme à distance qui coordonne les demandes entre clients et réparateurs partenaires. Les réparations sont effectuées par les partenaires, pas par l'exploitant de la plateforme.

## Ajouts
- Tableau de bord opérationnel réservé à l'administration protégée.
- Indicateurs des interventions suivies, dossiers actifs, clôturés et dossiers dépassant des seuils internes de surveillance.
- Performance par partenaire : volume de dossiers, dossiers actifs, clôturés, refusés, taux de clôture et durée moyenne attribution → clôture lorsque l'historique est complet.
- Rapprochement des paiements confirmés avec les devis, interventions et réparateurs pour mesurer le volume payé associé à chaque partenaire.
- Estimation d'une commission par partenaire à partir d'un taux indicatif modifiable dans le tableau ; aucun prélèvement ni reversement n'est exécuté.
- Activité mensuelle sur six mois et filtre par partenaire.
- Ajout de l'historique d'intervention aux données d'administration existantes.

## Limites et exactitude
- Les commissions par partenaire sont des estimations fondées sur les paiements `paid` et le taux saisi dans le tableau. Elles ne représentent pas des fonds réellement retenus par RepairNow.
- Les délais de 24 h après attribution, 48 h après acceptation et 72 h après démarrage sont des repères internes, pas des engagements contractuels.
- Les durées de clôture ne sont calculées que si l'historique contient les événements d'attribution et de clôture valides.
- Les avis clients existants sont stockés localement dans le navigateur du client ; ils ne sont pas centralisés et ne permettent pas de calculer une note fiable par partenaire. Le tableau le signale explicitement.
- Les requêtes d'administration sont limitées aux 5 000 interventions, 20 000 événements d'historique, 2 000 devis et 5 000 paiements les plus récents selon les limites configurées.

## Préservation
Aucune migration Supabase, aucun changement de schéma, aucun changement Stripe, aucun transfert financier, aucun changement du logo ou du design global. Les workflows d'affectation et de paiement existants sont conservés.

## Vérifications
- 279 tests de régression Node exécutés : 279 réussis, 0 échec.
- 6 tests ciblés V142 réussis.
- Scénario métier calculé : 3 interventions, 2 actives, 1 terminée, 2 au-delà du seuil de suivi, 100 € de paiements associés, 20 € de commission théorique à 20 %, durée de clôture mesurée de 24 h.
- Module de calcul V142 vérifié avec TypeScript strict.
- Syntaxe des quatre fichiers TypeScript/TSX modifiés vérifiée.
- Préflight : 0 erreur bloquante et 7 points de préparation à la production.
- Build complet non exécuté : les dépendances du projet ne sont pas installées dans l'environnement de travail.
