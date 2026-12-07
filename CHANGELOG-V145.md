# RepairNow V145 — Suivi opérationnel et relances assistées

## Objectif métier
RepairNow reste une plateforme à distance : les interventions sont effectuées par les réparateurs partenaires. V145 aide l'administration à repérer les dossiers nécessitant une action, sans envoyer automatiquement de messages ni attribuer automatiquement les demandes.

## Changements
- La file de suivi s'appuie sur les statuts actuels des interventions et les événements existants de `repair_intervention_history`.
- Seuils indicatifs : demande non attribuée 24 h, attribution en attente de confirmation 24 h, intervention acceptée sans progression 48 h, intervention en cours sans progression 72 h. Un refus de partenaire déclenche immédiatement une action de remplacement.
- Les dossiers terminés sont exclus de la file.
- Les actions sont classées par priorité et affichent leur motif ainsi que l'ancienneté de l'étape.
- Des modèles de messages peuvent être copiés pour transmission manuelle au partenaire ou pour organiser une réattribution.
- L'administrateur peut marquer une relance effectuée. L'historique de ces relances est stocké uniquement dans le `localStorage` de son navigateur, avec possibilité d'effacement.
- Les données d'intervention et leur historique sont lus via les tables existantes. Aucune nouvelle table ou migration n'est ajoutée.

## Limites et garanties
- Les seuils sont des repères opérationnels configurés dans le code, pas des engagements contractuels.
- La copie d'un message ne l'envoie pas. Aucun e-mail, SMS, notification push ou message partenaire/client n'est envoyé automatiquement.
- Les traces locales ne sont ni partagées entre administrateurs ni synchronisées entre appareils ; elles peuvent disparaître si le navigateur est réinitialisé.
- La file est recalculée à partir des données disponibles au chargement ; elle ne constitue pas un système de surveillance en arrière-plan.

## Préservation
Aucune modification de Supabase, des migrations, de Stripe, du logo ou du design global. Aucun transfert financier ni attribution automatique ajouté.

## Vérifications
Voir les tests V145 et la suite de régression. Le build complet nécessite les dépendances du projet.
