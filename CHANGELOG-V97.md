# RepairNow V97

## Planning local des rendez-vous
- Ajout d'un planificateur dans l'espace réparateur vérifié.
- Configuration des disponibilités hebdomadaires, du lundi au dimanche.
- Création de créneaux proposés liés à une référence d'intervention.
- Validation des dates futures, durées par pas de 15 minutes et horaires configurés.
- Détection des chevauchements avec les rendez-vous proposés ou confirmés.
- Confirmation et annulation locales ; un rendez-vous annulé ne peut pas être réactivé.
- Stockage séparé par profil professionnel dans le navigateur.

## Limites explicites
Les rendez-vous et disponibilités ne sont pas synchronisés avec Supabase, visibles par les clients, ni partagés entre appareils. Aucune notification, réservation client en libre-service ou confirmation externe n'est déclenchée. Cette V97 constitue un outil de préparation du planning, pas un système de réservation multi-utilisateur en production.

## Technique
Aucune migration, modification d'authentification, de paiement ou de secret. Tests statiques V97 ajoutés.
