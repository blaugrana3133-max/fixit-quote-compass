# Audit technique et améliorations — RepairNow

Date de la passe : 3 décembre 2026

## Modifications réalisées dans cette passe

- La recherche des catégories de réparation ignore désormais les accents et la casse : « electromenager » trouve aussi « Électroménager ».
- Le résultat de recherche est annoncé aux lecteurs d’écran via une région `status` discrète, sans modifier la présentation visuelle.
- Le champ de recherche utilise le type `search` et référence explicitement la zone de résultats.
- Ajout de tests unitaires pour la normalisation des termes de recherche.
- **Périmètre respecté à la demande du propriétaire : aucun fichier Supabase, aucune migration, aucun réglage Stripe, aucun parcours de paiement ni secret n’a été modifié.**

- Le sélecteur de langue ne plante plus lorsque le navigateur bloque `localStorage` : la langue reste modifiable pendant la session, même si sa préférence ne peut pas être mémorisée.
- La langue de la balise HTML est synchronisée avec la préférence restaurée.
- La page « Cookies » décrit désormais les stockages réellement identifiés dans le code : préférence de langue, brouillon de devis (qui peut contenir des coordonnées), checklist et références de photos.
- La page distingue le stockage local du brouillon et le téléversement des photos vers Supabase Storage. Elle précise que le brouillon local est conservé jusqu'à son envoi, sa suppression ou l'effacement des données du site dans le navigateur.
- La page cookies reste `noindex` : son contenu doit encore être rapproché de la configuration réelle de production et validé juridiquement.

## Éléments déjà présents dans le projet examiné

- Application React + TypeScript avec TanStack Start/Router.
- Formulaire de demande en plusieurs étapes, sauvegarde locale, téléversement de photos et lien de reprise à usage unique.
- Authentification Supabase, espace client/réparateur, annuaire des professionnels vérifiés et espace d'administration.
- Messagerie d'intervention et génération de lien Jitsi.
- Parcours Stripe Checkout avec vérification serveur du paiement.
- Diagnostic assisté par IA et tests unitaires de plusieurs règles métier.
- Migrations Drizzle/Supabase jusqu'à `0018_remote_repair_portal.sql` présentes dans l'archive.

## Points bloquants à régler avant production

1. **Base de données** : vérifier que toutes les migrations, notamment `0018_remote_repair_portal.sql`, ont été appliquées à la bonne instance Supabase. L'archive seule ne prouve pas l'état de la base distante.
2. **Secrets serveur** : configurer `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_URL` et `STRIPE_SECRET_KEY` dans les secrets de l'hébergement. Ne jamais placer la clé service-role ou la clé Stripe dans une variable `VITE_`.
3. **Paiement** : vérifier le domaine HTTPS de `APP_URL`, les paramètres Stripe, les URL de retour et les scénarios réels de paiement réussi/annulé/expiré en environnement de test.
4. **Premier administrateur** : terminer le parcours d'activation avec une identité e-mail autorisée et vérifiée.
5. **Juridique / RGPD** : les mentions légales, les coordonnées du responsable de traitement, les durées de conservation, les sous-traitants, les transferts éventuels et les modalités d'exercice des droits contiennent encore des éléments à compléter. Ne pas publier ces pages comme juridiquement finalisées.
6. **Contact** : le formulaire de contact direct n'est pas activé ; la page l'indique et redirige vers le parcours de devis.
7. **E-mails** : confirmer le fournisseur, le domaine d'envoi et les scénarios de notification/reprise qui restent signalés comme dépendants d'une configuration.
8. **Nom de domaine / SEO** : remplacer les références au domaine Lovable de prévisualisation dans le sitemap et les métadonnées sociales une fois le domaine définitif choisi.

## Validation effectuée dans cet environnement

- Archive extraite et structure du projet examinée.
- Fichiers modifiés relus après édition.
- Les tests ajoutés n’ont pas pu être exécutés ici, les dépendances du projet n’étant pas installées dans cet environnement.
- L'installation des dépendances avec npm a dépassé le délai de cet environnement ; par conséquent, le build, ESLint et Vitest n'ont pas pu être exécutés ici.
- Aucun changement de schéma, migration, donnée distante ou secret n'a été effectué dans cette passe.

## Ordre conseillé pour la mise en ligne

1. Configurer les secrets et appliquer/vérifier les migrations sur un environnement de préproduction.
2. Exécuter `npm install`, `npm run build`, `npm run lint` et `npm test` (ou les commandes Bun prévues par votre environnement).
3. Tester les parcours réels : demande invitée, reprise de devis, connexion client, accès réparateur vérifié, messagerie, devis, paiement Stripe test, administration et permissions.
4. Tester mobile, clavier, lecteurs d'écran, téléversement de fichiers et stockage navigateur désactivé.
5. Compléter les documents légaux et configurer le domaine définitif avant indexation et ouverture au public.


## Passe complémentaire — durcissement des entrées et exports (3 décembre 2026)

- Le serveur valide maintenant les chemins de photos de demande avec le même format strict que les brouillons : dossier UUID, nom de fichier UUID et extension image autorisée. Les chemins arbitraires, les segments de traversée et les extensions non prévues sont rejetés avant insertion.
- Les exports CSV neutralisent les cellules susceptibles d'être interprétées comme des formules par Excel ou un tableur compatible, y compris lorsque le marqueur est précédé d'espaces ou de caractères de contrôle.
- La normalisation de recherche traite également les ligatures françaises `œ` et `æ`, en plus des accents, de la casse et de la ponctuation.
- Ajout de tests ciblés pour ces trois protections.
- Aucun fichier de logo, aucune feuille de style, aucun fichier généré, aucune migration, aucun schéma Supabase, aucune clé, aucun réglage Stripe et aucun parcours de paiement n'ont été modifiés.

### Limites et vérifications restantes

