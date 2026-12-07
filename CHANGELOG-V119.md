# RepairNow V119 — accessibilité des panneaux différés

## Accessibilité
- Chaque bouton d'ouverture/fermeture référence désormais explicitement le panneau qu'il contrôle avec `aria-controls`.
- Chaque panneau possède un identifiant stable par instance, un rôle `region` et un nom accessible lié à son titre.
- Le panneau reste présent dans l'arbre DOM avec l'attribut `hidden` lorsqu'il est fermé ; son contenu lourd n'est toujours monté qu'à l'ouverture.
- Le texte de chargement conserve son annonce `role="status"`.

## Compatibilité et périmètre
- Aucun changement de design, de logo, de feuille de style, de comportement métier, de Supabase ou de Stripe.
- La frontière d'erreur V118 et le chargement différé sont conservés.

## Validation
- Tests statiques V119 dédiés ajoutés.
- Les tests de régression Node sont exécutés avant livraison.
- Le build Vite et les tests Vitest nécessitent l'installation des dépendances du projet ; ils ne sont pas déclarés réussis si elles ne sont pas disponibles.
