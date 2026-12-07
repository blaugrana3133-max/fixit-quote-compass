# RepairNow V135 — Triage de sécurité du diagnostic

## Améliorations
- Ajout d’une évaluation déterministe des signaux de sécurité rapportés : batterie déformée/gonflée, fumée/feu/odeur de brûlé, infiltration liquide, surchauffe et risque électrique.
- Classification explicite en niveaux `routine`, `caution` ou `stop`.
- Instructions de prudence affichées dans l’assistant de diagnostic lorsqu’un signal est détecté.
- Les négations usuelles (« pas de fumée », « batterie non gonflée ») sont filtrées pour réduire les alertes erronées.
- Le résultat de sécurité est facultatif dans le schéma pour préserver la lecture des diagnostics historiques.
- Les contrôles sont exécutés côté serveur à partir des symptômes transmis ; le modèle IA ne décide pas du niveau de sécurité.

## Limites
- Le triage détecte des mots et expressions déclarés ; il ne confirme ni n’exclut un danger réel.
- Les instructions ne remplacent pas les consignes d’urgence locales, la documentation fabricant ou les procédures d’un atelier qualifié.
- Aucun nouveau canal de notification, service externe, schéma SQL ou migration n’est ajouté.

## Préservation
Aucun changement du logo, des styles globaux, des migrations Supabase ou du flux Stripe.
