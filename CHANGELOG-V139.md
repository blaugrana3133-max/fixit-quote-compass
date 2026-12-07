# RepairNow V139 — Pilotage des achats et comparaison fournisseurs

## Ajouts
- Enregistrement local des offres fournisseurs par pièce : prix unitaire, frais de port, délai annoncé, minimum de commande, date du tarif et lien source facultatif.
- Validation des montants, dates, quantités et URL HTTP(S). Les données persistées sont filtrées à la lecture.
- Comparaison du coût rendu estimé, frais de port inclus et répartis sur la quantité minimale de commande (ou la quantité demandée).
- Signalement des tarifs de plus de 90 jours, des dates futures et des dates inconnues ; aucun tarif ancien n'est présenté comme confirmé.
- Suggestions de réapprovisionnement tenant compte du stock disponible après réservations et des commandes encore ouvertes. La cible indicative est deux fois le seuil minimum.
- Offres incluses dans la sauvegarde JSON complète de l'inventaire.

## Limites explicites
- Les offres sont saisies manuellement ; aucun fournisseur n'est interrogé automatiquement et aucune commande n'est transmise.
- Le comparateur utilise les données saisies par l'utilisateur et ne certifie ni la disponibilité ni la compatibilité technique d'une pièce.
- Les offres et le stock restent stockés dans le navigateur de cet appareil, sans synchronisation cloud. Exporter les sauvegardes régulièrement.
- Les suggestions de quantité sont indicatives et doivent être adaptées à la demande réelle et aux délais.

## Préservation
Aucune migration Supabase, aucun changement Stripe, aucun changement du logo ou du design global.
- Correction de typage sur la réception d'une commande : `applyReceivedOrderToStock` reçoit bien une commande individuelle, ce qui permet le contrôle TypeScript strict du module d'approvisionnement.
