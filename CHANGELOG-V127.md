# RepairNow V127 — Fiabilisation des fuseaux horaires du planning

## Corrections
- Le calendrier hebdomadaire du réparateur est désormais construit à partir de la date courante dans le fuseau horaire enregistré pour son planning, et non dans le fuseau du navigateur.
- Les rendez-vous sont regroupés et affichés avec le même fuseau métier, y compris le jour calendaire. Cela évite qu'un rendez-vous proche de minuit apparaisse sur le mauvais jour lorsque le réparateur et l'utilisateur ne sont pas dans le même fuseau.
- Le formulaire client affiche l'heure correspondante chez le réparateur avant l'envoi, tout en conservant la saisie dans l'heure locale du client et la conversion existante vers un instant UTC.
- Les notes de rendez-vous sont normalisées par suppression des espaces périphériques avant leur transmission au RPC.
- Ajout de tests exécutables sur les décalages de date, les semaines, le formatage et les fuseaux invalides.

## Périmètre préservé
- Aucun changement du logo, des styles ou de l'identité visuelle.
- Aucune modification de Supabase, Stripe, des migrations ou du schéma de données.
- Les fonctions serveur continuent d'exiger l'authentification et les contrôles d'autorisation SQL existants restent inchangés.

## Vérifications
- `npm run test:v127` (les tests de fuseau exécutent le module TypeScript avec le strip-types de Node 22)
- `npm run test:regression`
- Le build complet nécessite l'installation des dépendances du projet.