- Les dépendances ne sont pas présentes dans l'environnement d'exécution de cette passe. Le build, ESLint et Vitest n'ont donc pas été exécutés ; les tests ajoutés restent à lancer dans l'environnement Lovable ou après installation des dépendances.
- Le formulaire public de demande utilise le client serveur privilégié. Une limitation anti-abus dédiée à cet endpoint doit être conçue avec une évolution contrôlée du backend ; je ne l'ai pas simulée en mémoire ni branchée sur le limiteur de reprise de devis, car cela détournerait une règle existante et nécessiterait de modifier le comportement Supabase.
- La politique de stockage existante autorise les visiteurs à téléverser dans le bucket `repair-photos` sous le préfixe `requests`. Son éventuel durcissement doit être fait et testé côté Supabase/Lovable, pas en contournant la politique depuis le frontend.
- Les URLs canoniques, le sitemap et les aperçus sociaux utilisent encore le domaine de prévisualisation Lovable. Ils devront être alignés sur le domaine de production définitif avant indexation publique.
- Les documents juridiques, les coordonnées du responsable de traitement, les durées de conservation et les fournisseurs de notification doivent encore être vérifiés et complétés par l'exploitant.


## Passe V11 — robustesse de la reprise et page de secours (3 décembre 2026)

- La reprise d’un devis ne reste plus bloquée indéfiniment si le navigateur refuse l’accès à `localStorage` : un message explique le problème et propose le renouvellement sécurisé du lien via l’adresse e-mail de la demande.
- La copie du nouveau lien gère désormais l’indisponibilité de l’API presse-papiers et affiche une consigne de copie manuelle au lieu de laisser une promesse rejetée sans retour utilisateur.
- La page HTML de secours du serveur est maintenant entièrement en français et déclare correctement `lang="fr"`.
- Aucun changement du design principal, du logo, des feuilles de style, des routes métier, de Supabase, des migrations, des secrets ou de Stripe.

### Vérifications V11
- Relecture des modifications et vérification des branches d’erreur effectuées.
- Build, ESLint et Vitest non exécutés : les dépendances ne sont pas installées dans l’environnement de travail. À lancer dans l’environnement du projet avant déploiement.


## Passe V12 — indexation privée et annuaire accessible (3 décembre 2026)

- La route parente de tous les espaces authentifiés déclare maintenant `noindex, nofollow`. Cette règle couvre aussi les pages privées présentes et futures sous ce parent, sans dépendre de la répétition de métadonnées sur chaque page enfant. Elle ne remplace jamais les contrôles d'accès serveur.
- La recherche de l'annuaire utilise désormais le normaliseur français déjà testé : accents, casse, ponctuation, espaces et ligatures sont traités de manière cohérente. La recherche porte sur le nom de l'entreprise, la ville, le code postal et les spécialités.
- Le champ de recherche est explicitement de type `search`, référence la zone de résultats et le nombre de professionnels trouvés est annoncé aux technologies d'assistance.
- Aucun fichier de logo, style, Supabase, migration, secret, configuration Stripe ou parcours de paiement n'a été modifié.

### Vérifications V12
- Modifications relues dans les deux fichiers applicatifs.
- Les tests existants de normalisation couvrent les règles réutilisées par l'annuaire.
- Build, ESLint et Vitest non exécutés : les dépendances du projet ne sont pas installées dans cet environnement.


## Passe V14 — cache et isolation des sessions (3 décembre 2026)

- Les données de requête sont considérées fraîches pendant 30 secondes et conservées au maximum 5 minutes après inactivité.
- Les lectures peuvent être retentées une fois ; les mutations ont `retry: 0` pour éviter la répétition automatique d'écritures.
- À la déconnexion, le cache React Query est vidé avant l'invalidation du routeur.
- Ces mesures réduisent les requêtes redondantes et limitent le risque d'afficher les données mises en cache d'un compte précédent dans une session suivante.
- Cette mesure complète les contrôles d'accès serveur et RLS ; elle ne les remplace pas.

## Passe V22 — durcissement des exports et des liens de reprise (3 décembre 2026)

- Les exports CSV des demandes neutralisent maintenant les marqueurs de formule même lorsqu'ils sont précédés d'espaces, de tabulations, de caractères de contrôle ou d'un BOM.
- La validation locale d'un lien de reprise considère désormais une date d'expiration absente ou invalide comme non utilisable (échec fermé), en cohérence avec la fonction `linkState`.
- Ajout de tests unitaires couvrant les cellules CSV piégées et les dates d'expiration invalides.
- Aucun fichier de design, logo, intégration Supabase, migration, schéma, secret, configuration Stripe ou parcours de paiement n'a été modifié.

### Vérifications V22
- Relecture des modifications et contrôle du périmètre effectués.
- Build, ESLint et Vitest non exécutés : l'installation des dépendances a dépassé le délai disponible dans cet environnement. À exécuter dans l'environnement du projet avant déploiement.


## Passe V31 — préflight et recette de préproduction

Un contrôle de préproduction indépendant des dépendances applicatives est maintenant disponible via `npm run preflight`. Il détecte notamment les secrets de production absents, les incohérences de domaine entre `APP_URL`, les canoniques, le sitemap et `robots.txt`, les références au domaine Lovable de prévisualisation, les secrets serveur préfixés `VITE_` et les documents juridiques incomplets. Les tests de ce contrôle s'exécutent avec `npm run test:preflight`.

Le mode strict est volontairement bloquant tant que les valeurs de production et les informations légales ne sont pas renseignées. Sur cette archive, il révèle que le domaine public définitif et les variables serveur ne sont pas configurés dans l'environnement courant, que les quatre documents juridiques sont encore des modèles à compléter et que huit routes référencent encore le domaine de prévisualisation. La page Contact précise également que le formulaire direct n'est pas activé.

Le protocole détaillé de recette manuelle se trouve dans `PREPRODUCTION-CHECKLIST.md`. Les parcours qui dépendent de Supabase distant, des politiques de stockage, des comptes réels, de Stripe, des e-mails, de sauvegardes et des secrets de l'hébergeur restent à valider par l'exploitant.


## Passe V32 — préparation de l'hébergement actuel

Les informations communiquées sont : projet nommé « RepairNow », hébergement actuel sur Lovable, domaine personnalisé non choisi. Le guide `GUIDE-DEPLOIEMENT-LOVABLE.md` décrit les étapes à effectuer lorsque le domaine sera retenu. Aucune URL de domaine futur n'a été inventée ni appliquée.

