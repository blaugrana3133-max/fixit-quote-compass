# RepairNow V128 — Fiabilisation des demandes de réparation

## Corrections
- Ajout d'une détection serveur, en fenêtre glissante de dix minutes, des renvois strictement identiques d'une même demande : mêmes coordonnées et description, mêmes champs appareil, et mêmes chemins de photos dans le même ordre.
- Lorsqu'un envoi a déjà été enregistré mais que le navigateur n'a pas reçu la réponse, une nouvelle tentative reconnue renvoie la référence existante au lieu de créer une seconde demande.
- La recherche de doublon est volontairement best-effort : si la lecture échoue, l'envoi normal continue et l'incident est journalisé sans données personnelles.
- Conservation de la validation serveur des fichiers, de la taille maximale, de la signature réelle des images et du consentement explicite.

## Limites
- Cette protection réduit les doublons lors des reprises et doubles envois séquentiels. Sans contrainte d'unicité atomique en base ni migration, elle ne garantit pas l'élimination de deux requêtes concurrentes arrivant exactement au même instant.
- La recherche compare les chemins des photos : un nouvel envoi des mêmes photos sous de nouveaux noms est considéré comme une nouvelle soumission.

## Périmètre préservé
- Aucune migration ni modification du schéma de données.
- Supabase et Stripe ne sont pas reconfigurés et leurs intégrations ne sont pas modifiées.
- Aucun changement du logo, des styles ou de l'identité visuelle.

## Vérifications
- `npm run test:v128`
- `npm run test:regression`
- Le build complet nécessite les dépendances installées (`node_modules`).
