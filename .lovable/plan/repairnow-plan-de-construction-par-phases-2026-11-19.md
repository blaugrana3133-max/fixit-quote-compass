# RepairNow — plan de construction par phases

Le projet est trop vaste pour un seul passage de qualité. Je propose 4 phases livrables, chacune fonctionnelle et vérifiée avant la suivante.

## Phase 1 — Fondations et site public (ce tour)
- Identité visuelle : logo typographique RepairNow, bleu électrique / bleu nuit / blanc, touches de vert, typographies distinctives, animations discrètes.
- Navigation complète (desktop + menu mobile), pied de page, boutons « Se connecter » et « Obtenir un devis ».
- Accueil : titre, sous-titre, deux boutons, grande illustration générée, indicateurs de confiance sans chiffres inventés.
- Pages : Nos réparations, détail de chaque catégorie (12 catégories avec illustration, description, pannes fréquentes, 2 boutons), Comment ça marche, Tarifs (« devis gratuit », sans prix inventés), À propos, Contact, FAQ, Blog (6 articles SEO), pages juridiques à compléter (mentions légales, confidentialité, cookies, CGU, CGV).
- SEO : titre/description par page, données structurées, sitemap XML, robots.txt.
- Architecture bilingue FR/EN (textes séparés, ajout facile d'autres langues).

## Phase 2 — Comptes et demandes de réparation
- Lovable Cloud : base de données, connexion, stockage des photos.
- Inscription / connexion / mot de passe oublié, rôles séparés (client, réparateur, admin) vérifiés côté serveur.
- Formulaire de demande en 7 étapes avec photos, enregistré en base.
- Espace client : profil, coordonnées, historique, statut, suppression du compte.
- Formulaire de contact enregistré.

## Phase 3 — Réparateurs, recherche, devis, messagerie
- Inscription professionnelle, fiche entreprise (spécialités, zone, horaires, photos), vérification par l'admin avant publication.
- Recherche par ville / code postal / catégorie / marque, filtres, carte interactive, page publique par réparateur (uniquement réparateurs vérifiés réels — aucun faux profil).
- Réception, acceptation/refus des demandes, création et comparaison de devis, messagerie, notifications.
- Avis 1–5 étoiles réservés aux réparations terminées.

## Phase 4 — Administration et paiements
- Tableau de bord admin : clients, réparateurs, vérifications, demandes, devis, avis, articles, catégories, statistiques, suspension, paramètres, journal des événements.
- Paiement Stripe (mode test d'abord, jamais de paiement simulé), historique, factures.

## Points d'attention
- Aucune donnée commerciale, avis ou réparateur fictif : les listes seront vides tant que de vrais professionnels ne sont pas inscrits.
- Textes juridiques fournis comme modèles à faire valider par un professionnel.
- Prêt pour une future application mobile (interface tactile, logique séparée de l'affichage).
