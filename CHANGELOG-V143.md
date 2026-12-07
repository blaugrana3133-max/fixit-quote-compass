# RepairNow V143 — Réputation partenaires sans backend

## Objectif

Permettre un suivi administratif des avis associés aux réparateurs partenaires, sans ajouter de table, de migration, de fonction serveur ou de synchronisation Supabase, et sans modifier Stripe.

## Changements

- Les avis laissés depuis l'espace client peuvent mémoriser l'identifiant du réparateur de l'intervention terminée, tout en restant compatibles avec les anciens avis locaux.
- Ajout d'un export JSON versionné des avis attribués à un partenaire.
- Ajout dans le tableau de bord administratif d'un import manuel de ces fichiers, limité à 1 Mo et 200 avis conservés.
- Les avis importés ne sont attribués à un partenaire que si l'identifiant de demande, le partenaire et une intervention terminée concordent avec les données opérationnelles chargées dans l'administration.
- Déduplication par demande et conservation de l'avis le plus récent.
- Affichage des volumes d'avis, moyenne, avis positifs/neutres/négatifs et avis non rapprochés.
- Les données importées restent dans le stockage local du navigateur administrateur. Elles ne sont ni synchronisées entre appareils ni envoyées à Supabase.

## Limites explicites

- Le transfert client → administration est manuel : le client exporte le JSON, puis l'administrateur l'importe.
- Les fichiers importés sont déclaratifs. Leur auteur et leur contenu ne sont pas authentifiés cryptographiquement ; le rapprochement avec une demande terminée ne prouve pas l'identité de l'auteur.
- Les avis d'anciens navigateurs qui ne contiennent pas l'identifiant du réparateur restent compatibles, mais ne peuvent pas alimenter le classement partenaire.
- Aucune publication publique, notification, synchronisation ou action financière n'est déclenchée.

## Préservation

Aucune modification de Supabase, des migrations Drizzle, de Stripe, du logo ou du design global.
