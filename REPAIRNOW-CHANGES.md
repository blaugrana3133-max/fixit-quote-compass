# RepairNow — améliorations de cette version

## Identité visuelle
- Logo officiel de la panthère blanche et orange intégré dans l'identité de marque.
- Palette cohérente noir graphite / anthracite / orange / blanc cassé.
- Favicon généré à partir du symbole de la panthère.
- En-tête et pied de page avec signature de marque harmonisée.
- États de focus visibles, zones tactiles confortables et respect de `prefers-reduced-motion`.

## Pages et parcours
- Page « Réparations » enrichie avec 12 familles d'appareils, recherche instantanée, pannes courantes et accès au formulaire de demande.
- Pages « À propos » et « Comment ça marche » restructurées en blocs lisibles.
- Page tarifs conservée sans inventer de frais : demande de devis gratuite et prix défini par le réparateur.
- Page contact clarifiée : elle indique explicitement que le formulaire direct n'est pas activé et oriente vers les parcours réellement disponibles.
- Pages de contenu avec une bannière commune, meilleure hiérarchie et mise en page responsive.
- Messages d'erreur et page 404 traduits en français.

## Sécurité et limites
- Le fichier `.env` n'est pas inclus dans cette archive. Les secrets doivent rester dans les variables d'environnement de l'hébergement.
- Aucun avis, réparateur, tarif ou résultat commercial fictif n'a été ajouté.
- Les fonctionnalités de compte, devis, espace réparateur, administration et base de données existantes ont été conservées sans modification volontaire de leur logique métier.

## Vérification
- Vérification de l'archive et des fichiers modifiés effectuée.
- Le build, les tests et le lint ne sont pas déclarés validés : les dépendances du projet ne sont pas installées dans cet environnement.
- Le déploiement sur Lovable n'est pas effectué par cette archive. Il faut remplacer le code du projet avec cette version puis vérifier les variables d'environnement et les parcours en préproduction.


## Améliorations complémentaires — passe suivante
- Navigation d'authentification synchronisée avec les événements de session Supabase, y compris connexion/déconnexion sans rechargement.
- Suppression du logo répété dans les bannières des pages internes : le logo reste dans l'en-tête global, ce qui évite la redondance visuelle.
- Accueil : retrait des promesses non démontrées (contrôle systématique des réparateurs, partage strict des données, suivi universel) au profit d'informations vérifiables sur le formulaire.
- Accueil : cartes de catégories dirigées vers le catalogue des réparations plutôt que vers le formulaire sans contexte.
- Accueil : ajout de blocs pratiques sur la préparation d'une demande et le caractère gratuit/sans engagement du devis.
- Contact : parcours d'aide en trois étapes et indication explicite du canal actuellement opérationnel.
- Pied de page : description recentrée sur le service réellement disponible.
- Pages 404 et erreur : rappel de la marque.
- Métadonnées de la page d'accueil reformulées sans promesse de réparateurs « vérifiés » non établie par le code examiné.


## Améliorations sans accès Supabase — passe additionnelle
- Ajout d'une checklist interactive de préparation de demande, entièrement locale au navigateur (aucune donnée transmise ni stockée côté serveur).
- Conseils de confidentialité avant envoi : ne pas transmettre de mots de passe, codes ou documents sensibles.
- Avertissement de sécurité pour batterie gonflée, fumée, odeur de brûlé, liquide et échauffement anormal.
- FAQ visible sur l'accueil avec balisage structuré FAQPage correspondant aux questions affichées.
- Correction des formulations laissant entendre que tous les réparateurs seraient déjà vérifiés ou qu'une réponse est garantie.
- Ajout du lien d'évitement clavier « Aller au contenu » et d'une zone principale identifiée.
- Ajout des métadonnées de partage social de la page d'accueil et de l'image de marque.
- Ajout d'un manifeste web et d'icônes d'application dérivées du logo officiel. Le mode hors-ligne n'est pas activé (pas de service worker).
- Ajout d'un sitemap XML et règles robots avec exclusion des espaces de connexion/privés.
- Conversion de l'image héro en WebP pour réduire le poids transféré.
- Aucun accès Supabase, aucune migration et aucune modification de données distantes nécessaires pour ces améliorations.

### Contrôles de cette passe
- Les fichiers JSON du manifeste et le XML du sitemap sont contrôlés.
- Contrôle TypeScript complet non disponible dans cet environnement : les dépendances et types Vite/Vitest ne sont pas installés.
- Le build et les tests navigateur restent à lancer dans l'environnement Lovable ou après installation locale des dépendances.

## Robustesse du formulaire — passe supplémentaire sans migration
- La restauration et la suppression du brouillon local tolèrent désormais les navigateurs qui bloquent l'accès à `localStorage` : le formulaire reste utilisable même si le stockage local est indisponible.
- L'envoi des photos utilise maintenant un `try/catch/finally` : l'indicateur de chargement revient à l'état normal même en cas d'erreur inattendue.
- Le formulaire signale explicitement les photos excédentaires, les fichiers vides et les fichiers dépassant 5 Mo.
- Aucun schéma, aucune migration, aucune table et aucune donnée Supabase n'ont été modifiés.
- Vérification du build et des tests toujours nécessaire dans l'environnement disposant des dépendances du projet.

## Améliorations sans Supabase — passe V3
- La checklist « Comment ça marche » mémorise désormais les cases cochées dans le stockage local du navigateur ; l'utilisateur peut la réinitialiser. Si le navigateur bloque le stockage, la checklist continue de fonctionner temporairement sans planter.
- Ajout de tests unitaires pour les lectures/écritures locales, y compris les cas de stockage indisponible et de données corrompues.
- Sitemap recentré sur les pages publiques utiles ; les pages légales encore signalées comme modèles ne sont plus proposées à l'indexation.
- Ajout de directives `noindex, nofollow` aux pages légales provisoires et à la connexion, et `noindex` au lien personnel de reprise de devis.
- Correction de la description SEO du formulaire de devis : elle ne promet plus des réponses ni des réparateurs vérifiés pour chaque demande.
- Aucun accès Supabase, aucune migration, aucune table et aucune donnée distante modifiés.

### Vérifications V3
- Sitemap XML et manifeste PWA valides.
- Archive source contrôlée ; aucun fichier `.env` inclus.
- Vérification syntaxique TypeScript des fichiers modifiés effectuée.
- Build complet et suite de tests non exécutés : dépendances du projet absentes de cet environnement.


## Améliorations de robustesse et d'expérience — passe V4
- Le formulaire empêche désormais les doubles soumissions, même si plusieurs clics arrivent avant le rafraîchissement de l'interface.
- La sauvegarde automatique du brouillon gère aussi les navigateurs où l'accès à `window.localStorage` lui-même déclenche une exception.
- Ajout d'une action explicite pour effacer le brouillon local, avec confirmation, et nettoyage des aperçus photo en mémoire lors de la réinitialisation.
- Ajout d'un rappel de sécurité directement à l'étape de description de panne (batterie gonflée, fumée, odeur de brûlé, liquide et chaleur anormale).
- Amélioration de l'accessibilité du sélecteur de photos avec un nom accessible explicite.
- Les détails bruts des erreurs applicatives ne sont plus écrits dans la console du navigateur par la page d'erreur globale, afin de limiter l'exposition accidentelle de données saisies.
- L'en-tête tolère maintenant un échec de récupération de session sans produire de promesse rejetée non gérée.

### Vérifications V4
- Contrôle statique de la syntaxe TypeScript/TSX effectué après modifications.
- Build, lint et tests complets non exécutés : l'installation des dépendances a expiré dans cet environnement. Ils restent à lancer dans l'environnement du projet avant déploiement.
- Aucune migration, table, donnée distante ou configuration Supabase n'a été modifiée.


## Parcours de réparation à distance — version suivante (basée sur l'archive précédente)
- Ajout d'un diagnostic guidé dans l'étape de description du devis : symptômes, ancienneté, contexte et précisions. Le résumé est inséré dans la description et reste modifiable par le client.
- Ajout d'une messagerie entre le client et le réparateur pour chaque intervention active, avec actualisation périodique.
- Ajout de la création d'un lien de visioconférence Jitsi Meet par intervention active. Le lien est généré côté serveur et réservé aux participants authentifiés ; Jitsi reste un fournisseur tiers et le lien doit être transmis uniquement à l'interlocuteur.
- Ajout du rattachement des anciennes demandes invitées à un compte client uniquement si l'adresse e-mail du compte est vérifiée et correspond à l'adresse de la demande.
- Enrichissement de l'espace client : demandes associées, interventions, conversation, devis et statut de paiement.
- Ajout du paiement Stripe Checkout pour les devis acceptés, avec vérification serveur du paiement auprès de Stripe avant d'afficher la confirmation.
- Navigation de l'en-tête : accès direct à l'espace client lorsqu'une session est ouverte.
- Ajout de la migration SQL `0018_remote_repair_portal.sql` pour la messagerie, les salles vidéo et le suivi des paiements. Les tables ne sont pas exposées directement aux rôles `anon` ou `authenticated`; les opérations passent par des fonctions SQL restreintes au rôle `service_role`.

### Configuration nécessaire avant activation en production
1. Appliquer les migrations Drizzle/Supabase jusqu'à `0018_remote_repair_portal.sql`.
2. Conserver `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` et `SUPABASE_SERVICE_ROLE_KEY` dans les secrets de l'hébergement.
3. Pour activer Stripe Checkout, ajouter `STRIPE_SECRET_KEY` côté serveur et `APP_URL` avec l'origine HTTPS exacte du site (ex. `https://votre-domaine.fr`). Sans ces deux variables, le bouton de paiement explique que le paiement en ligne n'est pas encore configuré et aucun paiement n'est simulé.
4. Activer la connexion Google/Supabase et vérifier le flux de confirmation d'adresse e-mail. Les demandes antérieures ne sont rattachées qu'après cette vérification.
5. Les appels vidéo passent par Jitsi Meet (`meet.jit.si`), service tiers. Le lien Jitsi n'est pas une authentification forte : toute personne qui le détient peut rejoindre la salle. Aucun enregistrement vidéo n'est ajouté par RepairNow.

### Vérification
- Les modifications ont été appliquées à partir de la dernière archive `repairnow-site-ameliore.zip`, et non de l'archive d'origine.
- Le build, les tests et le lint n'ont pas pu être exécutés ici : les dépendances du projet ne sont pas installées et les types `vite/client` / `vitest/globals` sont absents.
- Les fonctionnalités nécessitant une migration Supabase ou des secrets Stripe ne seront opérationnelles qu'après leur configuration dans l'environnement de déploiement.
- La politique de confidentialité a été complétée pour décrire les nouvelles fonctions, mais les champs légaux encore signalés comme à compléter doivent être finalisés avant la mise en production.


