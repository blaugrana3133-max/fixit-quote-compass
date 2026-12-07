# RepairNow V101 — présélection plus fine des réparateurs

- Affinage du rapprochement géographique à partir des données existantes : même ville, même secteur postal (3 premiers chiffres), puis même département (2 premiers chiffres).
- La catégorie, la marque, le type de panne et le modèle contribuent au rapprochement avec les spécialités déclarées.
- Les interventions actives restent prises en compte comme indicateur de charge, avec une pénalité plafonnée.
- Les codes postaux incomplets ou invalides sont exclus du calcul de proximité.
- Les suggestions restent indicatives : aucune attribution automatique, aucune distance kilométrique ni disponibilité en temps réel n'est prétendue.
- Aucun changement de schéma Supabase, migration, RLS, authentification, stockage, paiement ou secret.

## Limites

Les créneaux réellement libres dépendent de la migration V98 (`0019_shared_appointments.sql`) et de sa mise en place sur le projet Supabase. Cette migration n'étant pas confirmée comme appliquée, V101 ne consulte pas les tables de rendez-vous pour éviter de casser le tableau de bord. Build complet et suite Vitest à exécuter avec les dépendances installées.
