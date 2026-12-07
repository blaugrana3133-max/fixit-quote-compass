# RepairNow V115 — montée en compétences et robustesse de la formation

## Compétences ajoutées

- Extension de RepairNow Academy de 4 à 8 domaines et de 16 à 32 leçons : méthodologie de diagnostic, métrologie et mesures, énergie/sécurité batterie, qualité/données/relation client.
- Ajout de 12 questions à l'examen blanc (24 au total) sur la reproduction contrôlée, l'interprétation des mesures, la compatibilité batterie, la protection des données, la traçabilité et la restitution.
- Ajout de 4 études de cas (8 au total) pour travailler le diagnostic intermittent, les packs batterie, la préservation des données et la restitution avec réserves.
- Les contenus rappellent explicitement les limites de compétence, les procédures constructeur et les conditions d'arrêt ; la formation ne délivre aucune habilitation ni certification.

## Performance de la page Formation

- Les six outils volumineux de la page Formation sont désormais chargés en modules séparés et montés uniquement après ouverture explicite de leur panneau. Le visiteur qui consulte seulement l’introduction et les informations de parcours ne télécharge plus immédiatement les simulateurs et encyclopédies.
- Un état de chargement accessible est affiché pendant le téléchargement. Les outils gardent leurs fonctionnalités une fois ouverts.
- Le gain réel en kilo-octets et en temps doit être mesuré avec un build et Lighthouse sur la préproduction ; aucun chiffre n’est annoncé sans cette mesure.

## Robustesse et qualité

- Validation des identifiants de matières et de leçons à l'initialisation.
- Validation, déduplication et bornage des données locales de progression ; les identifiants inconnus et valeurs numériques invalides ne peuvent plus fausser le tableau de progression.
- Compteurs de matières, leçons, questions et cas calculés depuis les données réelles plutôt que maintenus en dur.
- Tests V115 ajoutés et inclus dans `npm run test:regression`.

## Périmètre

Aucune modification de Supabase, Drizzle, migrations, RLS, authentification, stockage serveur ou Stripe. Aucun gain de performance navigateur n'est revendiqué sans mesures de build et Lighthouse. Le parcours pédagogique n'est ni une habilitation électrique, ni une certification professionnelle, ni un substitut à une documentation constructeur.