## Refonte visuelle — décembre 2026

- Intégration du logo officiel fourni (`public/repairnow-logo.webp`) sans retouche du fichier source.
- Logo affiché en entier dans l'en-tête, le pied de page et le visuel principal de l'accueil.
- Harmonisation de l'identité autour du noir graphite, du blanc et de l'orange du logo.
- Ajustements des espacements, de la navigation et des surfaces de cartes pour une présentation plus premium et responsive.
- Conservation des routes, formulaires et espaces existants.


## Passe de fiabilité complémentaire
- Le changement de langue reste fonctionnel même si le navigateur bloque `localStorage` ; la préférence n'est persistée que lorsque le stockage est disponible.
- La langue du document HTML est synchronisée lors de la restauration de la préférence.
- La page relative aux cookies décrit maintenant les données réellement conservées dans le stockage local : préférence de langue, brouillon de devis (pouvant contenir des coordonnées), checklist et références de photos. Elle distingue ce stockage local du téléversement des photos dans Supabase Storage.
- La page cookies reste non indexable et signale les vérifications juridiques et l'inventaire de production encore nécessaires.
- Build, lint et tests non validés : l'installation des dépendances a dépassé le délai disponible dans cet environnement.


## Améliorations de navigation et de visibilité — passe V5
- Les cartes de catégories transmettent maintenant la catégorie choisie au formulaire de devis : le client arrive directement à l'étape suivante au lieu de devoir refaire son choix. Les catégories non détaillées dans le catalogue sont orientées vers « Autres appareils », sans changement du schéma de données.
- Les liens de navigation indiquent désormais la page active aux technologies d'assistance et renforcent son repérage visuel dans le menu mobile.
- Le bouton de langue annonce explicitement la langue de destination aux lecteurs d'écran.
- Le lien de visioconférence ouvert dans un nouvel onglet utilise explicitement `noopener noreferrer`.
- Ajout de l'image de marque aux aperçus de partage social des principales pages publiques, sans modifier l'image ni le design du site.
- Aucun fichier Supabase, Stripe, migration, schéma, secret, configuration ou donnée distante n'a été modifié pendant cette passe.

### Vérifications V5
- Vérification syntaxique TypeScript/TSX des fichiers modifiés effectuée.
- Vérification du diff : modifications limitées aux pages publiques, à la navigation, au formulaire côté interface et au journal des changements.
- Build, lint et tests complets non exécutés : les dépendances du projet ne sont pas installées dans cet environnement.

## Passe V6 — recherche et conversion du catalogue
- Recherche du catalogue plus tolérante : accents, majuscules, ponctuation et espaces multiples sont normalisés.
- Recherche multi-termes : chaque mot saisi peut correspondre à un champ différent (ex. « batterie iPhone »).
- Ajout de synonymes utiles à la recherche (iPhone, PS5, MacBook, lave-linge, VAE, Dualtron, chargeur, etc.) sans modifier les catégories affichées ni le design.
- Texte d'aide du champ de recherche actualisé et état vide plus explicite.
- Métadonnées Open Graph et Twitter de la page Réparations complétées pour un meilleur aperçu lors du partage.
- Tests unitaires étendus à la ponctuation, aux accents, aux requêtes multi-termes et aux résultats vides.
- Aucun fichier Supabase, Stripe, migration, schéma, secret, configuration de paiement, fonction serveur ou donnée distante modifié.

### Vérifications V6
- Contrôle syntaxique TypeScript/TSX effectué sur les fichiers modifiés.
- Relecture du périmètre : seuls `src/lib/search.ts`, `src/routes/reparations.tsx`, `src/test/search.test.ts` et ce journal de changements ont été modifiés dans cette passe.
- Build, ESLint et Vitest complets non exécutés : les dépendances du projet ne sont pas installées dans cet environnement.


## Passe V4 — transparence tarifaire et aide au contact
- Refonte du contenu de la page Tarifs sans modifier sa structure visuelle générale : explication plus claire du caractère gratuit et sans engagement de la demande, de la fixation du prix par le réparateur et de la liberté de décision du client.
- Ajout d'une FAQ tarifaire accessible, repliable et cohérente avec les informations réellement disponibles.
- Ajout des données structurées FAQPage correspondant exactement aux questions affichées sur la page Tarifs.
- Amélioration des métadonnées SEO et de partage de la page Tarifs et de la page Contact.
- Clarification du message Contact : le formulaire direct n'étant pas activé, le site indique sans ambiguïté les parcours actuellement disponibles.
- Aucun changement de design, de route, de formulaire de devis, de logique métier, de base de données ou de service tiers.
- Aucun fichier Supabase ou Stripe, migration, schéma, secret, configuration ou donnée distante modifié pendant cette passe.

### Vérifications V4
- Relecture des fichiers modifiés et contrôle du périmètre des changements effectués.
- Build, lint et tests automatisés non exécutés : dépendances du projet non installées dans cet environnement.

## Passe V5 — guidage et accessibilité du formulaire
- Les erreurs de saisie des étapes se retirent maintenant dès que l'utilisateur corrige le champ concerné, au lieu de rester affichées jusqu'à la validation suivante.
- Amélioration du guidage accessible de la progression du formulaire avec une annonce explicite de l'étape courante et du nombre total d'étapes.
- Clarification du caractère obligatoire du consentement avant l'envoi de la demande.
- Mise en évidence de l'adresse e-mail sur l'écran de confirmation pour faciliter sa relecture.
- Aucun changement de design, de parcours métier, de stockage, de schéma, de table, de migration, de fonction serveur ou de configuration externe.
- Aucun fichier Supabase ou Stripe n'a été modifié.

### Vérifications V5
- Contrôle du diff et relecture des zones modifiées effectués.
- Build, lint et tests automatisés non exécutés : dépendances du projet non installées dans cet environnement.


## Passe V6 — validation renforcée des photos et brouillons
- Les extensions des photos téléversées sont maintenant déterminées à partir du type MIME accepté, et non du suffixe fourni par le nom de fichier.
- Les formats acceptés restent JPEG, PNG, WebP et HEIC ; la limite existante de 5 Mo par photo et de 5 photos est conservée.
- Les brouillons restaurés valident désormais strictement la structure des chemins de photos : UUID de dossier, UUID de fichier, extension autorisée et correspondance avec le dossier du brouillon.
- Les noms de photos vides ou anormalement longs sont rejetés lors de la restauration d'un brouillon.
- Ajout de tests unitaires couvrant les extensions MIME, les chemins incohérents et les tentatives de traversée de chemin.
- Aucun fichier, fonction, configuration, secret, schéma, migration ou donnée Supabase/Stripe n'a été modifié.

### Vérifications V6
- Modifications limitées à `src/lib/quote-draft.ts`, `src/routes/devis.tsx`, `src/test/quote-draft.test.ts` et ce journal.
- Contrôle syntaxique et tests complets à exécuter dans un environnement avec les dépendances du projet installées.


## Passe V7 — performances perçues, mobile et référencement technique
- Ajout d'une préconnexion de chargement ciblée de l'image de marque au-dessus de la ligne de flottaison sur l'accueil (preload), en complément de sa priorité de chargement élevée.
- Correction des dimensions intrinsèques de l'image principale de l'accueil : elles correspondent maintenant au fichier carré réel (768 × 768), ce qui évite une réservation d'espace incorrecte et limite le décalage de mise en page.
- Ajout de liens canoniques absolus aux principales pages publiques indexables : accueil, réparations, comment ça marche, devis, tarifs, contact et à propos.
- Chargement différé et décodage asynchrone des miniatures de photos dans le formulaire et l'assistant de diagnostic, avec dimensions réservées pour réduire les décalages de contenu.
- Sur les appareils tactiles, neutralisation de l'état de survol persistant des cartes ; le rendu au survol sur ordinateur reste inchangé.
- Activation de `viewport-fit=cover` pour une meilleure prise en charge des écrans mobiles avec zones système (encoches et indicateurs).
- Aucun changement de design, de route métier, de stockage, de base de données ou de service externe.
- Aucun fichier Supabase, Stripe, migration, schéma, secret, configuration ou donnée distante modifié pendant cette passe.

### Vérifications V7
- Vérification des URLs canoniques et des fichiers de ressources statiques effectuée.
- Validation JSON du manifeste PWA et validation XML du sitemap effectuées.
- Contrôle de syntaxe TypeScript/TSX par analyse statique légère effectué ; build, lint et tests complets non exécutés car les dépendances du projet ne sont pas installées dans cet environnement.

## Passe V8 — validation renforcée des photos du devis
- Vérification de la signature binaire des fichiers JPEG, PNG, WebP et HEIC avant leur téléversement ; le contrôle ne repose donc plus uniquement sur le type MIME déclaré par le navigateur.
- Refus explicite des fichiers dont le contenu ne correspond pas au format annoncé, avant tout appel au stockage.
- Ajout d'une annonce accessible du statut de vérification/envoi et du nombre de photos ajoutées.
- Ajout de tests unitaires couvrant les signatures valides et les faux formats.
- Aucun changement de l'API d'envoi, des chemins de stockage, des tables, migrations, fonctions ou configurations Supabase/Stripe.

### Vérifications V8
- Contrôle syntaxique des fichiers modifiés et inspection des différences effectués.
- Build, lint et tests Vitest complets non exécutés dans cet environnement (dépendances non installées).


## Passe V9 — expiration sûre des liens de reprise
- Correction d'un cas limite dans l'évaluation locale des liens de reprise de devis : une date d'expiration absente ou invalide est désormais considérée comme expirée, et non comme utilisable.
- Le comportement existant reste inchangé pour les liens valides, utilisés, révoqués ou bloqués après trop de tentatives.
- Ajout de tests unitaires pour les dates d'expiration vides et mal formées.
- Modification limitée à `src/lib/quote-draft.ts`, `src/test/quote-draft.test.ts` et ce journal. Aucun fichier d'intégration Supabase/Stripe, aucune migration, aucun schéma, aucune configuration et aucune donnée distante modifiés.

### Vérifications V9
- Relecture du diff et contrôle syntaxique statique des deux fichiers TypeScript effectués.
- Build, lint et Vitest complets à exécuter dans l'environnement du projet avec les dépendances installées.


## Durcissement applicatif — 3 décembre 2026

- Validation stricte des chemins de photos sur le serveur (UUID et extensions autorisées).
- Protection contre l'injection de formules dans les exports CSV.
- Recherche plus tolérante aux ligatures françaises (`œ`, `æ`).
- Tests unitaires ciblés ajoutés.
- Logo, design, Supabase, migrations et Stripe laissés intacts.


