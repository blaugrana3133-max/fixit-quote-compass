# RepairNow V136 — Copilote technique traçable

## Améliorations
- Transformation des articles métier existants en plan de vérification déterministe dans l'assistant réparateur.
- Chaque contrôle, question et élément à consigner conserve le titre de sa référence métier source.
- Déduplication et plafonnement des étapes pour garder un plan exploitable.
- Niveau `caution` : filtrage des contrôles impliquant alimentation, charge, connexion, ouverture, démontage, réinitialisation ou manipulation potentiellement risquée.
- Niveau `stop` : aucun contrôle ni test proposé ; seules les consignes de sécurité et la documentation sont mises en avant.
- Affichage explicite du caractère indicatif du plan et de la priorité de la documentation fabricant.

## Limites
- Le plan est construit à partir des symptômes textuels et de la base métier existante ; il ne confirme pas une panne.
- Les articles sont des références générales, pas des procédures constructeur spécifiques à chaque variante.
- Aucune nouvelle intégration externe, migration, table, notification ou donnée personnelle n'est ajoutée.

## Préservation
Aucun changement du logo, des styles globaux, des migrations Supabase ou du flux Stripe.