Le nom de projet ne suffit pas à établir l'identité juridique de l'exploitant. Les mentions légales, CGU, politique de confidentialité et cookies restent à compléter et à valider à partir des informations exactes de l'entreprise et des traitements réellement mis en œuvre.

Cette passe est documentaire : elle ne modifie aucun comportement applicatif, aucun paramètre Lovable distant, aucun secret, aucun fichier/configuration/migration/schéma/politique Supabase, aucun réglage ou code Stripe, aucun logo et aucun style.

## V33 — performance des espaces de travail

Les vues client et réparateur réutilisent désormais des index locaux mémorisés pour les associations entre demandes, interventions, historiques et paiements. Cela réduit les recherches répétées imbriquées lors du rendu, en particulier lorsque le volume d'interventions et de devis augmente. La sélection de l'intervention la plus récente est également passée d'un tri à un parcours linéaire. Les données, règles métier, appels serveur et droits d'accès restent inchangés.

Les tests autonomes de préproduction passent. Le build et les tests applicatifs complets restent à lancer dans un environnement avec les dépendances installées ; aucun gain chiffré de temps de chargement n'est revendiqué sans mesure réelle sur l'hébergement Lovable.

## Mise à jour V40 — capacités client et indicateurs professionnels

La V40 enrichit le diagnostic guidé avec des conseils de prudence selon les symptômes, rend le suivi client plus lisible, calcule des indicateurs de devis et de paiements confirmés et propose une collecte locale d'avis/points après clôture. Les avis et points ne sont pas synchronisés, publiés ou convertibles : ils restent dans le navigateur. Les indicateurs financiers sont calculés à partir des paiements existants marqués `paid` et ne constituent pas une comptabilité. Le suivi continue à dépendre des statuts/historiques déjà fournis par les services existants. Aucune modification du backend Supabase ou de Stripe n'est incluse.


## Passe V70 — vérification locale reproductible (3 décembre 2026)

- Ajout de la commande `npm run verify:preflight` pour lancer en une seule opération les tests du contrôle de préproduction puis le contrôle statique du projet.
- Cette commande facilite la vérification avant chaque livraison sans installer les dépendances applicatives.
- Aucun fichier de design, logo, route métier, intégration Supabase, migration, secret, configuration Stripe ou parcours de paiement n'a été modifié.

### Vérifications V70

- `npm run test:preflight` : 6 tests réussis, 0 échec.
- `npm run preflight` : 0 erreur bloquante en mode local, 7 avertissements de préproduction identifiés.
- Installation des dépendances tentée avec `npm install --ignore-scripts --no-audit --no-fund`, mais dépassant le délai disponible. En conséquence, build, ESLint, TypeScript et suite Vitest complète ne sont pas certifiés dans cette passe.
- Aucun test connecté à Supabase, aux e-mails, à l'hébergement ou à Stripe n'a été exécuté.


## Passe V71 — en-têtes HTTP de sécurité

- Ajout de `X-Content-Type-Options: nosniff` et `Referrer-Policy: strict-origin-when-cross-origin` aux réponses du serveur, y compris à la page d'erreur de secours.
- Ajout de `Strict-Transport-Security` uniquement lorsque la requête entrante est déjà en HTTPS ; aucune politique HSTS n'est imposée en HTTP.
- Les en-têtes déjà définis par l'application sont conservés.
- Ajout de tests unitaires couvrant les en-têtes, la conservation du corps de réponse, le comportement HTTP/HTTPS et la non-écrasement des valeurs existantes.
- Aucun changement apporté à Stripe, au design, au logo, aux migrations, au schéma Supabase/Drizzle, aux secrets ou aux parcours de paiement.

### Vérifications V71
- Relecture des fichiers modifiés et contrôle du périmètre effectués.
- Les tests Vitest, ESLint et le build restent à exécuter dans l'environnement du projet : les dépendances ne sont pas installées dans cet environnement.


## Passe V72 — non-mise en cache des erreurs serveur

- Les réponses HTTP 5xx reçoivent désormais `Cache-Control: no-store` lorsqu'aucune politique de cache n'a déjà été définie. Cela évite qu'une erreur serveur temporaire soit conservée par un navigateur ou un intermédiaire.
- Une politique `Cache-Control` définie par l'application reste prioritaire et n'est pas écrasée.
- Ajout de tests couvrant les deux comportements.
- Aucun changement apporté à Stripe, au design, au logo, aux migrations, au schéma Supabase/Drizzle, aux secrets ou aux parcours de paiement.

### Vérifications V72
- `npm run test:preflight` : 6 tests réussis, 0 échec.
- `npm run preflight` : 0 erreur bloquante en mode local, 7 points de préproduction à traiter (domaine public, documents juridiques, formulaire de contact et métadonnées SEO).
- Les tests Vitest applicatifs, ESLint et le build ne sont pas exécutables dans cette archive sans installation des dépendances ; ils restent à lancer dans Lovable avant déploiement.


## Passe V73 — durcissement du cache des erreurs serveur

- Toute réponse HTTP 5xx force désormais `Cache-Control: no-store`, même si un traitement précédent avait posé une politique plus permissive. Une erreur ne doit pas être conservée par un cache partagé ou navigateur.
- Ajout des directives de compatibilité `Pragma: no-cache` et `Expires: 0` uniquement pour les réponses 5xx.
- Les réponses réussies et les erreurs 4xx ne reçoivent pas ces directives supplémentaires.
- Les tests couvrent la priorité de la politique anti-cache, l'absence d'effet sur les réponses non-5xx et la conservation du statut, du texte de statut, des en-têtes métier et du corps.
- Aucun changement apporté à Stripe, au design, au logo, aux migrations, au schéma Supabase/Drizzle, aux secrets ou aux parcours de paiement.

### Vérifications V73
- Tests unitaires applicatifs et build à exécuter dans Lovable après installation des dépendances.
- Contrôle statique et tests préflight exécutés localement lors de la préparation de l'archive.


## Passe V74 — protection des caches intermédiaires sur erreurs serveur