## V12 — 3 décembre 2026

- Ajout de `noindex, nofollow` à la route parente des espaces authentifiés.
- Recherche de l'annuaire harmonisée avec la normalisation française partagée et étendue aux spécialités.
- Résultats de recherche annoncés aux lecteurs d'écran.
- Préservation du logo, du design, de Supabase et de Stripe.


## V13 — 3 décembre 2026

- La page publique « Trouver un réparateur » possède désormais une URL canonique cohérente avec les autres pages publiques.
- Cette page est ajoutée au sitemap XML afin d'être découverte avec les autres pages indexables.
- Les directives `noindex` des espaces privés et des liens de reprise peuvent être lues par les moteurs : les blocages `Disallow` correspondants ont été retirés de `robots.txt`. Les routes protégées restent protégées par l'authentification et les contrôles applicatifs ; `robots.txt` n'est pas un mécanisme de sécurité.
- Les liens de reprise de devis précisent désormais `noindex, nofollow`.
- Aucun logo, style/CSS, fichier Supabase, migration, schéma, secret, configuration Stripe ou parcours de paiement n'a été modifié.

### Vérifications V13
- Sitemap XML parsé avec succès.
- Vérification des URLs canoniques et cohérence robots/sitemap effectuée.
- Contrôle du diff limité aux métadonnées SEO, au fichier robots et au journal des changements.
- Build, ESLint et Vitest non exécutés : dépendances du projet non installées dans cet environnement.


## Passe V14 — cache applicatif et isolation après déconnexion (3 décembre 2026)

- Configuration d'une durée de fraîcheur courte (30 secondes) et d'une durée de conservation bornée (5 minutes) pour limiter les requêtes répétées sans conserver inutilement les données en cache.
- Les requêtes disposent d'une seule nouvelle tentative en cas d'échec ; les mutations ne sont jamais relancées automatiquement afin d'éviter de répéter une action d'écriture.
- Le cache React Query est désormais vidé immédiatement lors d'une déconnexion Supabase, afin qu'un autre compte ouvert dans le même navigateur ne puisse pas retrouver des données privées conservées dans le cache mémoire.
- Le cache reste créé par instance de routeur/requête, sans cache global partagé entre requêtes SSR.
- Ajout de tests ciblés sur les réglages du cache et l'isolation des instances.
- Aucun fichier de logo, CSS/design, intégration/configuration Supabase, migration, schéma, secret, configuration Stripe ou parcours de paiement n'a été modifié.

### Vérifications V14
- Contrôle de l'archive source V13 et de son intégrité effectué avant modification.
- Diff limité au routeur, au traitement des événements d'authentification, à un test et au journal des changements.
- Build, ESLint et Vitest complets à exécuter dans l'environnement disposant des dépendances du projet.

## Passe V15 — optimisation des photos du diagnostic IA (3 décembre 2026)

- Les photos de diagnostic de plus de 900 Ko sont désormais redimensionnées côté navigateur à une dimension maximale de 1600 px et converties en WebP avec une qualité de 82 % lorsque le navigateur le permet.
- La version optimisée est utilisée uniquement si elle est effectivement plus légère que l'originale ; sinon, le fichier original est conservé.
- En cas d'indisponibilité de `createImageBitmap`, d'échec de décodage ou de conversion, le parcours existant de lecture du fichier original est conservé.
- L'ImageBitmap est libéré après traitement pour éviter de conserver inutilement des ressources graphiques.
- Le format WebP est déjà accepté par la validation serveur du diagnostic ; aucune modification de l'API, des règles d'accès, du stockage Supabase ou du traitement IA n'est nécessaire.
- Aucun logo, style/CSS, fichier Supabase, migration, secret, configuration Stripe ou parcours de paiement n'a été modifié.

### Vérifications V15
- Contrôle syntaxique TypeScript effectué sur le composant modifié.
- Archive ZIP contrôlée après création.
- Build, ESLint, Vitest et essais réels sur appareils mobiles non exécutés dans cet environnement (dépendances non installées).


## V17 — synchronisation fiable de l’état de connexion dans l’en-tête (3 décembre 2026)

- Correction d’une course entre la lecture initiale de l’utilisateur (`getUser()`) et les événements d’authentification en temps réel.
- Dès qu’un événement d’authentification est reçu, son état devient prioritaire ; une ancienne réponse de lecture initiale ne peut plus réafficher un état connecté/déconnecté obsolète.
- Le nettoyage du listener à la désinstallation du composant est conservé.
- Aucun changement de design, de CSS, de logo, d’intégration/configuration Supabase, de migration, de schéma, de secret, de Stripe ou de parcours de paiement.

### Vérifications V17
- Diff limité à `SiteHeader.tsx` et à ce journal.
- Contrôle syntaxique statique à effectuer avec les dépendances TypeScript du projet.
- Build, ESLint, Vitest et test manuel des scénarios de connexion/déconnexion à exécuter dans l’environnement du projet.


## V18 — sauvegarde immédiate du brouillon à la sortie (3 décembre 2026)

- Le formulaire de devis conserve son autosauvegarde différée habituelle pendant la saisie.
- Ajout d’une sauvegarde synchrone de secours lors de `pagehide` et lorsque l’onglet passe à l’état masqué (`visibilitychange`).
- Cette sauvegarde ferme la courte fenêtre de 400 ms pendant laquelle une navigation rapide ou un changement d’application pouvait faire perdre les dernières modifications.
- Les écouteurs sont retirés proprement lorsque le formulaire est démonté ou que ses données changent.
- Aucun changement de parcours, de texte, de CSS, de logo, d’intégration/configuration Supabase, de migration, de schéma, de secret, de Stripe ou de paiement.

### Vérifications V18
- Modification applicative limitée à `src/routes/devis.tsx` ; journal des changements mis à jour.
- Contrôle syntaxique TypeScript/TSX et build complet à exécuter dans l’environnement disposant des dépendances du projet.
- Tests Vitest, ESLint et vérification manuelle du retour après mise en arrière-plan à exécuter avant déploiement.


## V19 — fiabilisation des préférences de notification (3 décembre 2026)

- Le chargement initial des préférences est maintenant suivi : les interrupteurs restent désactivés tant que les valeurs du compte ne sont pas chargées, évitant d'écraser les préférences enregistrées avec les valeurs par défaut.
- Une erreur de lecture est signalée au lieu d'être silencieusement ignorée.
- Les modifications sont optimistes mais sérialisées : les contrôles sont temporairement désactivés pendant l'enregistrement afin que des écritures rapides ne se terminent pas dans le désordre.
- En cas d'échec d'enregistrement, les valeurs précédentes sont restaurées et une erreur accessible est affichée.
- Le chargement ne met plus à jour l'état React après le démontage du composant.
- Aucun changement de design/CSS, logo, intégration ou configuration Supabase, migration, schéma, secret, Stripe ou parcours de paiement.

### Vérifications V19
- Diff applicatif limité à `src/components/site/NotificationPreferences.tsx` ; journal des changements mis à jour.
- Contrôle de syntaxe TypeScript/TSX, intégrité ZIP et comparaison des fichiers protégés effectués.
- Build, ESLint, Vitest et essais authentifiés sur environnement réel restent à exécuter avec les dépendances et services de l'application.


## V20 — actualisation fiable des espaces client et réparateur (3 décembre 2026)

- Les données du tableau de bord partagé client/réparateur sont actualisées automatiquement toutes les 45 secondes lorsque l’onglet est visible.
- Le comportement par défaut de TanStack Query suspend les actualisations périodiques en arrière-plan, évitant des requêtes inutiles lorsque l’utilisateur a changé d’application ou d’onglet.
- Le tableau de bord est également actualisé au retour sur l’onglet et après le rétablissement de la connexion réseau.
- La même requête existante est réutilisée : aucun nouveau canal temps réel, aucune modification de l’API métier, des autorisations, des données ou des intégrations.
- Ajout d’un test ciblé vérifiant la fréquence et les déclencheurs d’actualisation.
- Aucun logo, style/CSS, fichier ou configuration Supabase, migration, schéma, secret, configuration Stripe ou parcours de paiement n’a été modifié.

### Vérifications V20
- Diff applicatif limité au paramétrage de la requête du tableau de bord partagé et à son test.
- Tests automatisés et build à exécuter avec les dépendances installées ; essais réels client/réparateur à effectuer sur l’environnement connecté avant déploiement.


## V21 — référencement sémantique des pages Réparations et Annuaire (3 décembre 2026)

- Ajout de données structurées `BreadcrumbList` sur les pages Réparations et Trouver un réparateur.
- Ajout d'une `ItemList` des 12 catégories réellement présentées dans le catalogue de réparations.
- Ajout d'un balisage `CollectionPage` descriptif sur l'annuaire, sans inventer d'adresse, de zone de desserte, d'établissement local ou de coordonnées de professionnels.
- Amélioration du titre et de la description SEO de l'annuaire pour expliciter la recherche par ville, code postal et spécialité.
- Les URL canoniques existantes sont conservées ; aucun domaine personnalisé n'a été supposé.

### Préservation et vérifications V21
- Modifications limitées à `src/routes/reparations.tsx`, `src/routes/trouver-un-reparateur.tsx` et ce journal.
- Aucun changement du logo, des styles/CSS, des fichiers d'intégration ou de configuration Supabase, des fichiers Stripe, des migrations ou des schémas.
- Les données structurées décrivent les catégories et pages existantes ; elles ne déclarent aucun faux établissement ni faux avis.
- Build, ESLint et Vitest à exécuter dans l'environnement du projet avec les dépendances installées.

## Passe V22 — durcissement des exports et des liens de reprise (3 décembre 2026)
- Les exports CSV des demandes neutralisent les formules de tableur même lorsque leur marqueur est précédé d'espaces, de tabulations, de caractères de contrôle ou d'un BOM.
- La fonction locale `isResumeLinkUsable` refuse désormais les dates d'expiration absentes ou mal formées, en cohérence avec `linkState`.
- Ajout de tests unitaires pour les cas limites de neutralisation CSV et d'expiration des liens.
- Aucun changement de design, logo, fichier Supabase, migration, schéma, secret, configuration Stripe ou parcours de paiement.

### Vérifications V22
- Contrôle du diff et relecture des fichiers modifiés effectués.
- Build, ESLint et Vitest non exécutés : l'installation des dépendances a dépassé le délai disponible dans cet environnement.


