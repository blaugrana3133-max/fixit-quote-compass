# RepairNow V92

## Pré-sélection transparente des réparateurs

- Le tableau de bord des demandes récupère les profils réparateurs vérifiés uniquement.
- Ajout d'une présélection indicative basée sur les spécialités déclarées, la ville, le département (deux premiers chiffres du code postal) et le nombre d'interventions actives.
- Le classement affiche un score indicatif, les critères retenus et la charge active observée.
- Les suggestions ne réalisent aucune attribution automatique : une vérification humaine de la compétence exacte et de la disponibilité reste nécessaire.
- Les données affichées dans la présélection excluent les coordonnées personnelles des réparateurs.
- Aucun changement de schéma Supabase, d'authentification ou de paiement.

## Limites

- Le rapprochement postal n'est pas un calcul de distance ni un temps de trajet.
- Les spécialités proviennent des déclarations du profil et ne remplacent pas une validation des compétences pour le modèle précis.
- La charge est calculée à partir des interventions actuellement présentes dans les données retournées.
