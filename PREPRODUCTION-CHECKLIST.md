# RepairNow — checklist de validation avant production

Cette checklist complète les tests automatisés. Les contrôles qui nécessitent un compte réel, les secrets de l'hébergeur, Stripe ou l'instance Supabase ne peuvent pas être certifiés depuis une archive ZIP.

## 1. Contrôles locaux reproductibles

- [ ] Installer les dépendances avec le gestionnaire prévu par le projet et son fichier de verrouillage.
- [ ] `npm run verify:preflight` — exécute les tests du préflight puis le contrôle statique en une commande.
- [ ] `npm run test:preflight` — contrôles statiques indépendants des dépendances applicatives.
- [ ] `npm test` — suite Vitest complète.
- [ ] `npm run lint` — ESLint.
- [ ] `npx tsc --noEmit` — vérification TypeScript.
- [ ] `npm run build` — build de production.
- [ ] Corriger chaque erreur ; ne pas ignorer un test en échec pour publier.

## 2. Configuration de l'hébergement

- [ ] Utiliser Lovable comme hébergement actuel de préproduction ; le domaine personnalisé n'est pas encore choisi.
- [ ] Tant que le domaine personnalisé n'est pas choisi, ne pas inventer de domaine ni présenter l'URL de prévisualisation comme domaine de production définitif.
- [ ] Suivre `GUIDE-DEPLOIEMENT-LOVABLE.md` lors du rattachement du domaine personnalisé.
- [ ] Définir `APP_URL` sur l'origine HTTPS définitive (sans chemin).
- [ ] Définir `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` et `SUPABASE_SERVICE_ROLE_KEY` dans les secrets serveur.
- [ ] Définir `STRIPE_SECRET_KEY` et `LOVABLE_CRON_SECRET` côté serveur uniquement.
- [ ] Vérifier qu'aucune clé secrète n'est préfixée par `VITE_` ni incluse dans les ressources envoyées au navigateur.
- [ ] Exécuter `NODE_ENV=production npm run preflight` et obtenir zéro erreur.
- [ ] Remplacer le domaine Lovable de prévisualisation dans les canoniques, métadonnées sociales, `robots.txt` et `sitemap.xml` par le domaine réellement exploité.
- [ ] Vérifier le certificat TLS, les redirections HTTP vers HTTPS et le domaine de retour Stripe.

## 3. Parcours client

- [ ] Créer une demande sans compte, sans photo puis avec une à cinq photos autorisées.
- [ ] Vérifier les rejets : fichier vide, trop volumineux, faux MIME, signature binaire incorrecte, doublon et photo absente du stockage.
- [ ] Vérifier les champs obligatoires, les limites de longueur, le consentement, le code postal et l'adresse e-mail.
- [ ] Vérifier le message de confirmation et l'absence de doublon après double clic ou actualisation.
- [ ] Demander un lien de reprise, reprendre le brouillon, puis vérifier expiration, révocation et usage unique.
- [ ] Se connecter avec l'adresse e-mail vérifiée correspondant à une demande et contrôler le rattachement et le suivi.
- [ ] Vérifier qu'un autre compte ne peut ni lire ni modifier la demande.

## 4. Parcours réparateur

- [ ] Créer un profil professionnel et vérifier qu'il n'est pas considéré comme vérifié avant validation administrative.
- [ ] Vérifier qu'un réparateur non vérifié ne voit pas les coordonnées privées des clients et ne peut pas agir sur une intervention.
- [ ] Valider un réparateur avec un compte administrateur autorisé.
- [ ] Accepter/refuser une intervention, créer un devis, répondre à un devis et vérifier l'historique.
- [ ] Tester la messagerie, les notifications internes, les préférences et « tout marquer comme lu ».
- [ ] Vérifier que les statistiques n'affichent que les interventions du réparateur connecté.

## 5. Paiement Stripe — mode test uniquement

- [ ] Créer un paiement test à partir d'un devis accepté appartenant au client connecté.
- [ ] Vérifier que le montant provient du devis enregistré côté serveur, pas du navigateur.
- [ ] Tester paiement réussi, annulation, session expirée, session inconnue et tentative d'accès avec le compte d'un autre client.
- [ ] Vérifier la confirmation serveur et l'association du paiement au bon devis.
- [ ] Ne passer en mode live qu'après validation du mode test et vérification des paramètres Stripe dans le compte marchand.

## 6. Administration et sécurité