## Passe V23 — fiabilité des liens de reprise et traçabilité administrative (3 décembre 2026)
- Les erreurs Supabase pendant la lecture d’un lien de reprise ne sont plus confondues avec un lien inexistant : le parcours renvoie une erreur temporaire explicite.
- Les erreurs pendant la consommation atomique d’un lien de reprise ne sont plus présentées à tort comme un lien déjà utilisé. Le lien reste soumis à la même condition atomique d’usage unique.
- La vérification administrative d’un réparateur confirme désormais qu’une ligne a réellement été modifiée avant de poursuivre.
- Le résultat de l’écriture dans le journal d’audit est désormais contrôlé. En cas d’échec, l’interface reçoit un message précisant que la modification est enregistrée mais que sa traçabilité doit être vérifiée, afin d’éviter une répétition aveugle de l’action.
- Aucune migration, table, politique, configuration, donnée ou fonction Supabase n’a été modifiée. Aucun fichier Stripe, design, CSS ou logo n’a été modifié.

### Vérifications V23
- Relecture des deux fonctions modifiées et contrôle des changements limités à `src/lib/quote-resume.functions.ts`, `src/lib/professional.functions.ts` et ce journal.
- Build, ESLint et Vitest non exécutés à ce stade : dépendances du projet non installées dans l’environnement de travail. À valider dans l’environnement de développement avant déploiement.

## Passe V24 — validation centralisée des photos du devis (3 décembre 2026)
- Le formulaire utilise désormais une fonction de validation commune avant l’envoi des photos : type MIME autorisé, taille strictement positive et plafonnée à 5 Mo, puis signature binaire correspondant au format annoncé.
- La limite de taille est définie à un seul endroit et réutilisée dans le message d’erreur, pour éviter une divergence entre règle et interface.
- Ajout de tests unitaires couvrant le format non accepté, le fichier vide, le dépassement de taille, une taille non finie et une signature incohérente.
- Cette validation côté navigateur améliore le filtrage avant transfert ; elle ne remplace pas une validation côté stockage/serveur ni une limitation anti-abus globale, qui nécessiteraient des contrôles d’infrastructure non modifiés ici.
- Aucun changement de design/CSS, logo, Stripe, fichier/configuration/migration/schéma/politique Supabase ou intégration Supabase.

### Vérifications V24
- Diff applicatif limité à `src/lib/quote-draft.ts`, `src/routes/devis.tsx`, `src/test/quote-draft.test.ts` et ce journal.
- Vérification ZIP et comparaison des fichiers protégés avec la V23 effectuées.
- Vitest, ESLint et build non exécutés : les dépendances (`node_modules`) ne sont pas présentes dans cet environnement. À lancer avant déploiement.


## Passe V25 — validation serveur des photos jointes (3 décembre 2026)
- La validation des photos ne repose plus uniquement sur le navigateur : avant de créer une demande, le serveur relit chaque objet dans le bucket existant `repair-photos`.
- Le serveur vérifie que chaque photo existe, que sa taille est positive et inférieure ou égale à 5 Mo, et que sa signature binaire correspond à son extension autorisée (JPEG, PNG, WebP ou HEIC).
- Le schéma de demande refuse les chemins de photos dupliqués et les pièces jointes provenant de dossiers de demandes différents.
- Les demandes sans photo restent acceptées ; aucune nouvelle table, politique, migration, fonction ou configuration Supabase n'est requise.
- Cette vérification protège l'enregistrement de la demande, mais ne constitue pas une limitation globale du débit des envois ni un antivirus.
- Aucun changement de design/CSS, logo, Stripe, fichier/configuration/migration/schéma/politique Supabase ou intégration Supabase.

### Vérifications V25
- Diff applicatif limité à `src/lib/repair-requests.functions.ts`, `src/test/quote-draft.test.ts` et ce journal.
- Vérification de l'archive et comparaison des fichiers protégés avec la V24 effectuées.
- Build, ESLint et Vitest à exécuter dans un environnement disposant des dépendances ; validation réelle du stockage à effectuer sur l'environnement de préproduction avant déploiement.


## Passe V26 — suivi client des demandes et chronologie (3 décembre 2026)
- Le portail client affiche désormais un statut synthétique pour chaque demande, calculé à partir de la dernière intervention affectée lorsqu’elle existe.
- Chaque demande présente une chronologie datée fondée sur la création de la demande, l’affectation de l’intervention et les changements réellement enregistrés dans l’historique.
- Lorsqu’une demande a plusieurs interventions, l’affichage retient la plus récemment créée et n’agrège pas l’historique d’autres interventions.
- Ajout de tests couvrant les demandes non affectées, la sélection de l’intervention la plus récente et l’ordre chronologique.
- L’actualisation périodique déjà présente dans le portail est conservée. Aucun système d’e-mail n’est ajouté ou simulé : le projet ne fournit pas ici de service d’envoi client vérifiable.
- Aucun changement de design/CSS global, logo, Stripe, fichier/configuration/migration/schéma/politique Supabase ou intégration Supabase.

### Vérifications V26
- Diff applicatif limité à `src/lib/operations-rules.ts`, `src/components/site/ProfessionalWorkspace.tsx`, `src/test/operations-rules.test.ts` et ce journal.
- Build, ESLint et Vitest à exécuter avec les dépendances installées ; validation visuelle du portail client à réaliser en préproduction.


## Passe V27 — gestion groupée du centre de notifications (3 décembre 2026)
- Ajout d'une action « Tout marquer comme lu » dans le centre de notifications des réparateurs, visible uniquement lorsqu'il existe des notifications non lues.
- L'opération est réalisée côté serveur en une seule mise à jour, limitée aux notifications de l'utilisateur authentifié et uniquement aux lignes encore non lues.
- L'interface bloque les actions concurrentes pendant l'opération, affiche une erreur explicite en cas d'échec et actualise les données du portail après succès.
- Libellés et messages d'erreur ajoutés en français et en anglais.
- Il s'agit d'une amélioration du centre de notifications internes ; aucun envoi d'e-mail ou SMS n'est ajouté ni supposé.
- Aucun changement de design/CSS global, logo, Stripe, fichier/configuration/migration/schéma/politique Supabase ou intégration Supabase.

### Vérifications V27
- Modifications limitées à `src/lib/operations.functions.ts`, `src/components/site/NotificationCenter.tsx`, `src/lib/i18n.tsx` et ce journal.
- À valider avec build, ESLint, Vitest et un compte réparateur en préproduction ; ces contrôles nécessitent les dépendances et un environnement connecté.


## Passe V28 — indicateurs d'activité du réparateur (3 décembre 2026)
- Ajout dans l'espace professionnel vérifié d'un résumé des interventions qui lui sont déjà affectées : total, en cours, terminées, refusées et créées pendant le mois courant.
- Ajout d'un taux de clôture calculé comme la part des interventions terminées parmi toutes les interventions affectées. Il s'agit d'un indicateur descriptif, pas d'une mesure de chiffre d'affaires ou de rentabilité.
- Les indicateurs sont calculés à partir des données déjà chargées et déjà limitées au réparateur connecté ; aucune nouvelle requête ni donnée client supplémentaire n'est introduite.
- Les libellés sont disponibles en français et en anglais. Le bloc n'est affiché qu'aux professionnels vérifiés.
- Tests unitaires ajoutés pour les statuts, le mois courant et le cas sans intervention.
- Aucun changement de design/CSS global, logo, Stripe, fichier/configuration/migration/schéma/politique Supabase ou intégration Supabase.

### Vérifications V28
- Diff applicatif limité à `src/lib/professional-rules.ts`, `src/components/site/ProfessionalWorkspace.tsx`, `src/lib/i18n.tsx`, `src/test/professional-rules.test.ts` et ce journal.
- Build, ESLint et Vitest non exécutés : les dépendances ne sont pas installées dans cet environnement. Vérification visuelle et fonctionnelle à faire en préproduction avec un compte réparateur vérifié.

## Passe V30 — stabilisation de l'isolation des sessions
- Centralisation du traitement des événements d'authentification qui pilotent le cache React Query.
- Le cache des données privées est maintenant vidé aussi bien à la déconnexion qu'à chaque nouvelle connexion : cela évite qu'un changement direct de compte puisse momentanément réutiliser les données mises en cache pour le compte précédent.
- La mise à jour du profil continue d'invalider les requêtes sans vider inutilement tout le cache.
- Les événements d'authentification sans incidence sur l'identité (par exemple le renouvellement du jeton) restent ignorés.
- Ajout de tests unitaires couvrant la déconnexion, la connexion d'un autre compte, la mise à jour du profil et les événements ignorés.
- Modifications limitées à `src/lib/auth-cache.ts`, `src/routes/__root.tsx`, `src/test/auth-cache.test.ts` et ce journal. Aucun fichier Supabase, Stripe, migration, schéma, style global ou logo modifié.

### Vérifications V30
- Contrôle syntaxique des fichiers TypeScript/TSX modifiés et inspection des différences effectués.
- Build, ESLint et Vitest complets non exécutés : dépendances du projet non installées dans cet environnement.


## V31 — préflight de production et protocole de recette (3 décembre 2026)
- Ajout d'une commande `npm run preflight` qui vérifie la cohérence du sitemap et de `robots.txt`, l'origine canonique, les références au domaine de prévisualisation, les variables serveur indispensables en mode strict, les secrets accidentellement préfixés `VITE_` et les documents juridiques encore incomplets.
- Le mode local signale les points à compléter sans bloquer le développement ; `NODE_ENV=production` ou `REPAIRNOW_PREFLIGHT_STRICT=1` transforme les points bloquants de production en erreurs.
- Ajout de six tests autonomes exécutables avec Node (`npm run test:preflight`), sans installer les dépendances React du projet.
- Ajout de `PREPRODUCTION-CHECKLIST.md` couvrant les parcours client, réparateur, administration, photos, reprise de devis, paiement Stripe en mode test, accessibilité, confidentialité et exploitation.
- Aucun changement de design/CSS, logo, Stripe, Supabase, intégrations, migrations, schémas ou politiques.

### Vérifications V31
- `node --test scripts/preflight.test.mjs` : 6 tests réussis.
- `node scripts/preflight.mjs` : 0 erreur et plusieurs avertissements réels relevés (domaine public absent, métadonnées encore liées au domaine Lovable, documents juridiques incomplets et contact direct désactivé).
- Le contrôle strict simulé en production échoue volontairement tant que les secrets d'hébergement et les informations juridiques ne sont pas configurés.
- L'installation npm a dépassé le délai disponible ; Vitest, ESLint, TypeScript complet et build Vite n'ont donc pas pu être exécutés.


## V32 — cadrage du déploiement Lovable et du domaine

