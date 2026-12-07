# RepairNow V95 — Fidélisation et estimation de rentabilité

- Ajout d'un indicateur des clients récurrents, identifiés uniquement par plusieurs demandes partageant la même adresse e-mail. Cette déduction ne constitue pas une vérification d'identité.
- Ajout d'une feuille de calcul locale des coûts de pièces et de main-d'œuvre pour les devis acceptés.
- Calcul d'une marge brute estimée uniquement lorsque les deux coûts sont renseignés et valides ; le résultat exclut explicitement charges, taxes et frais de paiement.
- Validation stricte des champs de coût et stockage local par compte professionnel dans le navigateur.
- Les coûts ne sont pas transmis à Supabase ni synchronisés entre appareils. Aucun changement de schéma, migration, RLS, authentification, paiement ou secret.
- Ajout de tests de régression statiques V95.