- Les réponses HTTP 5xx portent désormais aussi `Surrogate-Control: no-store`, en complément de `Cache-Control`, `Pragma` et `Expires`. Cette directive communique explicitement la consigne aux caches de type reverse proxy/surrogate qui la prennent en charge.
- Les réponses 2xx et 4xx ne reçoivent pas cette directive supplémentaire.
- Ajout de tests ciblant plusieurs statuts 5xx, ainsi que l'absence de régression sur les réponses non serveur.
- Aucun changement apporté à Stripe, au design, au logo, aux migrations, au schéma Supabase/Drizzle, aux secrets ou aux parcours de paiement.

### Vérifications V74
- `node --test scripts/preflight.test.mjs` : exécution prévue après modification.
- `node scripts/preflight.mjs` : contrôle statique exécuté après modification.
- La suite Vitest, ESLint et le build complet restent à exécuter dans Lovable après installation des dépendances.


## Passe V75 — performances de recherche et connaissances

- Index de recherche de connaissances pré-calculé : champs normalisés et concaténés une seule fois.
- Recherche par catégorie accélérée par des groupes dédiés.
- Cache LRU de 64 recherches, borné en mémoire, avec copie des résultats pour éviter les mutations partagées.
- Tests ajoutés pour la stabilité du classement, les recherches répétées, le filtrage par catégorie et l’isolation des résultats.
- Les gains réels doivent être mesurés dans le navigateur cible ; aucun pourcentage de performance n’est revendiqué.


## Passe V76 — performances et intégrité des connaissances

- Recherche du centre de connaissances différée via `useDeferredValue` pour préserver la priorité de la saisie.
- Accès aux fiches par identifiant via une `Map` initialisée une fois.
- Tests supplémentaires sur l'unicité des identifiants, les liens des cas pratiques et la cohérence des réponses du quiz.
- Tests complets, lint et build à exécuter dans l'environnement avec dépendances installées. Aucun benchmark chiffré n'est revendiqué.


## Passe V77 — index de recherche par trigrammes et contrôle des connaissances

- Ajout d'un index inversé de trigrammes construit une seule fois à partir du texte normalisé des fiches.
- Les requêtes contenant des termes d'au moins trois caractères réduisent d'abord l'ensemble des fiches candidates ; la vérification finale conserve les règles exactes de recherche par sous-chaîne et le classement existant.
- Les requêtes courtes restent prises en charge par le parcours de catégorie, sans perte de résultats partiels.
- Ajout de tests de non-régression sur les recherches partielles, multi-termes, par catégorie et sans résultat.
- L'index est local, en lecture seule et borné par la taille du catalogue ; aucun contenu utilisateur ni donnée client n'est envoyé.
- Aucun changement apporté à Stripe, au design, au logo, aux migrations, au schéma Supabase/Drizzle, aux secrets ou aux parcours de paiement.

### Vérifications V77
- Contrôle statique et tests préflight lancés après modification.
- La suite Vitest, ESLint et le build complet doivent être exécutés dans l'environnement du projet avec ses dépendances installées ; aucun gain chiffré n'est revendiqué sans benchmark navigateur.


## Passe V78 — découpage différé du centre de connaissances professionnel (4 décembre 2026)

- Le centre de connaissances des réparateurs vérifiés (`RepairKnowledgeBase`) n'est plus importé statiquement dans `ProfessionalWorkspace`.
- Il est désormais chargé comme module asynchrone via `React.lazy` et `Suspense`. Ses gros catalogues et référentiels spécialisés (diagnostic, électricité, mathématiques appliquées, compatibilité de pièces et contrôle qualité) sont ainsi isolés du module principal de l'espace professionnel.
- Le comportement métier et le rendu du centre de connaissances restent identiques une fois le module chargé. Le fallback est uniquement destiné aux technologies d'assistance et ne change pas la présentation visuelle.
- La normalisation de recherche du centre de connaissances traite maintenant aussi les ligatures françaises `œ` et `æ` (`manœuvre` / `manoeuvre`, `cœur` / `coeur`). Les index et les requêtes utilisent la même normalisation ; un test de non-régression couvre la recherche d'une manœuvre électrique.
- Le logo, les feuilles de style, les couleurs, la mise en page, les migrations, le schéma de données, Supabase et Stripe n'ont pas été modifiés.

### Vérifications V78

- `node --test scripts/preflight.test.mjs` : 6 tests réussis, 0 échec.
- `node scripts/preflight.mjs` : 0 erreur bloquante, 7 points de préproduction à traiter.
- Les dépendances applicatives ne sont pas présentes dans l'archive extraite (`node_modules` absent). Le build Vite, TypeScript, ESLint et la suite Vitest complète n'ont donc pas été exécutés et ne sont pas certifiés dans cette passe.
- Aucun gain chiffré n'est revendiqué : le poids réel des chunks et les Core Web Vitals doivent être mesurés après build puis sur préproduction.

## Passe V86 — diagnostic enrichi par le centre de connaissances

- Le diagnostic IA sélectionne des articles pertinents à partir du problème et de la description, avec classement pondéré et limite de contexte.
- Les articles de sécurité batterie, liquide et température sont priorisés lorsqu'un signal est présent.
- Des alertes de sécurité déterministes complètent le résultat IA avant affichage et sauvegarde.
- L'effort de raisonnement passe à moyen et le budget de sortie est augmenté ; cela peut augmenter le coût ou la latence du diagnostic selon le fournisseur.
- Les règles d'accès des réparateurs, la validation Zod, les limites d'images, le contrôle de tentative et les permissions de l'historique restent en place.
- Aucun changement Supabase, migration, Stripe, secret ou déploiement n'a été effectué.


## V87 — Complétude du dossier de diagnostic
- Ajout d'un score déterministe de complétude des informations, distinct de la confiance diagnostique.
- Ajout de l'affichage du score et des champs manquants dans l'assistant IA, en français et en anglais.
- Compatibilité maintenue avec les résultats historiques grâce au champ facultatif `evidence`.
- Tests statiques dédiés ajoutés (`npm run test:v87`).