- Formalisation des informations confirmées : nom de projet communiqué « RepairNow », hébergement actuel Lovable et domaine personnalisé non encore choisi.
- Ajout de `GUIDE-DEPLOIEMENT-LOVABLE.md` : étapes de rattachement futur du domaine, cohérence des URL SEO, vérification HTTPS, variables d'environnement à configurer dans l'espace sécurisé et contrôles après déploiement.
- La raison sociale et les informations juridiques ne sont pas déduites du seul nom « RepairNow » ; les documents légaux restent à compléter avec les données réelles avant ouverture publique.
- Mise à jour de la checklist de préproduction pour refléter l'hébergement actuel et éviter d'inventer une URL définitive.
- Aucun changement de code applicatif, design/CSS, logo, Stripe, Supabase, migration, schéma ou politique.

## Passe V33 — optimisation des traitements des espaces client et réparateur

- Mise en place d'index en mémoire avec `useMemo` pour retrouver les demandes, historiques, interventions client et paiements par identifiant, au lieu de rescanner plusieurs fois les tableaux complets pendant le rendu.
- Les devis visibles côté réparateur sont filtrés à partir d'un `Set` d'identifiants d'intervention, évitant une recherche imbriquée devis × interventions.
- Les indicateurs de performance sont mémorisés tant que les données d'intervention ne changent pas.
- Le choix de l'intervention la plus récente dans le suivi client utilise maintenant un parcours linéaire plutôt qu'une copie suivie d'un tri. Le résultat conserve la même règle en cas d'égalité de date (première entrée conservée).
- Ces optimisations ne changent ni les données chargées, ni les droits, ni les appels réseau, ni le rendu visuel attendu.
- Aucun changement de design/CSS, logo, Stripe, fichier/configuration/migration/schéma/politique/intégration Supabase.

### Vérifications V33
- `node --test scripts/preflight.test.mjs` : 6 tests réussis.
- `npm run preflight` : 0 erreur ; 7 points de production à vérifier déjà identifiés dans V31/V32 (domaine, documents légaux, contact, métadonnées Lovable).
- L'installation des dépendances npm a dépassé le délai disponible. Le build Vite, ESLint, TypeScript complet et Vitest applicatif n'ont donc pas pu être exécutés ; la validation finale doit être faite dans Lovable ou dans un environnement disposant des dépendances.

## Passe V34 — réduction du trafic de messagerie en arrière-plan

- La synchronisation automatique des conversations est suspendue lorsque l'onglet RepairNow passe en arrière-plan, puis relancée immédiatement lorsque l'utilisateur revient.
- Le rafraîchissement est passé d'un intervalle fixe de 6 secondes à une programmation séquentielle de 10 secondes au premier plan : une requête lente ne peut donc plus provoquer une accumulation de requêtes simultanées.
- Les actualisations manuelles après l'envoi d'un message restent disponibles ; l'interface et le contenu des conversations ne changent pas.
- Cette optimisation réduit les appels réseau et la charge serveur lorsque plusieurs conversations sont ouvertes ou que l'utilisateur consulte un autre onglet. Le délai maximal de mise à jour automatique au premier plan est légèrement allongé.
- Aucun changement de design/CSS, logo, Stripe, fichier/configuration/migration/schéma/politique/intégration Supabase.

### Vérifications V34
- Tests autonomes de préproduction et contrôle local exécutés après modification.
- Build Vite, ESLint, TypeScript complet et tests Vitest applicatifs restent à exécuter dans Lovable ou un environnement avec les dépendances installées.
- Mesures Lighthouse réelles non disponibles dans cet environnement ; aucun score ou gain chiffré n'est revendiqué.

## Passe V35 — chargement différé des outils d'intervention

- Les composants de diagnostic assisté et de communication d'intervention sont maintenant chargés à la demande avec `React.lazy` et `Suspense`, seulement lorsque les conditions d'affichage métier sont remplies.
- Le composant de paiement de devis utilise également le chargement différé du même module de communication ; les deux imports partagent le même module téléchargé par le navigateur.
- Cette modification vise à réduire le JavaScript du chargement initial des espaces client/réparateur et à reporter les outils moins souvent utilisés.
- Aucun changement des fonctions métier, des données ou des droits. Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schémas ou politiques.

### Vérifications V35
- Tests autonomes de préproduction et contrôle local exécutés ; résultats consignés dans le compte-rendu de livraison.
- Build, ESLint, TypeScript complet et tests Vitest applicatifs non exécutés faute de dépendances installées dans l'environnement.
- Le gain de poids JavaScript et les scores Lighthouse doivent être mesurés après build/déploiement sur Lovable ; aucun gain chiffré n'est affirmé.

## V37 — diagnostic guidé plus précis pour les demandes de réparation

- Le questionnaire client propose maintenant des questions complémentaires selon les symptômes sélectionnés (alimentation, charge, écran, lenteur, chauffe, bruit ou connexion).
- Le client peut préciser les vérifications déjà tentées, son observation, ainsi qu'un message ou code d'erreur.
- Le résumé ajouté à la demande est structuré et limité à 1 800 caractères pour rester compatible avec le champ de description existant.
- Les conseils restent descriptifs : le questionnaire ne pose pas de diagnostic définitif et conserve l'avertissement de sécurité en cas de batterie gonflée, fumée, odeur de brûlé, liquide ou chaleur anormale.
- Ajout de tests unitaires couvrant les questions contextuelles, la construction du résumé et sa limite de longueur.
- Modifications applicatives limitées à `src/components/site/GuidedDiagnostic.tsx`, `src/lib/diagnostic-intake.ts` et `src/test/diagnostic-intake.test.ts`, avec ce journal. Aucun changement de design/CSS global, logo, Stripe, fichier/configuration/migration/schéma/politique/intégration Supabase.

### Vérifications V37
- `node --test scripts/preflight.test.mjs` : 6 tests réussis.
- `node scripts/preflight.mjs` : 0 erreur et 7 points de production à vérifier, déjà identifiés dans les versions précédentes.
- Le module TypeScript de résumé a été compilé isolément avec `tsc` et trois contrôles directs ont réussi (structure du résumé, exclusivité de « aucune manipulation », limite de longueur).
- Vitest applicatif complet, ESLint, vérification TypeScript complète et build Vite restent à exécuter dans Lovable ou un environnement avec les dépendances installées.
- Aucun gain de diagnostic automatique ou de précision technique n'est revendiqué : l'amélioration porte sur la qualité des informations transmises au réparateur.

## V38 — compte rendu de réparation destiné au client

- Ajout d'un outil réservé aux profils réparateurs vérifiés pour préparer un compte rendu à partir des informations de la demande et de l'historique déjà visibles dans l'espace professionnel.
- Le professionnel renseigne le diagnostic, les travaux réalisés, les pièces, les tests et les recommandations ; le document rassemble aussi le client, l'appareil, la panne, le statut et les étapes d'historique disponibles.
- Aperçu modifiable, copie, téléchargement en texte brut et préparation facultative d'un e-mail via le logiciel de messagerie de l'utilisateur.
- Le compte rendu est généré localement : aucun nouveau stockage, envoi automatique, table, colonne, RPC ou appel Supabase n'est ajouté. Le professionnel reste responsable de la relecture et de la transmission.
- Prise en charge des libellés français et anglais et ajout de tests unitaires sur le contenu, les retours à la ligne et les champs facultatifs.
- Aucun changement de design/CSS global, logo, Stripe, configuration/intégration/migration/schéma/politique Supabase.

### Vérifications V38
- Tests autonomes de préproduction et préflight local exécutés après modification.
- Build complet, ESLint et suite Vitest complète à confirmer dans Lovable / environnement avec dépendances installées.


## V39 — Gestion locale du stock de pièces
- Ajout d’un inventaire dans l’espace réparateur vérifié : références, quantités, seuils minimum, prix indicatifs, mouvements de stock et export CSV.
- Alertes visuelles lorsque le stock atteint le seuil minimum.
- Validation des quantités et protection contre les stocks négatifs ; neutralisation des formules CSV à l’export.
- Stockage strictement local au navigateur, par adresse e-mail professionnelle : aucune synchronisation multi-appareil. Voir `GUIDE-STOCK-PIECES.md`.
- Aucun changement de Supabase, Stripe, styles globaux ou logo.

## V40 — diagnostic contextualisé, suivi, indicateurs et fidélisation locale

- Diagnostic guidé : ajout de conseils de prudence conditionnels aux symptômes choisis et d'un avertissement spécifique lorsqu'un contact avec un liquide est déclaré. Le contenu reste informatif et ne remplace pas l'examen d'un réparateur.
- Suivi client : ajout d'une progression en étapes, d'un historique daté et de la date de dernière mise à jour. Le portail conserve l'actualisation périodique existante (45 secondes) et le rafraîchissement au retour sur l'onglet.
- Statistiques réparateur : ajout du taux d'acceptation des devis, du nombre de devis refusés/en attente et du montant des devis dont le paiement est marqué comme confirmé. Les calculs utilisent uniquement les devis et paiements déjà retournés pour le professionnel connecté ; aucun montant n'est déduit d'un devis non payé.
- Avis client : après clôture d'une réparation, le client peut noter son expérience de 1 à 5 étoiles et laisser un commentaire facultatif. Un seul avis est conservé par demande dans le stockage local du navigateur.
- Fidélisation : attribution indicative de 10 points par avis envoyé, avec nombre d'avis et note moyenne. Ces points sont locaux à l'appareil, non transférables, sans valeur monétaire et sans mécanisme d'utilisation/réduction associé.
- Le composant filtre les avis affichés selon les identifiants des demandes du compte client actuellement connecté. Aucune donnée d'avis n'est envoyée au serveur ni rendue publique.
- Tests unitaires ajoutés pour la validation/agrégation des avis, la déduplication par demande et les indicateurs de devis/paiements.
- Fichiers applicatifs modifiés : `GuidedDiagnostic.tsx`, `ProfessionalWorkspace.tsx`, `ClientFeedback.tsx`, `professional-rules.ts`, `customer-loyalty.ts` et deux fichiers de tests. Aucun fichier Supabase, Stripe, logo ou style global n'a été modifié.

### Vérifications V40
- `npm run test:preflight` : 6 tests réussis.
- `npm run preflight` : 0 erreur, 7 points à vérifier avant production (domaine, informations légales, formulaire de contact et métadonnées du domaine de prévisualisation ; déjà documentés).
- Transpilation syntaxique TypeScript/TSX : 143 fichiers inspectés, 0 diagnostic syntaxique.
- `tsc --noEmit` complet non exécutable : les types `vite/client` et `vitest/globals` sont absents car les dépendances ne sont pas installées.
- Build Vite, ESLint et tests Vitest applicatifs complets restent à exécuter dans Lovable avec les dépendances du projet. Aucun test de bout en bout n'a été réalisé sur un compte distant.

