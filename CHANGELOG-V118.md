# RepairNow V118 — résilience des modules différés

## Fiabilité
- Ajout d'une frontière d'erreur React dédiée aux modules professionnels chargés à la demande.
- Une erreur de téléchargement ou de rendu d'un chunk ne fait plus remonter automatiquement l'échec à toute la page : le panneau concerné affiche un message explicite et une action de rechargement.
- Les erreurs sont transmises au mécanisme de rapport existant avec le nom du module concerné, sans afficher de détails techniques ou de données potentiellement sensibles au client.
- Protection également appliquée à l'assistant de diagnostic, à la messagerie d'intervention et au bouton de paiement différé.

## Validation
- Tests statiques V118 couvrant l'isolation des erreurs, la télémétrie et le maintien du chargement différé.
- Le build complet et les tests Vitest nécessitent l'installation des dépendances du projet ; ils ne sont pas déclarés réussis ici.

## Périmètre protégé
- Aucun changement au logo, aux feuilles de style ou au design existant.
- Aucun fichier Supabase, Drizzle, migration, RLS, authentification ou Stripe modifié.