## V88 — Questions techniques de suivi

Le moteur propose désormais jusqu'à cinq questions de clarification déterministes, calculées côté serveur à partir du symptôme et des champs manquants. Elles aident le réparateur à compléter le dossier sans présenter une hypothèse comme un diagnostic confirmé. Le champ est facultatif pour préserver les diagnostics historiques. Aucun schéma Supabase, aucune règle RLS et aucun secret ne sont modifiés.

## V89 — Contrôle qualité avant restitution
- Les statuts « non applicable » exigent une justification écrite d'au moins 8 caractères.
- Tous les échecs empêchent l'état « prêt pour restitution » ; les échecs critiques sont identifiés séparément.
- Export JSON local du contrôle, sans transmission ni persistance serveur.
- Aucun changement Supabase.

## V90 — audit de fiabilité des compatibilités

- Hiérarchie de fiabilité des sources ajoutée sans présenter les catalogues indépendants ou fournisseurs comme des preuves constructeur.
- Dates invalides/futures bloquées ; preuves âgées de plus de 12 mois signalées pour nouvelle vérification.
- URL HTTPS avec identifiants intégrés et hôtes locaux refusées.
- Les recoupements non effectués et détails absents sont exposés dans l'interface et l'export JSON v2.
- Aucun changement Supabase, migration, authentification ou paiement.
- Tests statiques V90 et tests unitaires du registre ajoutés ; build complet à exécuter dans un environnement avec dépendances installées.

## V91 — 2026-12-04

Amélioration du parcours client des devis : états explicites, dates invalides traitées comme expirées, indicateurs client et jointure paiement/devis par identifiant. Aucun changement Supabase. Vérifications détaillées dans le compte-rendu V91 ; build complet et suite Vitest complète non exécutés.

## V92 — Présélection des réparateurs

- Le tableau de bord administratif propose une courte liste de profils réparateurs vérifiés pour chaque demande, à partir des spécialités déclarées, de la ville ou du département et du nombre d'interventions actives.
- Les candidats sans correspondance de spécialité ne sont pas proposés.
- Le score et ses facteurs sont affichés comme aide indicative, sans prétendre mesurer une distance ou une disponibilité réelle.
- Aucune attribution automatique n'est exécutée ; décision et vérification humaine restent obligatoires.
- La sélection des profils n'expose pas leurs coordonnées personnelles dans ce tableau.
- Aucun schéma, migration, règle RLS, authentification ou paiement Supabase modifié.
- Vérifications V92 : tests statiques Node dédiés et régressions V84 à V91 ; build complet et Vitest non exécutés (dépendances absentes).

## V93 — Suivi opérationnel des délais
- Ajout d'un tableau de bord professionnel calculant le temps passé dans chaque statut actif, les alertes au-delà de seuils internes indicatifs et une moyenne de durée de clôture lorsque les événements historiques sont complets.
- Les seuils de 24 h (attribuée), 48 h (acceptée) et 72 h (en cours) sont des repères internes, pas des SLA contractuels.
- Les relances ouvrent un brouillon e-mail ; aucun envoi automatique n'est réalisé.
- Les données sont calculées depuis les historiques déjà chargés, sans stockage ni mutation serveur.
- Les dates invalides/futures sont exclues des calculs.
- Aucun changement Supabase, migration, RLS, authentification, Stripe ou secret.
- Tests statiques V93 et tests unitaires ciblés ajoutés. Build complet et suite Vitest complète à exécuter dans un environnement avec dépendances installées.

## V94 — Fiabilité et confidentialité des avis
- Validation renforcée des avis conservés localement, déduplication par demande et contrôle de l'horodatage.
- Avertissement et blocage de l'envoi si le commentaire contient une adresse e-mail, un numéro de téléphone ou une adresse postale détectable.
- Indices de thèmes récurrents par mots-clés masqués sous trois avis et deux mentions ; ces indices ne sont pas présentés comme des constats vérifiés.
- Mention explicite de la portée locale : les avis ne sont pas transmis aux réparateurs, publiés ou synchronisés. Pas de réputation professionnelle partagée.
- Aucun changement de schéma, migration, RLS, authentification, paiement ou secret. Tests V94 dédiés ajoutés ; build complet à exécuter avec les dépendances installées.

## V95 — Fidélisation et estimation de rentabilité
- Indicateur des clients récurrents basé sur l'adresse e-mail partagée entre plusieurs demandes ; il ne certifie pas l'identité.
- Feuille locale de coûts de pièces et de main-d'œuvre pour chaque devis accepté, avec calcul de marge brute estimée uniquement lorsque les deux coûts sont renseignés.
- Charges, taxes et frais de paiement explicitement exclus du calcul. Les coûts restent dans le navigateur et ne sont ni synchronisés ni envoyés au serveur.
- Aucun changement Supabase, migration, RLS, authentification, Stripe ou secret. Tests statiques V95 ajoutés ; build complet à exécuter avec les dépendances installées.

## V96 — Stock réservé et commandes fournisseurs
- Extension de l'inventaire existant : stock physique, quantité disponible après réservations, réservations rattachées à une référence d'intervention et libération manuelle.
- Ajout d'un suivi local des commandes fournisseurs (en attente, reçue, annulée). La réception d'une commande en attente incrémente le stock ; les commandes déjà traitées sont refusées par le moteur.
- Les mouvements et éditions de stock ne peuvent pas réduire le stock physique sous le total réservé ; export JSON complet des stocks, réservations et commandes.
- Validation des quantités, du fournisseur et de la date prévisionnelle ; les dates calendaires impossibles sont rejetées.
- Limite : données conservées dans le navigateur, sans synchronisation ni envoi de commande. Aucune modification Supabase, migration, RLS, authentification, Stripe ou secret.
- Tests statiques V96 ajoutés ; build complet et suite Vitest à exécuter avec les dépendances installées.

## V97 — Planning local des rendez-vous
- Ajout d'un planificateur de créneaux dans l'espace professionnel vérifié.
- Disponibilités hebdomadaires, proposition/confirmation/annulation, validation des dates et détection des chevauchements.
- Stockage local par profil ; pas de synchronisation client ni inter-appareils.
- Aucun changement de schéma ou migration.
- Voir `CHANGELOG-V97.md` et `scripts/v97.test.mjs`.