## V41 — Centre de connaissances réparation
- Ajout d'un centre de connaissances hors ligne réservé aux profils réparateurs vérifiés.
- 13 fiches pratiques : triage, alimentation, charge, écran, liquide, batterie, thermique, logiciel, connectivité, audio/caméra, confidentialité, contrôle qualité et devis.
- Recherche accent-insensible et filtres par catégorie.
- Chaque fiche distingue questions, contrôles non destructifs, conditions d'arrêt et informations à consigner.
- Ajout d’une auto-évaluation de 6 questions avec correction et explications ; score non certifiant, non sauvegardé.
- Ajout d'avertissements explicites : base pédagogique générale, documentation officielle du modèle et règles de sécurité prioritaires.
- Aucun appel réseau, stockage client, modification Supabase, Stripe, CSS ou logo.

## V42 — apprentissage technique avancé et mises en situation
- Extension du centre de connaissances avec 8 fiches complémentaires : pannes intermittentes, prévention ESD, compatibilité/traçabilité des pièces, connecteurs et nappes, biométrie/calibration, isolation des pannes réseau, étanchéité après intervention, preuves et niveau de confiance du diagnostic.
- Chaque fiche conserve la même structure pédagogique : questions à poser, contrôles recommandés, conditions d'arrêt/escalade et éléments à consigner.
- Le quiz passe de 6 à 12 questions et couvre désormais les pannes intermittentes, la compatibilité des pièces, les protections ESD, l'étanchéité, les fonctions biométriques et la formulation du niveau de certitude.
- Ajout de 5 mises en situation interactives avec correction et explications : charge absente, écran noir, appareil mouillé, panne intermittente et contrôle final.
- Les scénarios sont volontairement généraux : aucune valeur électrique, température, procédure de démontage ou compatibilité propre à un modèle n'est inventée. La documentation officielle du modèle exact reste prioritaire.
- Les scores restent temporaires dans l'interface et ne sont ni sauvegardés dans le compte ni présentés comme une certification.
- Aucun appel réseau, stockage, modification de Supabase, Stripe, styles globaux ou logo.

### Vérifications V42
- `npm run test:preflight` : 6 tests réussis.
- Contrôle syntaxique TypeScript/TSX avec le compilateur TypeScript disponible : à confirmer après génération de l'archive.
- Vitest applicatif, ESLint et build complet non exécutés : dépendances du projet absentes de cet environnement.

## V43 — assistant de pré-diagnostic expert
- Ajout d'un assistant local à règles transparentes dans le centre de connaissances, couvrant six familles : charge, affichage, batterie/chauffe, exposition aux liquides, réseau et panne intermittente.
- L'utilisateur sélectionne les faits observés ; les hypothèses sont classées selon les indices correspondants, avec un niveau de piste explicite et des contrôles suivants adaptés.
- Aucun diagnostic n'est déclaré certain : si aucun indice ne discrimine les hypothèses, le résultat reste ouvert.
- Détection de signaux de prudence (batterie gonflée, exposition récente à un liquide, résidus/corrosion) et rappel d'interrompre les essais concernés.
- Traitement entièrement local : aucune photo, aucun appel réseau, aucune donnée transmise ni sauvegardée.
- Tests ajoutés pour les familles couvertes, le classement, le cas sans indice, les critères de prudence et les scénarios inconnus.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégration.

### Vérifications V43
- `node --test scripts/preflight.test.mjs` : 6 tests réussis.
- `node scripts/preflight.mjs` : 0 erreur, 7 points préproduction à traiter (domaine final, mentions légales/confidentialité/CGU/cookies, formulaire de contact désactivé et métadonnées de prévisualisation).
- Transpilation syntaxique des 3 fichiers V43 modifiés : aucune erreur.
- Tests fonctionnels directs du moteur de règles : 6 contrôles réussis (six familles, classement, résultat ouvert, critères de prudence et scénario inconnu).
- Fichiers protégés comparés à V42 et inchangés : styles globaux, logo, images de marque, répertoire Supabase, intégration Supabase et migrations.
- Dépendances absentes : suite Vitest applicative, ESLint et build Vite complets non exécutés. Aucun test de bout en bout sur l'environnement Lovable n'a été réalisé.

## V44 — référence technique et documentation par modèle exact
- Ajout d'une fiche locale pour relever marque, nom du modèle, code modèle exact, variante/région et révision/date du manuel consulté.
- Ajout de liens vers les portails officiels Apple Self Service Repair, Samsung Self-repair France et Google Pixel Repair Manuals. Les limites de disponibilité selon les modèles sont affichées ; aucun manuel ou détail technique n'est inventé.
- Ajout d'une liste de vérification couvrant l'identification exacte, la région, la portée du manuel, la compatibilité des pièces, les outils et les opérations post-réparation.
- Les champs et cases restent en mémoire de page uniquement, ne sont pas transmis ni sauvegardés ; rappel de ne pas saisir IMEI, numéro de série ou donnée personnelle.
- Ajout de tests sur les ressources officielles, la checklist et la validation HTTPS/domaine fabricant.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégration.

### Sources officielles consultées pour V44
- Apple Self Service Repair : https://support.apple.com/fr-fr/self-service-repair
- Samsung Self-repair France : https://www.samsung.com/fr/support/self-repair/
- Google Pixel — réparer son appareil et manuels : https://support.google.com/pixelphone/answer/14257407?hl=fr

## V45 — vérification documentée de compatibilité des pièces
- Ajout d'un vérificateur de fiche de compatibilité par appareil et pièce : marque, modèle, code modèle exact, variante, type de pièce, référence fabricant/SKU, fournisseur, URL HTTPS et niveau de preuve observé.
- Les résultats distinguent fiche incomplète, correspondance sur code exact à recouper, confirmation fournisseur déclarée à recouper, simple correspondance de nom non vérifiée, code absent et incompatibilité signalée.
- Aucun statut n'affirme une compatibilité garantie. Les contrôles de variante, révision, connecteur, dimensions et fonctions conservées restent obligatoires avant commande ou montage.
- Ajout de liens vers les ressources de vérification iFixit et Partsivo. Les catalogues indépendants et fiches vendeurs sont présentés comme des sources à recouper, non comme une vérité fabricant exhaustive.
- Traitement local uniquement : aucun appel API, aucune synchronisation, aucun enregistrement des références de pièces et aucun ajout de données fournisseur.
- Ajout de tests sur les états de preuve, les informations manquantes et les URL HTTPS.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégration.

### Sources consultées pour V45
- iFixit — vérification de compatibilité : https://www.ifixit.com/Info/Part_Verification
- Partsivo — catalogue de compatibilité : https://partsivo.com/compatibility
- iFixit — pièces pour téléphones : https://www.ifixit.com/en-eu/Parts/Phone

## V46 — Parcours de contrôle qualité avant restitution

- Ajout d'une grille interactive de 16 contrôles post-réparation, regroupés par domaine fonctionnel.
- Distinction explicite entre conforme, non conforme, non applicable et à vérifier.
- Signalement des échecs critiques et blocage de l'indicateur de restitution tant qu'un contrôle reste en attente ou en échec.
- Rappels sur la sécurité batterie/charge, l'étanchéité, les données personnelles, la traçabilité des pièces et les limites de test.
- Ajout de tests unitaires sur le calcul des statuts et les conditions de validation.
- Grille temporaire locale : aucune sauvegarde, transmission, modification Supabase ou intégration externe.

## V47 — triage de sécurité des batteries lithium-ion

- Ajout d'un triage interactif local des signes de détérioration : gonflement/déformation, perforation/choc, fuite, odeur suspecte, échauffement anormal et décharge inhabituelle.
- Ajout d'un niveau d'urgence prioritaire pour fumée/flamme et sifflement/crépitement/projections, avec consigne d'éloignement, évacuation et appel des secours depuis un endroit sûr.
- Pour une batterie suspecte : rappel d'arrêter la réparation et toute tentative de charge, de ne pas poursuivre la manipulation et de suivre la procédure écrite de l'atelier avec du personnel formé.
- Le résultat « aucun signe sélectionné » précise explicitement qu'il ne prouve pas la sécurité de la batterie.
- Ajout d'un guide atelier V47 et de liens vers les ressources de prévention INRS ED 6475, ED 6476 et les consignes incendie.
- Ajout de tests sur les états normaux, batterie endommagée, urgence et entrées inconnues.
- Outil local temporaire : aucune sauvegarde, transmission, API ou intégration externe.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégration.

## V48 — connaissances techniques et optimisation

- Ajout de fiches approfondies sur le diagnostic de charge USB-C et les fonctions caméra/audio, avec précautions de sécurité et de confidentialité.
- Index de recherche pré-normalisé et classement par pertinence pour éviter de reconstruire le corpus à chaque frappe.
- Pré-groupement de la grille de contrôle qualité pour limiter les calculs répétés au rendu.
- Tests ajoutés pour la pertinence, les nouveaux contenus et l'intégrité des groupes.
- Aucun changement de design/CSS, logo, Stripe ou Supabase ; aucun nouvel appel réseau ou stockage.


## V49 — approfondissement des connaissances et formation atelier

- Ajout de trois fiches techniques structurées : recharge sans fil (Qi/Qi2 selon prise en charge documentée), GPS/localisation et capteurs, sauvegarde/transfert des données avant réparation.
- Chaque fiche détaille les questions de triage, les vérifications non destructives, les critères d'arrêt et les éléments à consigner.
- Renforcement des précautions : arrêt en cas d'échauffement anormal, tests de localisation limités et consentis, aucune collecte d'identifiants, aucune opération destructive sans accord explicite et sauvegarde vérifiée par le client.
- Ajout de trois questions d'auto-évaluation et de deux cas pratiques liés aux nouvelles fiches.
- Extension des tests de contenu, de recherche, de liens entre cas pratiques et articles, et de sécurité des consignes.
- Contenu générique : les spécifications et procédures du fabricant pour le modèle exact restent prioritaires. Aucun conseil de réparation carte à carte non documenté ni aucune garantie de récupération de données.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma, intégrations, réseau ou stockage.

## V50 — Extension du pré-diagnostic caméra et audio

- Ajout de scénarios de triage pour caméra (image noire, floue, mise au point, dommage optique, défaut après choc) et audio (routage Bluetooth, émission/réception, grille, défaut après intervention).
- Les pistes restent explicitement indicatives ; les contrôles proposés privilégient les vérifications externes et réversibles.
- Extension du garde-fou de triage aux signes génériques de fumée, échauffement anormal et batterie endommagée.
- Ajout de tests ciblés et du guide `GUIDE-DIAGNOSTIC-EXPERT-V50.md`.
- Aucun appel réseau, aucune persistance, aucune modification du design, du logo, de Stripe ou de Supabase.