- [ ] Tester les rôles administrateur, opérateur sécurité, réviseur sécurité, réparateur et client avec des comptes séparés.
- [ ] Vérifier refus d'accès sur chaque endpoint administratif sans rôle, y compris les appels directs hors interface.
- [ ] Vérifier l'écriture du journal d'audit et le comportement si la journalisation échoue.
- [ ] Tester l'export CSV avec des valeurs commençant par `=`, `+`, `-`, `@`, tabulations et caractères de contrôle.
- [ ] Vérifier les limites de tentatives de reprise et les alertes dans l'environnement réel.
- [ ] Vérifier la politique d'accès aux photos et l'absence de lien public non souhaité.

## 7. Mobile, accessibilité et confidentialité

- [ ] Tester les largeurs mobile, tablette et ordinateur, orientation et zoom à 200 %.
- [ ] Parcourir les pages au clavier uniquement et contrôler le focus visible.
- [ ] Vérifier les libellés, erreurs et annonces dynamiques avec un lecteur d'écran.
- [ ] Tester le navigateur avec stockage local bloqué ou saturé.
- [ ] Vérifier que les pages privées et les liens de reprise ne sont pas indexables.
- [ ] Confirmer la raison sociale et les informations juridiques réelles (le nom de projet « RepairNow » ne suffit pas à les déduire).
- [ ] Compléter et faire valider les mentions légales, CGU, politique de confidentialité et cookies avant ouverture publique.
- [ ] Vérifier les durées de conservation, les sous-traitants, les transferts hors UE et le contact d'exercice des droits.
- [ ] Vérifier que la page contact décrit correctement l'absence de formulaire de contact direct.

## 8. Vérifications d'exploitation

- [ ] Confirmer que les migrations existantes sont déjà appliquées sur la bonne instance ; ne pas les rejouer à l'aveugle.
- [ ] Confirmer les sauvegardes et une procédure de restauration testée.
- [ ] Vérifier la collecte des erreurs serveur sans journaliser tokens, e-mails, téléphones, contenu de demande ou secrets.
- [ ] Vérifier les notifications et leur fournisseur réel, les échecs et les mécanismes de relance.
- [ ] Prévoir un test de fumée après déploiement et un plan de retour à la version précédente.

## Limites de la validation de cette archive

Le contrôle statique ne remplace pas les essais connectés. La validation des permissions, RLS, politiques de stockage, migrations distantes, paiement réel, e-mails, sauvegardes et conformité doit être réalisée dans les comptes et environnements de l'exploitant. Cette passe ne modifie aucun fichier Supabase, aucune migration, aucun réglage Stripe, aucun logo et aucun style.

## Compte rendu de réparation (V38)
- [ ] Tester la génération du compte rendu avec un profil réparateur vérifié.
- [ ] Vérifier les informations client/appareil/statut et l'historique affichés.
- [ ] Relire et modifier l'aperçu avant transmission.
- [ ] Tester copie, téléchargement texte et ouverture du logiciel de messagerie.
- [ ] Vérifier qu'aucun e-mail n'est envoyé automatiquement et qu'aucun compte rendu n'est présenté comme enregistré dans le dossier.

## 9. Fonctionnalités V40 — diagnostic, suivi, statistiques et avis
- [ ] Dans le diagnostic guidé, sélectionner chaque symptôme et vérifier que les conseils associés restent prudents et ne prétendent pas identifier avec certitude la panne.
- [ ] Sélectionner « Après un contact avec un liquide » et vérifier l'avertissement de ne pas brancher/recharger l'appareil.
- [ ] Dans l'espace client, vérifier la progression par étapes, les dates de l'historique et l'actualisation après changement de statut.
- [ ] Avec un réparateur vérifié, vérifier le taux d'acceptation et les devis en attente/refusés sur un jeu de données connu.
- [ ] Vérifier que le montant payé confirmé ne compte que les devis associés à un paiement au statut `paid`.
- [ ] Clôturer une intervention et vérifier l'apparition du formulaire d'avis côté client.
- [ ] Envoyer un avis, vérifier la note/commentaire et l'attribution de 10 points locaux ; vérifier qu'un deuxième avis sur la même demande n'ajoute pas de points supplémentaires.
- [ ] Vérifier qu'un autre compte client connecté sur le même navigateur ne voit pas les avis/points du premier compte.
- [ ] Tester le parcours avec le stockage local bloqué/saturé et confirmer que l'interface explique l'échec sans annoncer un enregistrement réussi.
- [ ] Rappeler que les avis et points ne sont ni synchronisés, ni transmis au réparateur, ni convertibles ; ne pas présenter cette version comme un programme de récompenses serveur.
