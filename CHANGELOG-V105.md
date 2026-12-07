# RepairNow V105 — banc de simulation électronique

## Laboratoire virtuel intégré à la page Formation
- Circuit continu résistif à deux résistances : associations série et parallèle, résistance équivalente, courant, tensions et puissance.
- Lecture d’un instrument virtuel sélectionnable : courant, tension, résistance équivalente ou puissance.
- Diviseur de tension non chargé avec calcul de la tension de sortie et du courant.
- Modèle RC idéal : constante de temps et estimations des temps vers 95 % et 99 %.
- Table de vérité interactive pour AND, OR, XOR, NAND et NOR.
- Conversion décimal, binaire et hexadécimal avec validation des entiers sûrs.
- Entrées contrôlées, validation des valeurs et présentation des hypothèses des modèles.

## Sécurité et limites
- Simulations logicielles uniquement : aucun matériel réel, port ou capteur n'est piloté.
- Modèles idéalisés : pas de tolérances, ESR, charge de sortie, résistances internes, non-linéarités ni validation d'un diagnostic réel.
- Aucune procédure de mesure ou de branchement sur secteur, alimentation ouverte ou batterie endommagée.
- Aucun changement Supabase, authentification, paiement ou secrets.

## Vérifications
- Tests statiques V105 ajoutés et exécutés avec les tests de régression disponibles.
- Build complet et suite Vitest à exécuter avec les dépendances installées.