## V51 — approfondissement du pré-diagnostic démarrage et tactile

- Ajout d'un scénario « ne démarre pas / redémarre en boucle » : logo en boucle, écran de récupération, signes de vie avec écran noir, défaut après mise à jour/choc, absence de réaction, exposition au liquide, chaleur anormale et batterie gonflée.
- Ajout d'un scénario « tactile imprécis / touches fantômes » : zones mortes, touches fantômes, défaut pendant la charge, apparition après remplacement d'écran, accessoires et dommage physique.
- Ajout de pistes distinctes pour démarrage logiciel, alimentation/batterie, affichage, dalle tactile, accessoires et alimentation pendant la charge.
- Renforcement des garde-fous : aucun effacement sans sauvegarde vérifiée et consentement explicite ; arrêt des essais en présence de liquide, gonflement ou chaleur anormale.
- Ajout de tests ciblés sur le classement des hypothèses, les contrôles de préservation des données et les critères d'arrêt.
- Ajout du guide `GUIDE-DIAGNOSTIC-EXPERT-V51.md`.
- Fonctionnement local uniquement : aucun appel réseau, aucune persistance et aucune transmission de données.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégration.


## V52 — diagnostic guidé approfondi de la connectivité

- Le questionnaire guidé distingue désormais cinq familles : Wi-Fi, Bluetooth, réseau mobile/appels, GPS/localisation et plusieurs connexions.
- Affichage contextuel de contrôles non destructifs adaptés à la technologie choisie : comparaison réseau/accessoire, séparation des symptômes (appels/SMS/données), vérification des autorisations et distinction entre détection, association et stabilité.
- Le résumé transmis à la description de panne inclut la technologie concernée uniquement si le symptôme « Problème de connexion » est toujours sélectionné.
- Renforcement de la confidentialité : ne pas demander de mot de passe, code à usage unique, identifiant opérateur, coordonnées précises ou historique de déplacement. Pas de suppression SIM/eSIM ni de réinitialisation réseau sans accord explicite.
- Ajout de tests sur les cinq familles, les consignes de confidentialité et l'inclusion du choix dans le résumé.
- Aucun appel réseau, aucune persistance, aucune intégration externe. Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégrations.

## V53 — expertise de triage après infiltration de liquide

- Ajout d'une fiche avancée pour structurer l'évaluation après exposition à un liquide : chronologie, nature du liquide, état d'alimentation, symptômes différés, constats et priorités de préservation des données.
- Renforcement des limites de sécurité : aucune réalimentation ou tentative de démarrage, aucun séchage improvisé, aucun grattage ou solvant non documenté ; escalade en présence d'un risque batterie.
- Distinction explicite entre déclarations du client, constats observés, indicateurs d'exposition et étendue réelle des dommages, qui ne peut être déduite d'un seul indice.
- Ajout d'une question de formation, d'un cas pratique et de tests sur la recherche, les critères d'arrêt et le lien pédagogique.
- Ajout du guide `GUIDE-INFILTRATION-LIQUIDE-V53.md`.
- Fonctionnement local et documentaire uniquement : aucun appel réseau, aucune persistance et aucune intégration externe.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégrations.

## V54 — diagnostic approfondi des écrans OLED et LCD

- Ajout d'une fiche technique distinguant les symptômes d'affichage, les défauts de rétroéclairage LCD et les phénomènes de rétention/marquage OLED, sans prétendre diagnostiquer la cause sur un seul indice.
- Ajout d'une méthode de tests comparatifs brefs, avec identification préalable de la technologie de dalle et référence exacte.
- Renforcement des limites : pas d'image fixe prolongée, de luminosité extrême, de pression, de pliage ou de chauffe ; arrêt en cas de châssis déformé ou de suspicion de batterie gonflée.
- Ajout d'une question d'auto-évaluation, d'un cas pratique et de tests de recherche, de sécurité et de lien entre fiche et cas.
- Ajout du guide `GUIDE-DIAGNOSTIC-ECRANS-OLED-LCD-V54.md`.
- Fonctionnement documentaire et local : aucun appel réseau, aucune persistance ou intégration externe.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégrations.

## V55 — Encyclopédie atelier électricité TBT / BT / HT
- Extension du centre de connaissances avec une catégorie dédiée à l'électricité, incluant 19 fiches spécialisées : fondamentaux, sécurité et habilitations France, installations BT, systèmes HT, consignation/VAT, instrumentation, terre et protections, électronique de puissance et condensateurs, photovoltaïque, véhicules électriques/hybrides, moteurs et automatismes, ASI/groupes/batteries stationnaires/foudre, arc électrique et urgences, qualité de l'énergie, HVDC, ferroviaire, maritime/portuaire, data centers et locaux médicaux.
- Ajout de 9 questions d'auto-évaluation et 8 cas professionnels électriques reliés à leurs fiches.
- Ajout d'un avertissement visible dans le centre : les connaissances RepairNow ne valent ni habilitation, ni autorisation d'accès, ni compétence pratique.
- Ajout d'un guide de référence détaillé et de liens INRS officiels.
- Contenus conçus pour comprendre, reconnaître, documenter et escalader ; aucune procédure de travaux sous tension, manœuvre HT, intervention sur batterie de traction, chaîne PV ou décharge improvisée de condensateur.
- Aucune modification du design global, CSS, logo, Stripe, Supabase, migrations ou intégrations.


## V56 — encyclopédie électrique avancée et domaines spécialisés

- Extension modulaire de la base de connaissances avec 22 nouveaux domaines : coordination des protections, qualité de l'énergie, CEM, foudre, ATEX, éolien, hydrogène, nucléaire, micro-réseaux, supraconductivité/énergie pulsée, ascenseurs, mines/tunnels, aéronautique, GTB/GTC, SCADA/OT, terres, SSI, thermographie, câbles, ESD industriel, SiC/GaN et études de réseaux.
- Ajout de 12 questions de formation et 8 cas pratiques reliés à leurs fiches.
- Ajout de tests de couverture, de recherche accent-insensible, de liens entre cas et articles et de présence des critères d'arrêt.
- Les fiches restent pédagogiques : aucune procédure de travail sous tension, manœuvre HT, intervention ATEX, intervention nucléaire/aéronautique, modification de protection, essai intrusif OT ou opération sur système critique.
- Ajout du guide `GUIDE-ELECTRICITE-EXPERT-V56.md` et de références institutionnelles INRS, RTE et ANSSI.
- Fonctionnement local et documentaire : aucun appel réseau, aucune persistance, aucune intégration externe.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégrations.

## V57 — ingénierie électrique industrielle et infrastructures critiques
- Ajout de 20 fiches spécialisées : architecture des postes HT/MT/BT, transformateurs de puissance, appareillage, relais de protection, alternateurs, stockage BESS, recharge VE, ASI/UPS, sécurité fonctionnelle SIL, instrumentation, énergie réactive, décharges partielles, risque d'arc, schémas de terre TT/TN/IT, variateurs, SSI, alimentation à quai, cuivre/fibre/PoE, efficacité énergétique et stratégies de maintenance.
- Ajout de 12 questions d'auto-évaluation et 8 cas pratiques reliés à leurs fiches.
- Renforcement du raisonnement de diagnostic : séparation capteur/transmission/affichage, prise en compte des dépendances de redondance, gestion des événements de protection et validation documentaire.
- Les contenus restent pédagogiques et non opératoires : aucune manœuvre HT/MT, intervention sur BESS, modification de relais, bypass de sécurité ou opération sur système critique.
- Ajout du guide `GUIDE-ELECTRICITE-INGENIERIE-V57.md`.
- Fonctionnement local et documentaire uniquement : aucune nouvelle persistance, intégration ou transmission de données.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégrations.

## V58 — encyclopédie mathématique multidisciplinaire
- Ajout d'une catégorie « Mathématiques — fondamentales à avancées » dans le centre de connaissances, avec 49 fiches couvrant logique/preuves, arithmétique, algèbre, analyse, calcul intégral et différentiel, EDO/EDP, probabilités, statistiques, géométrie, topologie, analyse fonctionnelle, théorie de la mesure, théorie des nombres, cryptographie, information, graphes, optimisation, signaux, automatique, physique, relativité, quantique, IA, chaos, théorie des jeux et mathématiques financières, problèmes du millénaire, théorie des ensembles, théorie des catégories, géométrie algébrique, groupes de Lie, processus stochastiques, mécanique des fluides, transport optimal, matrices aléatoires, courbes elliptiques, formes modulaires et nombres p-adiques.
- Ajout de 12 questions d'auto-évaluation et 8 cas pratiques mathématiques reliés aux fiches.
- Ajout d'une bibliothèque locale de calculs purs et validés : PGCD/PPCM, nombres premiers, factorisation, statistiques descriptives, opérations vectorielles et matricielles, déterminant 2×2, dichotomie et régression linéaire.
- Ajout de tests de couverture, de recherche, d'identifiants uniques, de liens quiz/cas et de validation des fonctions numériques.
- Les contenus distinguent démonstration, conjecture, approximation et hypothèses de modèle ; aucune prétention à résoudre les problèmes ouverts.
- Aucun appel réseau, aucune nouvelle persistance ni intégration externe.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégrations.


## V59 — Mathématiques avancées
- Ajout de 20 domaines avancés : mesure, analyse fonctionnelle, variations, EDP/Sobolev, géométrie différentielle, topologie algébrique, algèbre homologique, représentations, combinatoire, graphes, codes, information, calcul stochastique, causalité, Bayésien, calcul scientifique, dualité convexe, ergodicité, information quantique, catégories et preuves formelles.
- Ajout de 12 questions de validation et 8 cas pratiques.
- Ajout du guide GUIDE-MATHEMATIQUES-AVANCEES-V59.md.
- Aucun changement CSS, logo, Stripe, Supabase ou migrations.
- Ajout de tests dédiés à l’unicité des identifiants, à la couverture des articles et à la cohérence des quiz/cas mathématiques.

