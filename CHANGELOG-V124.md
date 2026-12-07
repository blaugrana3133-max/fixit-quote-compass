# RepairNow V124 — Centre de pilotage opérationnel

## Nouveautés
- Ajout d'indicateurs opérationnels calculés localement à partir des interventions déjà présentes dans l'espace professionnel.
- Répartition des demandes par catégorie et des appareils (marque/modèle) les plus fréquents.
- Tendance mensuelle des nouvelles interventions sur les six derniers mois.
- Indicateurs des interventions actives et terminées.
- Aucun nouvel appel réseau, aucune migration, aucune modification Supabase ou Stripe.
- Aucun nom, e-mail, téléphone ou texte libre client n'est inclus dans les agrégations affichées.

## Portée et limites
Les résultats sont descriptifs, limités aux interventions et demandes déjà chargées pour le professionnel connecté. Ils ne constituent ni une prédiction ni une preuve de récurrence technique. Les catégories manquantes ne sont pas inventées.

## Vérification
Voir `scripts/v124.test.mjs`. Le build complet nécessite l'installation des dépendances du projet.
