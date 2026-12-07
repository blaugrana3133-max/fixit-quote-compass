# RepairNow V140 — Pilotage de rentabilité des interventions

## Ajouts
- Paramètres de frais fixes mensuels, volume prévisionnel d'interventions et marge cible.
- Répartition indicative des frais fixes mensuels par intervention selon le volume prévu.
- Calcul par devis accepté : coût de main-d'œuvre, coûts directs, frais fixes alloués, contribution estimée et taux de contribution.
- Calcul d'un prix plancher indicatif permettant d'atteindre la marge cible configurée.
- Alerte visuelle lorsqu'un devis est inférieur au prix plancher calculé.
- Export CSV enrichi avec frais fixes alloués, contribution, taux et prix plancher.
- Sauvegarde JSON version 2 incluant les paramètres de rentabilité ; les sauvegardes version 1 restent préservées à l'export suivant avec leurs données existantes chargées depuis le stockage local.

## Méthode et limites
- Les frais fixes sont répartis uniformément sur le nombre mensuel d'interventions prévu : c'est une estimation de pilotage, pas une comptabilité analytique.
- Le résultat ne constitue pas un bénéfice net comptable : TVA, impôts, cotisations, frais variables non saisis, retours, garanties et temps non facturable ne sont pas automatiquement intégrés.
- Les paramètres et coûts restent stockés localement dans le navigateur, sans synchronisation cloud. Exporter régulièrement les sauvegardes.
- Le prix plancher dépend des données saisies et ne remplace pas une validation commerciale ou comptable.

## Préservation
Aucune migration Supabase, aucun changement Stripe, aucun changement du logo ou du design global. Les fournisseurs, devis et coûts V139 sont conservés.
