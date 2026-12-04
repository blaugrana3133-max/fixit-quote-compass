# RepairNow V82 — pilotage opérationnel et export sécurisé

## Nouveautés apportées

### Export d'activité du réparateur
- Ajout d'une action « Exporter l’activité CSV » dans le tableau de bord de performance de l'espace réparateur vérifié.
- Export d'une ligne par intervention avec référence, date de création, statut, appareil, montant du devis, statut du devis et état du paiement.
- Rapprochement des devis et paiements en mémoire à partir des identifiants déjà fournis par l'espace professionnel.
- Le fichier n'exporte ni nom, ni adresse e-mail, ni téléphone, ni description de panne : minimisation des données personnelles.
- Format CSV UTF-8 avec BOM, séparateur point-virgule et guillemets échappés pour les tableurs courants.
- Neutralisation des valeurs non fiables commençant par des caractères d'exécution de formule (`=`, `+`, `-`, `@`) afin de réduire le risque d'injection CSV.

### Qualité et tests
- Tests unitaires dédiés au contenu CSV, à l'échappement des guillemets, à l'encodage, aux exports vides et à la neutralisation des formules.
- Aucune migration de base de données, règle RLS, secret, configuration de paiement ou rôle n'a été modifié.
- Les fonctionnalités V80/V81 existantes sont conservées.

## Limites explicites
- L'export est généré dans le navigateur à partir des données déjà accessibles au réparateur connecté ; ce n'est pas une sauvegarde serveur ni une archive comptable certifiée.
- Le système de facturation réglementaire, les écritures comptables, la synchronisation serveur des temps, les sauvegardes distantes/restauration et la surveillance externe nécessitent une configuration et/ou des évolutions backend via Lovable/Supabase.
- Les indicateurs restent calculés à partir des données effectivement retournées par l'espace professionnel ; ils ne constituent pas une comptabilité.

## Vérification
- Dépendances non installées dans cet environnement : `npm install --ignore-scripts --no-audit --no-fund` a dépassé le délai disponible.
- En conséquence, Vitest, ESLint et le build ne sont pas déclarés réussis.
- À lancer dans le projet Lovable : `npm test`, `npm run lint`, `npm run build`, `npm run verify:preflight`.
