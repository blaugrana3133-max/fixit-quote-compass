# RepairNow V121 — automatisations de suivi assistées

## Relances de devis
- Ajout d'une règle déterministe et en lecture seule qui repère les devis envoyés arrivant à expiration dans les 48 heures.
- Identification distincte des devis déjà expirés : ils sont signalés pour examen/renouvellement manuel, sans relance client automatique.
- Les dates d'expiration invalides sont comptabilisées et signalées plutôt que transformées en échéances arbitraires.
- Préparation d'un brouillon e-mail contextualisé (appareil, nom client et date d'expiration) pour les devis proches de l'échéance.

## Sécurité opérationnelle
- Aucun e-mail n'est envoyé automatiquement : l'utilisateur vérifie le destinataire et le contenu puis confirme l'envoi depuis son application e-mail.
- Aucun devis, statut d'intervention ou paiement n'est modifié par ce moteur.
- Le tableau de suivi utilise les devis déjà filtrés sur les interventions de l'espace professionnel.
- Le suivi SLA des interventions et ses relances manuelles restent disponibles.

## Périmètre préservé
- Aucun changement de logo, de feuille de style globale, de schéma Supabase, de politique RLS, d'authentification ou de configuration Stripe.
- Les évolutions V118, V119 et V120 sont conservées.

## Validation
- Tests statiques V121 dédiés ajoutés.
- Le build applicatif complet nécessite l'installation des dépendances ; il ne doit pas être considéré comme validé par les seuls tests statiques.
