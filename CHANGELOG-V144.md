# RepairNow V144 — Pré-sélection intelligente des partenaires

## Objectif métier
RepairNow reste une plateforme à distance : les interventions sont effectuées par les réparateurs partenaires. L'administration conserve la décision finale d'attribution.

## Changements
- La pré-sélection existante dans l'administration des demandes combine les spécialités déclarées, la proximité par ville/secteur/département postal et la charge d'interventions actives.
- Ajout d'indicateurs d'historique opérationnel par partenaire : nombre de dossiers, interventions terminées et refusées.
- L'historique ne modifie le score qu'à partir de trois dossiers, afin de limiter les conclusions sur un échantillon trop faible.
- Les avis importés manuellement dans le navigateur administrateur (V143) sont rapprochés avec les interventions terminées et le partenaire concerné.
- À partir de trois avis rapprochés, la note apporte un ajustement limité au score indicatif ; en dessous, elle est affichée comme échantillon insuffisant et ne modifie pas le classement.
- Les raisons du classement sont affichées pour chaque suggestion.

## Limites et garanties
- Il s'agit d'une pré-sélection et non d'une affectation automatique.
- La charge active est un indicateur approximatif, pas une disponibilité en temps réel.
- La proximité utilise la ville et les préfixes de code postal ; aucune distance routière ou géographique précise n'est calculée.
- Les avis restent importés manuellement et stockés localement sur le navigateur de l'administrateur. Ils ne sont pas synchronisés entre appareils et ne sont pas authentifiés cryptographiquement.
- Les suggestions ne garantissent ni l'accord du réparateur, ni son délai, ni la compatibilité effective d'une prestation.

## Préservation
Aucune modification de Supabase, des migrations, de Stripe, du logo ou du design global. Aucun paiement, reversement ou transfert automatique ajouté.

## Vérifications
À compléter après exécution des scripts de tests V144 et de la suite de régression. Le build complet nécessite l'installation des dépendances du projet.
