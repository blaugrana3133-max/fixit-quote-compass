# Optimisations des pages publiques — RepairNow V36

## Changement réalisé

Le questionnaire facultatif `GuidedDiagnostic` de la page `/devis` est maintenant chargé à la demande avec `React.lazy` et `Suspense`. Il n'est donc plus nécessaire de télécharger et d'évaluer ce composant dans le chunk initial du formulaire. Le chargement ne commence que lorsque l'étape de description affiche le composant.

Le formulaire conserve le même comportement fonctionnel : le composant est toujours rendu à l'étape de description, et un état de chargement accessible (`role="status"`) est affiché pendant le téléchargement du module.

## Mesure recommandée dans Lovable

1. Déployer cette version sur un environnement de préproduction.
2. Ouvrir les outils de développement du navigateur, onglet Network, désactiver le cache et recharger `/devis`.
3. Vérifier que le module du questionnaire guidé n'est pas téléchargé au chargement initial.
4. Passer à l'étape « Description » et vérifier que le module est alors téléchargé et que le questionnaire s'affiche.
5. Exécuter Lighthouse sur `/`, `/devis` et `/comment-ca-marche` en mobile, avec les mêmes conditions avant/après.
6. Comparer LCP, INP, CLS, TBT et le poids JavaScript transféré. Ne pas annoncer de gain chiffré sans ces mesures.

## Périmètre protégé

Aucun changement du CSS, du logo, des fichiers Stripe, des intégrations Supabase, des migrations ou de la configuration Supabase. Aucun changement de comportement du paiement ou de soumission de demande.


## Passe V75 — recherche de connaissances plus efficace

- L’index de la base de connaissances normalise et concatène chaque article une seule fois au chargement du module. La recherche ne reconstruit plus une chaîne complète à chaque frappe.
- Les recherches limitées à une catégorie utilisent des groupes préfiltrés au lieu de parcourir toute la base.
- Un cache LRU borné à 64 requêtes mémorise les recherches récentes sans croissance mémoire illimitée. Les résultats renvoyés sont copiés pour qu’une modification côté interface ne corrompe pas le cache.
- Le classement existant (titre, mots-clés, contenu) et les règles de correspondance sont conservés.

### Vérifications recommandées

- Exécuter `npm test -- --run src/test/repair-knowledge.test.ts` et `npm run lint`.
- Comparer la recherche dans la base de connaissances avec une liste d’au moins 20 requêtes réelles, en vérifiant que le classement reste identique.
- Mesurer le temps de recherche sur appareil mobile avant/après ; aucun gain chiffré n’est annoncé sans mesure sur le navigateur cible.

### Périmètre protégé

Aucun changement des fichiers Stripe, du design, du logo, des migrations, du schéma Supabase ou des appels de paiement.


## Passe V76 — réactivité de recherche et accès aux fiches

- Le champ de recherche du centre de connaissances utilise `useDeferredValue` : la saisie reste prioritaire et le calcul des résultats peut être différé pendant les frappes rapides. Le classement et les règles de recherche ne changent pas.
- Les fiches sont maintenant indexées par identifiant dans une `Map` construite une seule fois. L’ouverture d’une fiche depuis un cas pratique ou une référence passe d’une recherche linéaire à un accès direct.
- Tests de cohérence ajoutés : unicité des identifiants des fiches, quiz et cas pratiques, validité des liens vers les fiches et présence de chaque bonne réponse dans les options.

### Vérifications recommandées

- Exécuter `npm test -- --run src/test/repair-knowledge.test.ts`, `npm run lint` et `npm run build`.
- Sur un appareil mobile modeste, saisir rapidement plusieurs termes dans le centre de connaissances et vérifier que le champ reste fluide et que les résultats correspondent au dernier terme saisi.
- Vérifier les ouvertures de fiches depuis les cas pratiques et les quiz.
- Aucun gain chiffré n'est annoncé sans mesure sur un appareil cible.

### Périmètre protégé

Aucun changement des fichiers Stripe, du design, du logo, des migrations, du schéma Supabase, des paiements ou des règles de diagnostic métier. Les contenus pédagogiques existants ne sont pas réécrits ni présentés comme des procédures constructeur certifiées.


## Passe V78 — isolation du centre de connaissances professionnel

Le centre de connaissances des réparateurs vérifiés est chargé à la demande dans un chunk asynchrone distinct au lieu d'être importé statiquement par l'espace professionnel. Ses catalogues et modules de référence volumineux ne sont donc plus fusionnés par cette dépendance avec le module principal du tableau de bord.

Le rendu du centre reste inchangé lorsqu'il est affiché. Le chargement est géré par `React.lazy` et `Suspense` avec un état de chargement accessible aux lecteurs d'écran.

### Mesures à effectuer après installation et build

1. Comparer les tailles gzip/brotli du chunk principal de l'espace professionnel avant/après.
2. Vérifier dans Network que le chunk du centre de connaissances est distinct et qu'il est chargé lorsque le professionnel vérifié ouvre son espace.
3. Contrôler que la recherche, les quiz, les cas pratiques et les outils de compatibilité restent fonctionnels.
4. Mesurer LCP, INP et CLS sur un compte professionnel de préproduction.

Aucun gain chiffré n'est annoncé sans build et mesure navigateur.

La recherche du centre de connaissances normalise aussi les ligatures françaises `œ` et `æ`, afin que les requêtes sans ligature trouvent les mêmes fiches. Cette correction ne modifie pas le classement ni les critères de correspondance après normalisation.
