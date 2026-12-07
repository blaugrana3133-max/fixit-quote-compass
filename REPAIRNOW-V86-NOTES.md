# RepairNow V86 — moteur de diagnostic enrichi

## Objectif
Renforcer le savoir-faire du diagnostic assisté sans prétendre remplacer un technicien, la documentation de service du modèle exact ou les procédures de sécurité de l'atelier.

## Évolutions
- Le diagnostic IA récupère maintenant un petit ensemble d'articles pertinents du centre de connaissances RepairNow à partir des symptômes et du problème déclaré.
- La sélection est multi-termes, pondérée par titre et mots-clés, limitée à quatre articles par défaut et plafonnée à 6 500 caractères pour éviter d'envoyer toute l'encyclopédie au modèle.
- Les références critiques sur batterie, infiltration liquide et échauffement sont prioritaires lorsqu'un signal correspondant est détecté.
- Les références sont explicitement présentées au modèle comme des guides, pas comme une preuve de panne. La documentation constructeur du modèle exact reste prioritaire.
- Des alertes déterministes indépendantes du modèle sont ajoutées au résultat lorsqu'une batterie gonflée/endommagée, une exposition à un liquide ou une surchauffe est mentionnée.
- Le modèle reçoit un budget de sortie plus important et un effort de raisonnement moyen pour les diagnostics professionnels.
- Les contrôles d'accès restent inchangés : compte authentifié, réparateur vérifié et intervention qui lui est attribuée.

## Limites
- L'IA produit toujours une hypothèse préliminaire, pas un diagnostic confirmé.
- Les guides ne certifient pas la compatibilité des pièces ni la disponibilité fournisseur.
- Aucun prix n'est contractuel ; aucun devis n'est envoyé automatiquement.
- Aucune migration, table, politique RLS, donnée de production, clé Supabase ou configuration Stripe n'a été modifiée.
- Le résultat dépend toujours de la qualité des informations, des photos, du modèle exact et des documents constructeur accessibles au technicien.

## Vérifications
- Tests statiques V86 : à exécuter avec `npm run test:v86`.
- Tests autonomes existants V84/V85 et préproduction : à relancer avec les scripts correspondants.
- Le build, TypeScript, ESLint et la suite Vitest complète nécessitent l'installation des dépendances du projet.
