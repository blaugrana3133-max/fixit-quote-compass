# RepairNow V103 — messagerie enrichie et parcours scientifique

## Messagerie client / réparateur
- Ajout d'une recherche locale dans l'historique de la conversation.
- Ajout de la copie de l'historique textuel avec date et auteur relatif.
- Ajout de messages rapides modifiables avant envoi.
- Conservation de l'envoi serveur existant, de l'actualisation périodique et de la visioconférence.
- Aucune pièce jointe n'est annoncée : le stockage et les règles d'accès des fichiers nécessiteraient une intégration dédiée.

## Formation scientifique
- Nouveau parcours sur la physique appliquée et l'électricité : grandeurs, loi d'Ohm, lois de Kirchhoff, CC/CA, magnétisme et transferts thermiques.
- Nouveau parcours d'électronique analogique : composants passifs, diodes, transistors, amplificateurs opérationnels et principes des alimentations à découpage.
- Nouveau parcours d'électronique numérique : binaire, portes logiques, microcontrôleurs, RAM, Flash, EEPROM, I²C, SPI et UART.
- Nouveau parcours de mathématiques appliquées : puissance, énergie, conversions, bases binaires et hexadécimales, tolérances et incertitudes.
- Recherche dans les modules et calculateur pédagogique de loi d'Ohm.
- Rappels explicites sur les limites des modèles théoriques et la sécurité des interventions.

## Limites
- Les échanges restent limités au texte et aux liens transmis dans le corps du message ; pas de téléversement de pièces jointes dans cette version.
- Le contenu scientifique est pédagogique et général, non une procédure de réparation propre à un modèle.
- Aucun nouveau schéma Supabase, aucune migration, aucun changement d'authentification, de paiement ou de secrets.
- Tests statiques de régression uniquement. Build complet et suite Vitest à exécuter avec les dépendances installées.
