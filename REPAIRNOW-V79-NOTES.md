# RepairNow V79 — notes de livraison

## Périmètre de cette évolution

Cette passe cible la fiabilité du moteur de prédiagnostic expert local, sans modifier le schéma de données ni les intégrations distantes.

- Un critère de sécurité sélectionné interrompt désormais le triage normal : les hypothèses ordinaires sont masquées et les contrôles de dépannage habituels ne sont plus proposés.
- Les prochaines étapes sont remplacées par des consignes de prudence adaptées aux signaux observés (fumée/sifflement, batterie déformée ou endommagée, exposition à un liquide, chaleur ou odeur anormale).
- Le niveau « indices concordants » exige maintenant au moins deux indices correspondants et une couverture d'au moins 50 % des indices définis pour l'hypothèse. Un résultat reste une piste, jamais une confirmation.
- Les sélections répétées d'une même observation ne peuvent pas augmenter artificiellement le score.
- Des tests de non-régression couvrent ces comportements.

## Préservation

Aucune modification n'a été apportée aux migrations, schémas Supabase/Drizzle, secrets, paramètres Stripe, routes de paiement, logo ou feuilles de style.

## Vérifications

Les tests Vitest ajoutés doivent être exécutés dans l'environnement du projet avec `npm test`. Le build et ESLint doivent également être exécutés avec `npm run build` et `npm run lint` avant déploiement. Ces commandes n'ont pas été exécutées dans cette livraison.

## Limites

Cette évolution améliore le triage déterministe fondé sur les observations cochées. Elle n'ajoute pas de nouveau modèle d'IA, ne remplace pas la documentation constructeur et ne certifie pas un diagnostic ou la sécurité d'un appareil.
