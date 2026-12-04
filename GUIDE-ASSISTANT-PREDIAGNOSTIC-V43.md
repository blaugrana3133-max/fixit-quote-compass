# Assistant de pré-diagnostic expert — V43

## Objectif
Aider le réparateur à organiser les observations avant un diagnostic matériel approfondi. L'assistant est une aide au raisonnement, pas un outil de mesure ni une confirmation automatique de panne.

## Utilisation
1. Ouvrir le centre de connaissances dans l'espace réparateur.
2. Choisir le symptôme principal parmi les six familles proposées.
3. Cocher uniquement les faits réellement observés.
4. Lire les pistes classées, le nombre d'indices concordants et les contrôles suggérés.
5. Compléter le dossier avec les faits, résultats et incertitudes réellement vérifiés.

## Interprétation
- « Piste à examiner » : un indice sélectionné correspond à la piste.
- « Indices concordants » : au moins deux indices correspondent. Cela ne constitue pas une confirmation.
- Aucun résultat : les observations sélectionnées ne permettent pas de départager les pistes.
- Un signal de prudence peut demander l'arrêt des essais concernés ; appliquer la procédure de sécurité de l'atelier.

## Limites et sécurité
- Les règles sont déterministes, locales au navigateur et visibles dans `src/lib/expert-triage.ts`.
- Aucune photo ni description n'est envoyée à un service externe par cet assistant.
- Les suggestions sont génériques. La documentation de service du modèle exact, les équipements adaptés et les procédures de sécurité de l'atelier priment toujours.
- Ne pas charger un appareil humide ou présentant une batterie gonflée. En cas de fumée, odeur de brûlé ou chaleur anormale, interrompre les essais et appliquer la procédure d'urgence de l'atelier.
- L'assistant ne fournit aucune valeur électrique, thermique ou procédure de démontage spécifique à un modèle.