## V98 — Réservations partagées client / réparateur
- Ajout des tables Supabase de disponibilités, fuseau horaire et rendez-vous.
- Ajout de RPC serveur protégées pour consulter le planning, enregistrer les disponibilités, demander, confirmer, refuser et annuler un rendez-vous.
- Les demandes client sont autorisées uniquement pour une intervention active liée à l'utilisateur connecté.
- Les opérations concurrentes sont sérialisées par verrou transactionnel par réparateur ; les demandes et rendez-vous confirmés occupent le créneau.
- L'espace professionnel vérifié gère les disponibilités et les demandes ; l'espace client peut demander et annuler un rendez-vous.
- RLS activée, accès direct révoqué à `anon` et `authenticated`, RPC réservées à `service_role`.
- Migration requise : `drizzle/migrations/0019_shared_appointments.sql`. Elle n'a pas été appliquée sur le Supabase réel.
- Aucun e-mail/SMS/push, aucun déploiement et aucun test de build complet ne sont revendiqués.

## V99 — 2026-12-04 — agenda hebdomadaire des rendez-vous
- Remplacement de la liste simple par une vue agenda sur sept jours, avec navigation semaine précédente/suivante.
- Ajout de filtres par statut (tous, à confirmer, confirmés, refusés, annulés).
- Les horaires restent affichés dans le fuseau configuré pour le réparateur ; les actions existantes de confirmation, refus et annulation sont conservées.
- Aucun changement de base de données, migration, RLS, authentification, Stripe ou secret.
- Tests statiques V99 et régressions V84 à V98 : 76 tests réussis.
- Build complet et suite Vitest non exécutés (dépendances absentes). La migration V98 reste à appliquer avant activation des réservations partagées en production.

## V100 — Diagnostic client enrichi

Le questionnaire guidé permet désormais de préciser l'impact concret sur l'utilisation de l'appareil et la fréquence du symptôme. Ces deux champs facultatifs sont ajoutés au résumé de diagnostic. Le parcours de devis existant, les validations et la soumission serveur restent inchangés. Aucun changement Supabase.


## V101 — Présélection des réparateurs affinée
- Le score tient compte de la catégorie, marque, panne et modèle, des spécialités déclarées, de la ville, du secteur postal à trois chiffres, du département et du volume d'interventions actives.
- La présélection reste consultative ; l'affectation demeure une action distincte et manuelle.
- Aucun calcul de distance routière/géographique ni de disponibilité en direct. Les tables V98 ne sont pas interrogées car l'application de la migration sur Supabase n'est pas confirmée.
- Aucun changement de schéma, migration, RLS, authentification, paiement ou secret.
- Tests statiques V101 ajoutés ; build complet non exécuté.

## V102 — actualités dans l'espace client

- Fil d'actualités ajouté à l'espace client : devis reçus et progression des interventions.
- Les événements d'historique sont filtrés sur les interventions du client connecté.
- Affichage limité aux 12 événements les plus récents.
- Pas d'envoi externe (e-mail/SMS/push) et pas de notification de rendez-vous dans ce fil.
- Aucun changement Supabase.

## V103 — messagerie enrichie et parcours scientifique
- Recherche locale dans les messages, copie de l'historique et réponses rapides ajoutées à la conversation existante.
- Nouveau parcours scientifique dans `/formation` couvrant physique/électricité, analogique, numérique et mathématiques appliquées, avec calculateur pédagogique de loi d'Ohm.
- Aucun ajout de pièces jointes, aucun changement de schéma serveur ou de migration.
- Tests statiques V103 : 4 contrôles dédiés ; suite historique exécutée : 91 tests réussis.
- Build complet non exécuté dans cet environnement.


## V104 — 2026-12-04
- Academy intégrée : 16 leçons (4 matières), suivi local, quiz 12 questions et 4 cas pratiques.
- Messagerie : filtres d'affichage, recherche combinée, copie de la vue filtrée et 6 réponses rapides éditables.
- Aucune migration Supabase. Progression Academy locale uniquement.
- Contrôles automatisés : voir `scripts/v104.test.mjs`. Build complet non revendiqué.

## V106 — Simulateur de diagnostic multi-appareils
- Ajout de `DeviceDiagnosticSimulator` à `/formation`.
- Scénarios guidés pour smartphones/tablettes, ordinateurs, téléviseurs, consoles et mobilité électrique.
- Résultats formulés comme hypothèses qualitatives, contrôles prudents et escalade professionnelle.
- Historique de simulation local, effaçable, non synchronisé.
- Tests statiques V106 ajoutés ; aucune modification de schéma Supabase.


## V107 — Assistant expert de réparation
- Assistant de prédiagnostic intégré à `/formation`, avec huit fiches techniques pédagogiques et recherche locale.
- Saisie du modèle, symptômes, observations, pièce envisagée et état de vérification de compatibilité.
- Export de rapport texte, copie presse-papiers et sélection de photo locale sans transfert ni interprétation automatique.
- Limites explicites : aucune consultation constructeur, aucune validation automatique de compatibilité, aucune analyse d’image IA.
- Tests statiques V107 ajoutés. Build complet non garanti ; aucun déploiement ni changement de schéma.

## Audit complémentaire V108 → V109 (4 décembre 2026)
- Défaut confirmé : `src/routes/formation.tsx` existait et était référencé dans la navigation, mais `/formation` n'était pas déclaré dans `src/routeTree.gen.ts`. La page tombait donc sur la route 404. Corrigé dans V109.
- Défaut de cohérence des tests : `scripts/v85.test.mjs` exigeait `.env.example`, absent de l'archive V108. Fichier d'exemple ajouté sans secret réel.
- Saisie française du calculateur : les champs HTML `type=number` ne garantissaient pas une saisie décimale avec virgule. Passage à `inputMode=decimal` et normalisation contrôlée côté code.
- Export TXT : révocation immédiate de l'URL Blob après `click()` remplacée par une révocation différée.
- Copie : ajout d'un repli `execCommand` et d'un message d'état accessible.
- Vérification statique uniquement : les dépendances ne sont pas présentes dans l'archive ; les commandes build/lint/Vitest nécessitent leur installation.

