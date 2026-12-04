# RepairNow V56 — Encyclopédie électrique avancée

## Objet et limites

Cette extension complète le guide V55. Elle ajoute 22 domaines de culture technique, 12 questions et 8 cas pratiques. Elle vise la compréhension des systèmes, le vocabulaire, la lecture documentaire, la reconnaissance des risques, la traçabilité et l'escalade vers les responsables compétents.

Elle ne constitue ni une formation qualifiante, ni une habilitation, ni une autorisation d'accès ou de manœuvre, ni une procédure de travail. Elle ne permet pas de réaliser des travaux sous tension, d'ouvrir des équipements, d'effectuer des mesures dangereuses, de modifier des protections, de piloter des installations ou d'intervenir dans des zones réglementées.

En France, le périmètre d'habilitation dépend des opérations réelles, du domaine de tension, des conditions d'intervention et du titre délivré par l'employeur. Les normes, procédures d'exploitant et instructions du fabricant prévalent. Une sensibilisation ou un quiz ne délivre aucun titre.

## Les 22 nouveaux domaines V56

1. **Coordination des protections** — surcharge, court-circuit, défaut à la terre, sélectivité, filiation, pouvoir de coupure et études validées.
2. **Qualité de l'énergie** — creux, coupures, surtensions, transitoires, déséquilibre, flicker, harmoniques, THD et facteur de puissance.
3. **Compatibilité électromagnétique** — émissions conduites/rayonnées, immunité, couplages, blindages, filtrage et cheminements.
4. **Foudre et surtensions** — impact direct/indirect, parafoudres, coordination, équipotentialité et interfaces énergie/données/antennes.
5. **ATEX** — zonage gaz/vapeurs/poussières, marquage Ex, groupe, catégorie/EPL, température et adéquation du matériel.
6. **Éolien terrestre et offshore** — génératrice, convertisseurs, transformateur, pitch/yaw, freinage, auxiliaires et contraintes d'accès.
7. **Hydrogène et piles à combustible** — électrolyse, stockage, compression, PEM/SOFC, convertisseurs, détection et risque d'atmosphère explosive.
8. **Centrales nucléaires** — alimentations normales/secourues, séparation des voies, redondance, qualification et sûreté d'exploitation.
9. **Micro-réseaux** — fonctionnement raccordé/îloté, grid-forming/grid-following, stockage, anti-îlotage et réalimentation possible.
10. **Supraconductivité et énergie pulsée** — quench, cryogénie, aimants, champs magnétiques et énergie stockée.
11. **Ascenseurs et levage** — traction, variateurs, freins, portes, contrepoids, secours et énergies mécaniques.
12. **Mines et tunnels** — distribution, ventilation, pompage, éclairage, ATEX, espaces confinés et évacuation.
13. **Aéronautique et avionique** — réseaux embarqués AC/DC, générateurs, APU, batteries, configuration et navigabilité.
14. **GTB/GTC et smart buildings** — KNX, BACnet, Modbus, HVAC, éclairage, contrôleurs et supervision.
15. **SCADA et cybersécurité OT** — PLC, RTU, IED, historisation, segmentation, journaux et réponse aux incidents.
16. **Terres et équipotentialité** — résistivité du sol, électrodes, PE, neutre, tensions de contact et de pas.
17. **Incendie et sécurité électrique** — SSI, détection, désenfumage, extinction, alimentation de sécurité et remise en service.
18. **Thermographie infrarouge** — émissivité, réflexion, conditions de charge, comparaison et maintenance prédictive.
19. **Ingénierie des câbles** — XLPE, écrans, gaines, jonctions, terminaisons, câbles souterrains et sous-marins.
20. **ESD et électricité statique industrielle** — prévention pour composants, matériaux dissipatifs et distinction avec la protection contre le choc électrique.
21. **Semi-conducteurs SiC/GaN** — commutations rapides, dv/dt, drivers, refroidissement, CEM et limites datasheet.
22. **Études de réseaux** — flux de puissance, stabilité, fréquence, contingences N-1, modèles et revue indépendante.

## Méthode de raisonnement proposée

Pour chaque sujet, le parcours de connaissance suit le même cadre :

- Identifier précisément le système, le site, le domaine et le responsable.
- Distinguer les faits observés, les informations rapportées et les hypothèses.
- Lire les schémas, certificats, notices et versions documentaires approuvés.
- Identifier les sources d'énergie, les énergies stockées et les réalimentations possibles à un niveau conceptuel.
- Repérer les limites de compétence, d'accès et d'autorisation.
- Documenter alarmes, contexte, conditions, outils et limites d'interprétation.
- Escalader au responsable d'exploitation, bureau d'études, mainteneur ou spécialiste approprié.

## Garde-fous impératifs

- Ne jamais neutraliser une protection, une terre, un blindage prescrit, une alarme ou un interverrouillage.
- Ne jamais improviser une consignation, VAT, mesure, décharge de condensateur, manœuvre HT ou intervention sous tension.
- Ne jamais supposer qu'un arrêt logiciel, une coupure réseau ou un voyant éteint supprime toutes les sources d'énergie.
- Ne jamais intervenir en zone ATEX, ferroviaire, nucléaire, médicale, aéronautique, minière, offshore ou espace confiné sans autorisation et dispositif de sécurité du site.
- Ne jamais lancer de scan actif ou de test intrusif sur un système OT en production sans autorisation écrite, analyse d'impact et plan validé.
- En cas d'arc, fumée, feu, câble tombé, fuite de gaz, alarme d'atmosphère ou incident sur équipement critique : ne pas approcher, protéger à distance et appliquer le plan d'urgence du site.

## Ressources institutionnelles

- INRS — Habilitation électrique : https://www.inrs.fr/risques/electriques/habilitation-electrique.html
- INRS — FAQ habilitation, TBT/BT/HT et opérations : https://www.inrs.fr/risques/electriques/habilitation-electrique-foire-aux-questions.html
- INRS — Prévention du risque électrique : https://www.inrs.fr/risques/electriques/prevention-risque-electrique.html
- RTE — Fonctionnement du réseau de transport : https://www.rte-france.com/bases-electricite/systeme-electrique/comment-fonctionne-transport-electricite
- ANSSI / MesServicesCyber — Classification des systèmes industriels : https://messervices.cyber.gouv.fr/guides/la-cybersecurite-des-systemes-industriels
- ANSSI / MesServicesCyber — Mesures détaillées pour systèmes industriels : https://messervices.cyber.gouv.fr/guides/la-cybersecurite-des-systemes-industriels-mesures-detaillees

Les normes complètes (NF C 18-510, NF C 18-550, IEC 60364, IEC 61850, IEC 62443, IEC 60079 et autres) sont soumises à des éditions et domaines d'application spécifiques. Vérifier les versions en vigueur, les licences, la réglementation locale et les exigences du site avant toute application professionnelle.

## Ce que V56 ne prétend pas faire

- Le catalogue n'est pas exhaustif de toute l'ingénierie électrique mondiale.
- Les contenus ne remplacent pas les calculs, études, essais, certifications et revues de conception.
- Les quiz et cas pratiques mesurent uniquement la compréhension des contenus pédagogiques ; ils ne certifient aucune compétence pratique.
- Aucun branchement à un catalogue technique, SCADA, réseau électrique, base de normes ou source temps réel n'est ajouté.
- Les fiches sont consultables localement dans l'application et ne stockent pas de nouvelles données client.
