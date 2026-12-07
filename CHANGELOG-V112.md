# RepairNow V112 — fiabilité des contrôles de préproduction

- Le préflight détecte désormais une page juridique requise absente, au lieu de l'ignorer silencieusement.
- Le préflight détecte aussi un `robots.txt` qui bloque l'exploration de tout le site (`Disallow: /`).
- En mode strict/production, ces deux situations deviennent bloquantes ; en local, elles restent des avertissements pour ne pas empêcher le développement.
- Les tests du préflight couvrent les deux régressions et les contrôles V112 sont exposés via `npm run test:v112`.
- Aucun code métier, schéma, migration, règle RLS, authentification, stockage, paiement Stripe ou secret n'a été modifié.
