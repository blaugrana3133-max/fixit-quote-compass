# RepairNow V147 — Surveillance intelligente des conversations

## Objectif métier
Repérer dans l'administration les dossiers actifs dont la conversation est restée sans nouveau message, afin de prioriser les interventions et de savoir quel interlocuteur semble devoir répondre.

## Changements
- Ajout d'un moteur de surveillance déterministe et en lecture seule, basé sur les messages déjà présents dans `repair_messages` et les conversations de la V146.
- Seuils de vigilance : 24 à 47 heures (à surveiller), 48 à 71 heures (urgent), 72 heures et plus (critique).
- Indication de l'interlocuteur attendu selon l'auteur du dernier message : réparateur partenaire après un message client, client après un message partenaire, ou les deux participants après un message administrateur.
- Exclusion des interventions terminées/refusées et des dates invalides ou futures.
- Affichage des compteurs et des 20 dossiers les plus anciens dans la messagerie centralisée.
- Ouverture directe du dossier sélectionné depuis la liste de surveillance.
- Actualisation via le cycle de rafraîchissement déjà présent dans la V146.

## Limites et sécurité
- Une absence de message dans RepairNow ne prouve pas l'absence de réponse par téléphone ou un autre canal : l'indicateur est un signal opérationnel, pas une certitude.
- Aucun message, email, SMS ou push n'est envoyé automatiquement.
- Aucun statut n'est modifié et aucune nouvelle donnée n'est écrite en base par le module de surveillance.
- Aucun nouveau schéma, table, RPC ou migration Supabase.

## Préservation
Logo, design global, Supabase (schéma), Stripe et parcours de paiement préservés.
