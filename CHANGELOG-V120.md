# RepairNow V120 — pilotage financier renforcé

## Tableau de bord professionnel
- Ajout du montant total des devis proposés, du montant des devis acceptés et de la valeur moyenne d'un devis.
- Les indicateurs utilisent les devis déjà filtrés sur les interventions de l'espace professionnel.
- Les calculs financiers restent en centimes entiers et écartent les montants invalides ou négatifs.
- Les paiements confirmés et leur décompte sont désormais strictement limités aux identifiants de devis du périmètre calculé ; un paiement lié à un autre devis ne peut pas gonfler les indicateurs.
- Le tableau de bord précise la portée des chiffres et la règle de confirmation des paiements.

## Compatibilité et périmètre
- Aucun changement de logo, de design global, de feuilles de style, de schéma Supabase, de politique RLS, d'authentification ou de configuration Stripe.
- Aucun paiement, devis ou statut n'est modifié automatiquement.
- Les protections V118, l'accessibilité V119 et le chargement différé sont conservés.

## Validation
- Tests statiques V120 dédiés ajoutés.
- Tests de régression Node exécutés avant livraison.
- Le build Vite et les tests Vitest nécessitent l'installation des dépendances ; ils ne sont pas déclarés réussis si elles ne sont pas disponibles.
