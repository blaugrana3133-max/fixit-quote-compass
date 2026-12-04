# RepairNow — préparation de l'hébergement Lovable

## Décisions confirmées

- Nom de projet / nom communiqué : **RepairNow**.
- Hébergement actuel prévu : **Lovable**.
- Domaine personnalisé : **pas encore choisi**.

Le nom « RepairNow » est le nom communiqué pour le projet. Il ne permet pas, à lui seul, de déterminer la raison sociale, la forme juridique, le numéro SIREN/SIRET, l'adresse du siège ou l'identité du responsable légal. Ne pas publier de mentions légales définitives avant d'avoir confirmé ces éléments.

## Tant que le domaine personnalisé n'est pas choisi

1. Conserver l'URL Lovable actuellement attribuée au projet pour les essais et la préproduction.
2. Ne pas inventer ni inscrire un futur domaine dans `APP_URL`, les balises canoniques, les métadonnées sociales, `robots.txt` ou `sitemap.xml`.
3. Éviter de présenter l'URL de prévisualisation comme domaine définitif dans les supports commerciaux.
4. Ne pas considérer le référencement de production comme finalisé.

## Au moment du choix du domaine

1. Acheter/configurer le domaine auprès du fournisseur choisi et le rattacher au projet Lovable en suivant les instructions affichées dans Lovable.
2. Attendre la validation DNS et HTTPS/TLS dans Lovable.
3. Définir `APP_URL` sur l'origine HTTPS exacte du domaine retenu, sans chemin final ni paramètres.
4. Mettre à jour ensemble les URL canoniques et sociales, `public/robots.txt`, `public/sitemap.xml` et les références au domaine de prévisualisation présentes dans les métadonnées des routes.
5. Vérifier les redirections entre variantes du domaine (www et sans www) et retenir une seule origine canonique.
6. Exécuter `npm run preflight`, puis `NODE_ENV=production npm run preflight` avec les variables configurées dans l'environnement de déploiement.
7. Vérifier le domaine de retour Stripe dans le compte Stripe et dans la configuration de l'application, sans modifier le flux de paiement pendant cette opération.
8. Vérifier les pages indexables et soumettre le sitemap aux outils pour webmasters après mise en ligne.

## Secrets et variables

Les secrets doivent être renseignés dans l'espace de configuration sécurisé prévu par l'environnement serveur Lovable, jamais dans le code source, un fichier public ou une variable `VITE_` :

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `LOVABLE_CRON_SECRET`
- `APP_URL`

Ne pas copier les valeurs de secrets dans un ticket, une capture d'écran ou un dépôt Git. Les variables déjà utilisées par le projet doivent être vérifiées dans l'environnement réel avant publication.

## Informations encore nécessaires avant ouverture publique

- Domaine personnalisé choisi et HTTPS actif.
- Raison sociale/identité juridique, forme juridique, adresse et identifiants de l'entreprise, si applicables.
- Adresse de contact et adresse dédiée à la confidentialité/données personnelles.
- Informations exactes sur les sous-traitants, les traitements, les durées de conservation et les éventuels transferts hors UE.
- Validation des documents juridiques par la personne responsable.
- Recette connectée des comptes, permissions, stockage, notifications et paiements en mode test.

Ce guide ne configure pas automatiquement Lovable et ne certifie pas les paramètres du compte hébergeur. Il décrit les opérations à effectuer dans le compte réel.
