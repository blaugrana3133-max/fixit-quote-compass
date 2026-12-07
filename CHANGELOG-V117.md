# RepairNow V117 — chargement différé de l’espace professionnel

## Améliorations de performance
- Les modules Stock et réservations, Rentabilité fournisseurs, Outils commerciaux, Centre de connaissances, Planification et Suivi SLA sont désormais importés en chunks séparés.
- Ces modules ne sont téléchargés et montés qu’après ouverture explicite de leur panneau dans l’espace réparateur.
- Les panneaux affichent un état de chargement accessible pendant le chargement du chunk.
- Le tableau de bord principal, les interventions, les devis et le chronomètre restent visibles sans ouvrir ces outils.
- L’export CSV d’activité conserve l’URL Blob une seconde avant révocation, pour éviter d’interrompre le démarrage du téléchargement.

## Validation
- Tests statiques V117 couvrant le découpage, le montage à la demande et l’export CSV.
- Le gain réel de poids transféré et de temps de chargement doit être mesuré avec un build et un profilage navigateur ; aucun chiffre n’est revendiqué sans mesure.

## Périmètre protégé
- Aucun changement à RepairNow Academy.
- Aucun fichier Supabase, Drizzle, migration, RLS, authentification ou Stripe modifié.
