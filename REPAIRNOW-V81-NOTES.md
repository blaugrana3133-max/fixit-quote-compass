# RepairNow V81 — productivité opérationnelle et pilotage

## Évolutions livrées dans le code

### Chronométrage des interventions
- Ajout d'un chronomètre réservé à l'espace réparateur vérifié.
- Sélection limitée aux interventions acceptées ou en cours accessibles dans l'espace du professionnel.
- Démarrage, arrêt, reprise après rechargement du navigateur et conservation de sessions locales.
- Durée calculée à partir d'horodatages, affichage HH:MM:SS, historique des 20 dernières sessions et conservation plafonnée à 500 entrées.
- Export CSV compatible tableur avec échappement des champs et encodage UTF-8 BOM.
- Validation défensive des données relues depuis le stockage local et tests unitaires des fonctions de calcul/export.
- Avertissement explicite : stockage sur l'appareil uniquement, pas de synchronisation serveur, pas de valeur de feuille de temps officielle, pas d'intégration automatique à la facturation. Ne pas inscrire de données personnelles dans les notes.

### Recherche des interventions
- Champ de recherche instantanée avec `useDeferredValue` pour préserver la fluidité de l'interface.
- Recherche dans la référence, le statut, le nom client, la marque, le modèle, la panne, la ville et l'adresse e-mail liée à la demande.
- Index des demandes déjà construit en mémoire afin d'éviter une recherche répétée dans le tableau pour chaque intervention.
- Compteur de résultats et état vide dédié.

## Sécurité et limites
- Le chronomètre est affiché uniquement lorsque le profil réparateur est vérifié, dans la zone authentifiée existante.
- Aucune migration de base de données, règle RLS, clé, secret, flux de paiement ou rôle n'a été modifié.
- Les relevés locaux ne sont pas des données autoritatives : pour une feuille de temps partagée, validée et facturable, prévoir une table dédiée avec RLS, contraintes, audit serveur et migration Supabase.
- Aucune sauvegarde distante, surveillance externe ou facture réglementaire n'est prétendue active par cette version.

## Tests et vérification
- Tests unitaires ajoutés dans `src/test/time-tracking.test.ts` (durées, horodatages invalides, session nulle, filtrage des entrées corrompues, échappement CSV).
- L'installation des dépendances a expiré dans cet environnement. Par conséquent, Vitest, ESLint et le build n'ont pas pu être exécutés ici. Lancer `npm test`, `npm run lint`, `npm run build` et `npm run verify:preflight` dans l'environnement du projet avant déploiement.

## Fichiers principaux
- `src/lib/time-tracking.ts`
- `src/components/site/InterventionTimeTracker.tsx`
- `src/components/site/ProfessionalWorkspace.tsx`
- `src/routes/formation.tsx`
- `src/test/time-tracking.test.ts`
