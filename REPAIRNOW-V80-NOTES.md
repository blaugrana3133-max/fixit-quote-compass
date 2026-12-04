# RepairNow V80 — gestion, formation, sécurité et performance

## Livrée dans cette version
- Nouvelle page `/formation` présentant un parcours progressif débutant → expert.
- Réutilisation du centre de connaissances existant : recherche, quiz, études de cas, simulateurs de triage, contrôles qualité, sécurité batterie et compatibilité des pièces.
- Page de synthèse des outils professionnels existants : dossiers/interventions, devis, rapports, indicateurs, journal de sécurité et recherche.
- Liens directs vers les espaces authentifiés et les catégories de réparation.
- Mention explicite des fonctions qui nécessitent une configuration externe ou une évolution du schéma, sans simuler leur activation.

## Fonctionnalités déjà présentes dans le socle V79 réutilisées
- Espace réparateur avec interventions, devis, historique d'événements et indicateurs calculés sur les données accessibles.
- Espace administrateur de sécurité avec journal, alertes, exports masqués, historique, rétention applicative et gestion des escalades.
- Contrôles d'accès serveur, validation Zod des écritures, règles RLS et fonctions serveur décrits dans `AGENTS.md`.
- Recherche locale optimisée avec `useDeferredValue` dans le centre de connaissances et les pages de catégories.
- Rapports d'intervention, inventaire de pièces, notifications et outils de diagnostic.

## À configurer/compléter avant production
- **Sauvegardes** : activer les sauvegardes Supabase adaptées au plan, définir la rétention et réaliser un test de restauration documenté. La journalisation applicative ne remplace pas une sauvegarde.
- **Facturation** : connecter un fournisseur et valider numérotation, TVA, mentions et archivage selon le contexte juridique de l'entreprise.
- **Temps passé** : ajouter via Lovable une table de sessions de temps liée à l'intervention, avec RLS, validation serveur, corrections tracées et export.
- **Dossiers clients enrichis** : confirmer le modèle métier et les règles de conservation avant d'ajouter des champs ou pièces jointes.
- **Surveillance** : configurer alertes opérationnelles, disponibilité, erreurs serveur et seuils de notification dans les services de déploiement.
- **Tests** : exécuter `npm test`, `npm run lint`, `npm run build` et `npm run verify:preflight` dans l'environnement du projet.

## Préservation
Aucune migration Supabase/Drizzle, clé secrète, configuration Stripe ou donnée réelle n'a été modifiée. Les routes et droits existants sont conservés. Le parcours de formation est public ; les données opérationnelles restent dans les espaces authentifiés.

## Limites de vérification
Le code livré n'a pas été installé ni exécuté dans un environnement Node avec ses dépendances. Les tests, le lint et le build restent à lancer avant déploiement.
