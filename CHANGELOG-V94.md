# RepairNow V94 — fiabilité et confidentialité des avis

- Renforcement de la validation des avis locaux : identifiant de demande non vide et borné, appareil renseigné et borné, note entière de 1 à 5, commentaire limité à 1 000 caractères et horodatage ISO UTC valide.
- Déduplication des anciennes entrées locales : un seul avis valide par demande, en conservant le plus récent.
- Détection de coordonnées personnelles courantes (adresse e-mail, téléphone, adresse postale) dans le commentaire ; l'envoi du formulaire est bloqué jusqu'à leur retrait.
- Ajout d'indicateurs locaux par note et de thèmes détectés par mots-clés. Les thèmes récurrents ne sont affichés qu'à partir de trois avis et deux mentions ; ils sont explicitement présentés comme des indices automatiques, pas comme une évaluation vérifiée.
- Clarification dans l'interface : les avis, points et indicateurs restent dans le navigateur de l'appareil utilisé. Ils ne sont ni transmis au réparateur, ni publiés, ni synchronisés.
- Limite fonctionnelle conservée : un tableau de réputation partagé entre réparateurs nécessiterait un stockage serveur, des contrôles d'accès et une politique de modération. Aucun changement Supabase, migration, RLS, authentification, Stripe, secret ou déploiement n'est inclus dans V94.
