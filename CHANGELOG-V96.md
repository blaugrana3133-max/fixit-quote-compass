# RepairNow V96 — réservations de stock et suivi des commandes fournisseurs

- Extension de l'inventaire existant avec des réservations de pièces liées à une référence d'intervention non nominative. Les quantités réservées sont déduites du stock disponible sans modifier le stock physique.
- Libération explicite des réservations ; contrôle des quantités et prévention des réservations supérieures au disponible. Les sorties et modifications manuelles de stock ne peuvent pas passer sous la quantité réservée.
- Ajout d'un registre local de commandes fournisseurs : pièce, fournisseur, quantité, date prévisionnelle et états en attente/reçue/annulée.
- La réception d'une commande en attente ajoute sa quantité au stock et marque la commande reçue ; une commande déjà traitée ne peut pas être réceptionnée une seconde fois via le parcours de l'interface.
- Dates calendaires, quantités et noms fournisseurs validés. Les commandes sont un suivi manuel : aucun bon de commande n'est envoyé.
- Export CSV de l’inventaire et sauvegarde JSON complète (stock, réservations, commandes). Réservations et commandes stockées localement dans le navigateur, par compte professionnel ; pas de synchronisation multi-appareils, pas de commande fournisseur réelle.
- Aucun changement Supabase, migration, RLS, authentification, Stripe ou secret. Tests de régression statiques V96 ajoutés.