## V60 — laboratoire mathématique approfondi et calcul scientifique
- Ajout de 28 fiches spécialisées : théorie analytique et algébrique des nombres, équations diophantiennes, combinatoire additive, analyse harmonique, ondelettes, analyse microlocale, formes différentielles, géométries symplectique et de contact, théorie K, algèbres d'opérateurs, géométrie non commutative, théorie des modèles, calculabilité et preuve, théorie descriptive des ensembles, géométrie tropicale, singularités, nœuds, homologie persistante, commande optimale, théorie des jeux, optimisation robuste, problèmes inverses, algèbre linéaire numérique, différentiation automatique, géométrie de l'information et calcul fractionnaire.
- Ajout de 12 questions d'auto-évaluation et 8 cas pratiques mathématiques, chacun relié à une fiche.
- Extension du moteur de calcul local : intégration composite de Simpson, dérivée centrée numérique, méthode de Newton avec indicateur de convergence, évaluation polynomiale par Horner, résolution de systèmes linéaires par pivot partiel et transposition de matrices.
- Les méthodes numériques explicitent leurs hypothèses et limites : convergence de Newton non garantie, dérivées et intégrales approchées, singularité/conditionnement des systèmes et erreurs d'arrondi.
- Ajout de tests de couverture, d'identifiants uniques, de références d'articles et de cas, de réponses de quiz et de fonctions numériques.
- Ajout du guide `GUIDE-MATHEMATIQUES-MONSTRUEUSES-V60.md`.
- Fonctionnement local et documentaire uniquement : aucune nouvelle persistance, aucun appel réseau, aucune intégration externe.
- Aucun changement de design/CSS, logo, Stripe, Supabase, migrations, schéma ou intégrations.

## V61 — Encyclopédie électrique monstrueuse

- Ajout de 34 fiches électriques avancées : électronique de puissance SiC/GaN, HVDC, FACTS, coordination de l'isolement, câbles HT, mise à la terre, décharges partielles, diélectriques, machines synchrones/PMSM, alternateurs, arc électrique, réseaux DC, traction ferroviaire, aéronautique, propulsion navale, V2G, PV, éolien, BESS, hydrogène, supraconductivité, fusion/plasma, transfert sans fil, smart grids, grid-forming, jumeaux numériques/IA, cybersécurité OT, SIL, protections numériques, marchés réseau, simulation EMT, qualité de l'énergie avancée et fiabilité.
- Ajout de 15 questions d'évaluation et 10 cas pratiques reliés aux nouveaux domaines.
- Ajout du guide `GUIDE-ELECTRICITE-MONSTRUEUSE-V61.md`.
- Les ajouts restent dans le référentiel de connaissances existant ; aucune modification d'interface, de CSS, de logo, de Stripe ou de Supabase.

## V62 — Catalogue exhaustif des familles d'appareils

- Audit de la V61 : le catalogue partagé et la page Réparations ne présentaient que 12 catégories génériques ; plusieurs appareils de la liste utilisateur étaient absents ou seulement noyés dans « autres appareils ».
- Extension du catalogue partagé à 36 catégories à slugs uniques, avec marques et mots-clés couvrant l'ensemble des familles demandées : électronique grand public, multimédia, informatique, mobilité électrique, électroménager, domotique, soin/santé, jardin et bricolage.
- La page `/reparations` exploite désormais le catalogue partagé et conserve sa présentation ; la recherche trouve les noms précis des appareils et renvoie vers le bon formulaire.
- Le formulaire de devis et la validation serveur utilisent déjà ce même catalogue partagé : les nouvelles catégories sont donc sélectionnables et acceptées à la soumission.
- Ajout de tests de couverture des appareils et d'unicité des slugs.
- Limite explicitée : présence dans le catalogue ne garantit ni disponibilité d'un réparateur, ni disponibilité de pièces, ni compétence/habilitation pour chaque modèle.
- CSS, logo, Stripe et Supabase non modifiés.

## V63 — Référentiel marques et pièces
- Extension des marques référencées dans les 36 catégories d'appareils ; annuaire consolidé des fabricants et écosystèmes.
- Ajout des informations de marque disponibles : pays d'origine connu, catégories couvertes, familles d'appareils et aide à l'identification du code modèle.
- Ajout de 540 types/familles de pièces sur 35 catégories, avec règles de compatibilité et notes de sécurité.
- Formulaire de devis enrichi : repères marque et familles de pièces indicatives selon la catégorie choisie.
- Ajout de sources de recherche publiques et d'un guide de limites/qualité des données.
- Aucune compatibilité de pièce n'est inventée : les références OEM, modèles exacts et preuves fournisseur restent nécessaires.


## V64 — Registre avancé de compatibilité modèle ↔ pièce

- Ajout de `src/lib/part-fitment-registry.ts` : identité détaillée de l'appareil, référence OEM, référence de remplacement, supersession, SKU fournisseur, connectique, dimensions, type de source, URL HTTPS, date de consultation et six recoupements techniques.
- Ajout d'une évaluation prudente des preuves : une correspondance de nom reste non vérifiée ; une confirmation fournisseur exige un recoupement OEM ; même une entrée d'un catalogue constructeur ne devient pas une garantie de montage.
- Ajout de l'export JSON local d'un dossier de compatibilité, sans stockage serveur ni nouvel accès externe.
- Ajout de sources documentaires pour l'électronique (iFixit), le petit électroménager (Agoraplus), l'automobile (TecAlliance OneDB) et les pièces numériques (Common Parts). Les catalogues sous licence restent soumis à leurs contrats d'accès.
- Tests unitaires dédiés à la normalisation des références, aux champs requis, aux niveaux de preuve et aux contrôles techniques.
- Aucun numéro OEM ni aucune compatibilité n'est inventé ou déduit du seul nom d'une marque.
- Aucun changement CSS, logo, Stripe, Supabase, migrations ou intégration distante.

## V65 — première vague de références de pièces sourcées
- Ajout d'un premier jeu de 11 fiches de couverture sourcées : référence Lenovo 5CB0T70888 associée explicitement à la famille machine 81MC ; familles de pièces publiées par Samsung pour Galaxy S20/S21/S22 ; pièces listées pour Fairphone 5 ; périmètres officiels Google Pixel et catalogue Fairphone pour des modèles identifiés.
- Ajout d'un répertoire de consultation Apple, Samsung, Google/iFixit, Fairphone, Lenovo, Dell, HP et Spareka avec la méthode d'identification requise et la nature de la source.
- Affichage dans le centre de connaissances d'une première vague de fiches documentées, avec statut de preuve, code ou portée, familles de pièces, numéro seulement si explicitement publié, source et date de consultation.
- Distinction stricte entre référence fabricant affichée, familles de pièces listées, catalogue modèle disponible et gamme couverte ; aucun numéro OEM inventé et aucune compatibilité entre variantes extrapolée.
- Ajout de tests d'unicité, de traçabilité HTTPS, de cohérence des niveaux de preuve et de contrôle de la référence Lenovo.
- Données publiques consultées le 03/12/2026 ; pas de connexion à des catalogues sous licence, pas d'appel réseau dans l'application, pas de stockage ou synchronisation ajoutés.
- Aucun changement CSS/design, logo, Stripe, Supabase, migrations, schéma ou intégration.

## V66 — deuxième vague de références multi-marques
- Ajout de fiches de pièces publiquement listées pour Xiaomi 15, Redmi A5, POCO C85 et POCO F7 à partir du catalogue du distributeur autorisé Spare-Parts MI.
- Ajout de références communautaires Dyson DC35 et Miele Triflex HX1, explicitement classées « compatibilité déclarée — non vérifiée » et non OEM.
- Ajout des catalogues Spare-Parts MI, Common Parts et Partsivo aux accès de recherche.
- Extension des statuts d'affichage pour distinguer les pièces listées par un distributeur autorisé des compatibilités déclarées par une source communautaire.
- Ajout de tests de couverture, d'identifiants uniques et de classification des niveaux de preuve.
- Aucune référence OEM inventée ; aucun changement CSS, logo, Stripe, Supabase, schéma, migration ou intégration.

## V67 — troisième vague de sources constructeur et nomenclatures
- Ajout d'une couverture officielle Samsung multi-appareils : familles de pièces publiées pour téléviseurs/moniteurs, lave-vaisselle, lave-linge, réfrigérateurs, smartphones/tablettes, Galaxy Book et aspirateurs. La référence produit exacte reste obligatoire pour toute compatibilité précise.
- Ajout d'une couverture du catalogue Bosch électroménager par familles de pièces et d'un rappel de l'identification obligatoire par E-Nr complet.
- Ajout de dix périmètres DJI (Mavic, Avata/Neo, Inspire, Osmo Action/Nano/360, Osmo Pocket, Osmo Mobile, DJI Mic, Ronin, Power et RoboMaster) à partir des manuels constructeur qui comprennent des listes de pièces.
- Ajout de sources de recherche officielles pour le SAV Nintendo France, TecDoc sous licence, Electrolux (PNC) et Miele (plaque signalétique). Aucun catalogue OEM non public n'est simulé ni copié.
- Extension des tests de couverture, d'unicité et de traçabilité des nouvelles fiches et catalogues.
- Aucun changement CSS/design, logo, Stripe, Supabase, migrations, schéma ou intégration réseau. Données consultées le 03/12/2026.

## V68 — résolution de compatibilité par modèle exact

- Ajout d'une fiche de couverture Dell Latitude 5440 renvoyant vers le sélecteur officiel. Les familles de pièces sont explicitement qualifiées comme catégories de catalogue, et non comme références adaptées à chaque configuration.
- Ajout de profils d'identification pour Dell, Lenovo, Samsung, Bosch, Electrolux, Miele, Xiaomi, Apple et automobile multi-marques : identifiant principal, données complémentaires, règles de vérification et précautions de confidentialité.
- Affichage des profils d'identification dans le centre de connaissances, sans changement de CSS ni de thème.
- Durcissement de la preuve : une référence de remplacement/SKU seule ne peut plus promouvoir un dossier au statut constructeur ; un numéro OEM est requis.
- Tests dédiés aux profils, à la fiche Latitude 5440 et à la règle OEM stricte.
- Aucune modification du logo, des styles, de Stripe, de Supabase, des migrations ou des intégrations externes.

## V69 — mathématiques appliquées avancées
- Extension du centre de connaissances avec 13 domaines : processus stochastiques/Markov, séries temporelles, plans d'expériences, fiabilité/survie, théorie de l'information, méthodes asymptotiques, éléments finis, volumes finis, optimisation numérique/KKT, propagation des incertitudes, analyse dimensionnelle, traitement du signal et modèles graphiques probabilistes.
- Ajout de 8 questions de quiz et 6 études de cas reliées aux nouvelles fiches.
- Chaque fiche impose de documenter hypothèses, unités, domaine de validité, incertitudes et contrôles indépendants ; les résultats numériques ne sont pas présentés comme des preuves ou validations industrielles.
- Contenus structurés à partir de périmètres universitaires publics en mathématiques appliquées et ingénierie ; voir `GUIDE-MATHEMATIQUES-APPLIQUEES-V69.md`.
- Tests dédiés à la présence des fiches, à l'unicité et à la cohérence des liens quiz/cas.
- Aucun changement CSS/design, logo, Stripe, Supabase, migrations, schéma ou intégration externe.