- Calculateur loi d’Ohm : contrôle supplémentaire de cohérence entre U, R et I lorsque les trois valeurs sont fournies.

### Résultats finaux V109
- 127 tests Node de régression exécutés : 127 réussis, 0 échec.
- 193 fichiers TypeScript/TSX transpilés pour contrôle de syntaxe : 0 erreur.
- `src/lib/repair-analysis.ts` vérifié avec TypeScript strict : réussi.
- Aucun bouton HTML natif sans attribut `type` détecté.
- Archive ZIP contrôlée : intégrité confirmée.
- Le contrôle de préproduction conserve 7 points à traiter et 0 erreur bloquante : domaine public `APP_URL`/`VITE_SITE_URL`, informations juridiques des quatre pages, et formulaire de contact direct désactivé.
- Le contrôle TypeScript complet du projet et le build Vite n'ont pas pu être lancés : les dépendances du projet (`vite/client`, `vitest/globals`, etc.) ne sont pas installées dans l'environnement d'audit. Il serait incorrect de présenter cela comme un build validé.

## Audit approfondi V109 → V110 (4 décembre 2026)

### Corrections apportées
- Ajout des scripts npm `test:v109`, `test:v110` et `test:regression` : les tests statiques V109 étaient présents mais pas exposés par `package.json`.
- Ajout d'un test Vitest de correspondance de route pour `/formation`, en complément du test existant sur `/`.
- Correction du badge textuel de version dans l'assistant expert : il affichait encore V108 dans le code V109.
- Regroupement des imports du module `repair-analysis` dans le composant expert.

### Contrôles effectués
- 131 tests Node de régression : 131 réussis, 0 échec.
- Tests V109 isolés : 4 réussis ; tests V110 isolés : 4 réussis.
- 194 fichiers TypeScript/TSX sous `src` analysés syntaxiquement : 0 erreur et 0 import relatif/alias non résolu.
- Imports relatifs et alias contrôlés ; les seules particularités d'import repérées sont les déclarations `.d.ts` et l'asset CSS `?url`, qui sont des résolutions attendues.
- `src/lib/repair-analysis.ts` passe un contrôle TypeScript strict autonome.
- Vérification des handlers serveur : les fonctions d'administration et de sécurité contrôlées appellent l'autorisation côté serveur ; les endpoints publics repérés correspondent aux parcours publics (annuaire vérifié, demande de réparation et reprise de devis par jeton).
- Recherche des usages de secrets : aucune variable secrète Supabase/Stripe préfixée `VITE_` repérée dans `src`.
- Comparaison de l'archive V108 et de V110 : aucun fichier `supabase/`, `drizzle/` ni flux Stripe n'a été modifié.
- ZIP V110 : intégrité vérifiée après création.

### Limites et points à régler avant production
- `npm install` a expiré. Par conséquent, `vite build`, `eslint` et la suite Vitest ne sont pas exécutés ; le test de routage `/formation` est ajouté mais pas encore exécuté dans Vitest.
- Le contrôle TypeScript complet est bloqué par l'absence des types `vite/client` et `vitest/globals` ; seul le module pur `repair-analysis.ts` a pu être contrôlé strictement.
- Le préflight local conserve 7 avertissements : domaine définitif (`APP_URL`, `VITE_SITE_URL`), contenu juridique incomplet dans quatre pages et formulaire de contact direct désactivé. Il signale 0 erreur.
- Les vérifications navigateur, les appels réels à Supabase/Stripe, les notifications externes et les flux de paiement ne sont pas testés ici.
- Aucun changement Supabase, migration, schéma, RLS, authentification, Stripe, clé ou secret.


## Passe V111 — vérification approfondie supplémentaire (4 décembre 2026)

### Contrôles réellement exécutés
- `node --test scripts/v*.test.mjs scripts/preflight.test.mjs` : 135 tests réussis, 0 échec.
- `npm run test:v111` : 4 tests réussis, 0 échec.
- `npm run test:preflight` : 6 tests réussis, 0 échec.
- `npm run preflight` : 0 erreur bloquante, 7 points à traiter avant production (domaine public, 4 pages juridiques, formulaire de contact direct désactivé).
- Analyse syntaxique TypeScript avec l'API du compilateur global : 193 fichiers TS/TSX, 0 erreur de syntaxe.
- Analyse de 371 imports relatifs/alias : les deux seules résolutions particulières correspondent à un fichier de déclaration `.d.cts`/`.d.ts` généré et à l'import CSS `?url`, tous deux présents et attendus ; aucun module source manquant identifié.
- Relecture ciblée des fonctions serveur d'administration, de gestion des interventions, de rendez-vous, de messagerie et de paiement : contrôles d'autorisation ou middleware d'authentification présents dans les handlers concernés.
- Les fonctions de paiement vérifient le propriétaire de l'intervention/devis et vérifient l'état Stripe côté serveur avant de marquer le paiement comme payé.
- Les fichiers du formulaire public valident les champs côté serveur et retéléchargent/inspectent les photos avant insertion.
- Recherche des variables de secrets exposées au client : aucune clé privée `SERVICE_ROLE`, `SECRET_KEY` ou `PRIVATE_KEY` préfixée `VITE_` trouvée dans `src`.

### Limites confirmées
- `npm install --ignore-scripts --no-audit --no-fund --package-lock=false --prefer-offline` a de nouveau expiré ; `node_modules` reste absent.
- `tsc --noEmit` s'arrête sur l'absence des types `vite/client` et `vitest/globals`. Le build Vite, ESLint et la suite Vitest ne sont donc pas validés.
- L'URL de prévisualisation trouvée dans le projet (`https://fixfinder-repair-network.lovable.app`) n'a pas pu être ouverte depuis cet environnement : résolution DNS indisponible. Aucun test navigateur ou test connecté à l'hébergement n'est revendiqué.
- Le formulaire public de demande reste exposé sans limitation anti-abus dédiée persistante côté serveur. Un simple limiteur mémoire local ne serait pas une protection fiable en hébergement distribué ; le correctif doit être conçu dans l'infrastructure/backend sans contourner les règles existantes.
- La migration `drizzle/migrations/0019_shared_appointments.sql` est présente dans l'archive pour les rendez-vous partagés. Son application sur le projet Supabase réel n'est pas vérifiable depuis le ZIP ; ne pas activer ce parcours en production tant que son état n'est pas confirmé.

