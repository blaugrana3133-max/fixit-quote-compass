# RepairNow V109 — corrections issues de l’audit du code source V108

## Corrections
- Ajout de `.env.example` avec des valeurs d’exemple uniquement : le test de préproduction V85 ne bloque plus sur un fichier absent.
- Enregistrement de la route `/formation`, déjà présente dans `src/routes/formation.tsx` et la navigation, mais absente de l’arbre TanStack Router.
- Prise en charge des nombres décimaux saisis avec une virgule ou un point dans le calculateur pédagogique, avec rejet des trois mesures incohérentes entre elles.
- Amélioration du retour utilisateur lors de la copie de la fiche et ajout d’un repli pour les navigateurs sans Clipboard API.
- Conservation de l’URL Blob pendant le déclenchement du téléchargement TXT avant sa révocation.
- Ajout de `type="button"` aux boutons HTML natifs concernés, y compris le rail de navigation latérale.

## Vérifications
- Tests statiques V109 et tests de régression existants.
- Aucune modification Supabase ni Stripe.
- Aucune migration, modification de schéma, fonction serveur, clé, secret ou flux de paiement.

## Limites
- Le code source peut être audité statiquement, mais le rendu et les interactions réelles dans un navigateur nécessitent l’installation des dépendances et un lancement de l’application.
- Les informations juridiques, le domaine public et l’activation du formulaire de contact restent à fournir/configurer par le propriétaire du projet.
