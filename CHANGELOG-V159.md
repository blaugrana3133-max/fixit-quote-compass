# V159 — Centre d’alertes opérationnelles

- Ajout d’un centre de surveillance dans l’administration des professionnels.
- Détection déterministe des interventions sans évolution : affectation (24 h), acceptation (48 h), en cours (72 h).
- Signalement d’un portefeuille partenaire d’au moins trois interventions actives lorsque la plus ancienne dépasse sept jours.
- Détection d’un historique inhabituellement actif (au moins six changements de statut sur quatorze jours).
- Priorisation des alertes, filtre par gravité et explication des seuils.
- Calcul à partir des seules données déjà chargées par l’administration : interventions, historique et profils.
- Aucune nouvelle table, migration, RPC ou modification de Supabase/Stripe ; aucune action automatique sur les dossiers ou les partenaires.
