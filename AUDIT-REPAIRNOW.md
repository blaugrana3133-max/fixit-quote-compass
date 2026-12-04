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
