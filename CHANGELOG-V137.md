# RepairNow V137 — Identification modèle et contrôle de compatibilité

## Ajouts
- Le résultat de diagnostic conserve la catégorie, la marque et le modèle déclarés, avec un statut d’identification complet/incomplet. Champ facultatif pour rester compatible avec les anciens diagnostics.
- Le copilote affiche une liste de validation : code modèle exact, révision matérielle, région/variante réseau, référence fabricant de pièce, calibration/appairage et contrôles après remontage.
- La limite est explicitement affichée : aucune compatibilité ni procédure fabricant n’est déclarée vérifiée en l’absence d’un catalogue fabricant certifié connecté.
- Aucun nom de pièce, numéro de référence, procédure propre à une marque ou compatibilité n’est inventé.

## Préservation
Logo, design général, Supabase, Stripe et migrations non modifiés.

## Validation
Tests de régression V137 ajoutés. La compilation complète et les tests Vitest nécessitent l’installation des dépendances du projet.