### Périmètre
- Cette passe ajoute uniquement un fichier de tests, une commande npm et de la documentation d'audit.
- Aucun fichier `supabase/` ou `drizzle/`, aucune fonction RPC, aucune règle RLS, aucune clé, aucun secret, aucune configuration Stripe et aucun parcours de paiement n'ont été modifiés.
- Aucun déploiement n'a été effectué.

## Passe V112 — fiabilité des contrôles de préproduction (4 décembre 2026)

- Correction d'un angle mort du préflight : une page juridique absente était ignorée ; les quatre pages requises sont maintenant signalées si elles manquent.
- Ajout d'une alerte si `robots.txt` contient un `Disallow: /` global susceptible de bloquer l'exploration du site.
- Ces deux contrôles sont des avertissements en local et des erreurs en mode strict/production.
- Couverture de tests ajoutée dans `scripts/preflight.test.mjs` et `scripts/v112.test.mjs`.
- Aucun fichier Supabase/Drizzle, migration, RPC, RLS, authentification, flux Stripe ou secret modifié.

## Passe V113 — accessibilité et référencement de la page Formation (4 décembre 2026)

- Correction d'un élément HTML `<main>` imbriqué dans le `<main>` global de l'application sur `/formation` ; remplacement par un conteneur neutre.
- Ajout d'une URL canonique et des métadonnées Open Graph/Twitter cohérentes avec `siteUrl()`.
- Ajout de la page publique `/formation` au sitemap ; les espaces privés et liens de reprise restent exclus.
- Quatre tests de régression V113 ajoutés.
- Aucun changement Supabase/Drizzle, migration, RLS, authentification, flux Stripe, clé ou secret.

## Passe V114 — cohérence sitemap / routes (4 décembre 2026)

- Le préflight compare les chemins du sitemap aux routes déclarées dans `src/routeTree.gen.ts` et signale une route indexée qui n'existe pas dans l'arbre de routage.
- Le préflight contrôle la structure XML de base du sitemap et vérifie qu'il existe une balise `<loc>` pour chaque entrée `<url>`.
- Deux tests dédiés couvrent une URL sans route et un XML incomplet ; trois tests V114 couvrent l'exposition et la documentation de ces contrôles.
- Contrôles statiques uniquement : aucun appel HTTP au site publié et aucun build navigateur revendiqué.
- Aucun changement Supabase/Drizzle, migration, RLS, authentification, Stripe, clé ou secret.


## Passe V115 — formation et qualité des données locales

RepairNow Academy passe de 4 à 8 domaines, 16 à 32 leçons, 12 à 24 questions et 4 à 8 études de cas. La progression locale est normalisée (identifiants connus, déduplication, bornes numériques) et les compteurs sont calculés depuis les données. Tests V115 dédiés. Les gains de performance runtime ne sont pas chiffrés sans build/Lighthouse. Aucun fichier Supabase/Drizzle ou Stripe n'a été modifié.

Optimisation V115 de la page `/formation` : les six outils lourds passent en `React.lazy` et ne sont montés qu'à l'ouverture explicite de leur panneau. Le fallback est accessible (`role=status`). Le gain bundle réel reste à mesurer sur préproduction.

## Passe V116 — performance opérationnelle et robustesse des exports (4 décembre 2026)

- Le chronomètre et le tableau SLA n'exécutent plus de mises à jour périodiques lorsque l'onglet est masqué ; un rafraîchissement immédiat est déclenché au retour.
- Les calculs de durée restent basés sur les horodatages absolus, donc la suspension de l'intervalle ne fausse pas le temps réellement écoulé.
- Les exports CSV neutralisent les cellules susceptibles d'être interprétées comme formules par les tableurs, y compris si un marqueur est précédé d'espaces ou de caractères de contrôle.
- L'URL Blob du téléchargement est révoquée après un délai court plutôt qu'immédiatement.
- Tests statiques V116 ajoutés ; test unitaire Vitest ajouté pour les cellules CSV.
- Aucun changement à RepairNow Academy, Supabase, Drizzle, migrations, RLS, RPC, authentification, secrets ou Stripe.
- Aucun chiffre de gain de performance n'est revendiqué sans mesure navigateur. Build, ESLint, Vitest complet et Lighthouse restent à valider avec les dépendances installées.

## Passe V117 — chargement à la demande de l'espace professionnel (4 décembre 2026)

- Les modules Stock et réservations de pièces, Rentabilité fournisseurs, Outils commerciaux, Centre de connaissances, Planification et Suivi SLA sont découpés en imports `React.lazy` indépendants.
- Chaque module n'est monté et son chunk n'est demandé qu'après ouverture explicite de son panneau. Le tableau de bord, les interventions et les devis restent utilisables sans charger ces outils.
- Ajout d'un état de chargement accessible pour les chunks différés.
- L'export CSV d'activité retarde la révocation de l'URL Blob afin de ne pas couper le démarrage du téléchargement.
- Les tests V84, V93 et V97 ont été adaptés pour vérifier les nouveaux points d'entrée différés sans retirer leurs assertions métier ; trois tests V117 dédiés ajoutés.
- Résultats : 162 tests Node réussis ; préflight sans erreur bloquante et 7 avertissements connus ; analyse syntaxique de 195 fichiers TypeScript/TSX sans erreur.
- Les répertoires `supabase/` et `drizzle/` sont strictement identiques à V116. `RepairAcademy.tsx` et `routes/formation.tsx` sont inchangés.
- Le build, ESLint, Vitest complet et le profilage Lighthouse n'ont pas pu être exécutés car `node_modules` est absent dans l'environnement. Aucun gain chiffré n'est revendiqué.
