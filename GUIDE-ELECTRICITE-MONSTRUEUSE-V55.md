# RepairNow V55 — Encyclopédie atelier électricité (TBT, BT, HT et systèmes spéciaux)

## Positionnement et limites

Ce guide est un support de culture technique, de préparation de diagnostic et de traçabilité. Il ne constitue ni une formation qualifiante, ni une habilitation électrique, ni une autorisation d'accès ou de manœuvre, ni une procédure de travail. Il ne permet pas de réaliser des travaux sous tension, au voisinage de pièces nues, en poste HT, sur une batterie de traction, une chaîne photovoltaïque ou un bus de condensateurs.

En France, les opérations doivent être appréciées selon le Code du travail, les normes applicables (notamment NF C 18-510 pour les installations et ouvrages et NF C 18-550 pour les véhicules et engins à énergie électrique embarquée), le titre d'habilitation exact, les compétences métier, les instructions de l'employeur et les procédures de l'exploitant. Une formation de sensibilisation ou un score dans RepairNow ne délivre aucun titre.

En cas de doute, d'accident, de câble tombé, d'arc, de fumée, de feu ou d'équipement endommagé : ne pas approcher ni toucher, empêcher l'accès depuis une position sûre, alerter l'exploitant et les secours. En France, appeler le 112 ou le 18 selon la situation.

## 1. Socle scientifique

### Grandeurs
- Tension : différence de potentiel, volt (V).
- Courant : débit de charges, ampère (A).
- Résistance : opposition au courant, ohm (Ω).
- Puissance : watt (W). Énergie : joule (J) ou wattheure (Wh).
- Fréquence : hertz (Hz). En alternatif, distinguer valeur efficace (RMS), crête, forme d'onde et déphasage.
- En AC, distinguer puissances active, réactive et apparente. Le facteur de puissance ne se réduit pas toujours au cosinus du déphasage en présence d'harmoniques.

### Lois et modèles
- Loi d'Ohm : U = R × I dans les conditions où le modèle résistif s'applique.
- Lois de Kirchhoff : conservation des courants aux nœuds et des tensions dans les mailles.
- Puissance DC : P = U × I. En AC, les calculs dépendent de la nature de la charge, du déphasage et de la distorsion.
- Effet Joule : échauffement lié au courant et à la résistance ; les conditions thermiques, la section, le matériau, le groupement et la ventilation comptent.

Ces relations servent à comprendre des schémas et des résultats documentés. Elles ne prouvent jamais qu'un circuit est hors tension ou sûr.

## 2. Domaines et environnements

- TBT / BT / HT : catégories réglementaires et normatives à déterminer à partir de l'installation, de la tension, du courant AC/DC et des textes applicables. Ne pas déduire une limite ou une habilitation depuis une fiche générique.
- Monophasé / triphasé : architectures de distribution et charges différentes ; le neutre et le conducteur de protection ont des rôles distincts.
- AC / DC : le courant continu peut maintenir un arc ; les sources DC photovoltaïques, batteries et bus de conversion peuvent rester actives ou chargés.
- Installations fixes, véhicules, photovoltaïque, industrie, réseaux et équipements médicaux ont des cadres et procédures spécifiques.

## 3. Prévention et habilitation en France

Le titre d'habilitation est délivré par l'employeur, pour une tâche et un périmètre définis, après formation théorique et pratique adaptée, évaluation et prise en compte de l'aptitude. Les symboles B/H, chiffres, lettres et attributs précisent le domaine et les opérations. Le symbole seul, sans le champ d'application, ne suffit pas à autoriser une tâche.

La formation préalable à l'habilitation concerne la prévention du risque électrique ; elle ne remplace pas les compétences techniques du métier. Les travaux sous tension relèvent d'un cadre spécialisé et d'une formation spécifique. La TBT ne signifie pas absence de risque : court-circuit, énergie stockée, batterie, humidité et environnement peuvent être dangereux.

## 4. Consignation et VAT — culture de sécurité

La consignation est une démarche organisée et réalisée par des personnes habilitées selon la procédure applicable. Les principes comprennent l'identification de l'équipement et des sources, la séparation, la condamnation, l'identification sur le lieu de travail, la vérification d'absence de tension (VAT) et, lorsque requis, la mise à la terre et en court-circuit. La séquence exacte et les responsabilités dépendent du domaine et de l'installation.

Un multimètre, un voyant ou un tournevis testeur ne remplace pas un vérificateur d'absence de tension dédié. Des batteries, condensateurs, retours réseau, alimentations de secours, induction ou autres énergies peuvent subsister. Cette section n'est pas une procédure opératoire à appliquer seul.

## 5. Installations BT

Sujets à maîtriser en théorie : tableaux et schémas unifilaires ; circuits monophasés/triphasés ; phase, neutre, PE ; régimes TT, TN et IT ; fusibles et disjoncteurs ; différentiels ; parafoudres ; sections et modes de pose ; courant de court-circuit ; pouvoir de coupure ; sélectivité et coordination ; défaut d'isolement ; surcharge ; perte de phase ; chute de tension.

Ne jamais augmenter un calibre, ponter une protection, neutraliser une terre, réarmer en boucle ou ouvrir une armoire sous tension. Les mesures et vérifications relèvent de personnel qualifié et habilité.

## 6. HT, postes et réseaux

Culture technique : production, transport et distribution ; HTA/HTB ; postes et transformateurs ; cellules ; disjoncteurs et sectionneurs ; protections ; parafoudres ; mises à la terre ; induction ; tension de pas et de contact ; arc électrique ; distances et zones de voisinage.

Les distances, accès et manœuvres ne doivent jamais être improvisés : ils dépendent du domaine, de l'ouvrage, de l'exploitant, des textes et de la procédure locale. Ne pas pénétrer dans un poste, approcher un câble tombé, déplacer un conducteur ou actionner un appareillage HT sur la base de ce guide.

## 7. Instruments et métrologie

Comprendre les fonctions et limites des multimètres, pinces, oscilloscopes, sondes différentielles, appareils d'isolement, contrôleurs d'installation et VAT. Les catégories CAT II/III/IV décrivent des environnements de mesure et des niveaux de tenue aux transitoires ; elles ne sont pas des habilitations. Vérifier l'appareil, les cordons, les sondes, les fusibles, la plage et la catégorie selon les instructions fabricant.

Un oscilloscope relié à la terre peut créer un court-circuit si la référence de masse est mal comprise. Un mégohmmètre peut endommager une électronique connectée. Aucun instrument ordinaire ne remplace une procédure de sécurité.

## 8. Électronique de puissance et énergie stockée

Notions : redressement AC/DC ; conversion DC/DC ; inversion DC/AC ; alimentation à découpage ; PFC ; MOSFET/IGBT ; variateurs ; bus continu ; condensateurs ; résistances de décharge ; onduleurs ; chargeurs ; filtres et protections.

Les condensateurs et bus DC peuvent rester chargés après débranchement. Ne jamais court-circuiter ou décharger un condensateur avec un outil ou une méthode improvisée. Respecter les temps d'attente et contrôles définis par le fabricant, par du personnel habilité.

## 9. Photovoltaïque et stockage

Connaître les modules, chaînes série/parallèle, coffrets DC, connecteurs, MPPT, onduleurs, micro-onduleurs, batteries, BMS et retours réseau. Les modules éclairés peuvent continuer à produire malgré une coupure côté AC. Les arcs DC, connecteurs incompatibles et sources multiples sont des risques spécifiques. Les habilitations PV ont un périmètre limité : vérifier les opérations autorisées avec l'employeur et les textes.

## 10. Véhicules électriques et hybrides

Architecture à connaître : batterie de traction, BMS, contacteurs, précharge, bus DC, onduleur, moteur, convertisseur DC/DC, chargeur embarqué, interverrouillage et connecteurs de service. Les opérations relèvent notamment de la NF C 18-550 et d'habilitations propres aux véhicules. Un câble orange est un repère courant, pas une preuve que les autres éléments sont sans danger. Après choc, immersion, incendie, déformation ou odeur anormale près du pack : ne pas toucher et appliquer la procédure constructeur / secours / spécialiste.

## 11. Machines et automatismes

Notions : moteurs asynchrones et synchrones ; contacteurs ; relais ; variateurs ; automates PLC ; capteurs ; circuits de commande ; arrêt d'urgence ; interverrouillages. Un arrêt fonctionnel ou d'urgence n'est pas une consignation. Les machines comportent souvent des énergies électriques, mécaniques, pneumatiques, hydrauliques, thermiques ou gravitaires et des redémarrages automatiques.

## 12. Secours et qualité de l'énergie

ASI/UPS, bypass, groupes électrogènes, inverseurs de source, batteries stationnaires, parafoudres, foudre, harmoniques, THD, déséquilibre, flicker, creux/surtensions, facteur de puissance, compensation réactive, rendement et supervision. Une alimentation de secours peut réalimenter un circuit supposé isolé. Un groupe électrogène ne doit jamais être raccordé de façon improvisée à une installation.

## 13. Domaines spécialisés avancés

### HVDC et interconnexions
Les liaisons HVDC utilisent des stations de conversion (familles LCC ou VSC/MMC), des filtres, transformateurs, protections, câbles terrestres ou sous-marins et systèmes de conduite. Elles associent des équipements AC et DC, de l'énergie stockée et plusieurs sources auxiliaires. Les ouvrages restent des installations HT spécialisées : aucune ouverture, mesure ou manœuvre sans autorisation et procédure de l'exploitant.

### Ferroviaire
Caténaires, troisième rail, sous-stations de traction, retour de courant, pantographes, signalisation et équipements embarqués coexistent. L'absence de train visible ou l'immobilisation d'un véhicule ne prouve jamais l'absence de tension ni ne donne accès à l'emprise. Les règles du gestionnaire d'infrastructure sont impératives.

### Maritime et portuaire
Réseaux AC/DC de bord, groupes, batteries, propulsion, alimentation à quai, courants de fuite, corrosion galvanique, liaisons équipotentielles et environnement salin imposent une conception et des procédures spécifiques au navire et au port. Ne pas improviser une connexion à quai ni travailler en espace humide ou confiné sans autorisation.

### Data centers et installations critiques
Architectures N+1/2N, voies A/B, UPS, STS, PDU, busway, groupes et refroidissement doivent être compris comme un système global. Une redondance peut être partagée ou dégradée. Toute bascule ou déconnexion exige analyse d'impact, procédure de changement, autorisation d'exploitation et plan de retour arrière.

### Locaux médicaux et biomédical
La continuité des soins, la sécurité patient, les liaisons équipotentielles, les systèmes IT médicaux, courants de fuite et contrôles biomédicaux sont essentiels. Un dispositif connecté à un patient ou un local médical critique ne doit jamais être manipulé sans coordination clinique et biomédicale, procédures et validation de remise en service.

## 14. Urgences électriques

Ne pas toucher une victime qui pourrait être encore en contact avec une source électrique. Ne pas approcher un câble tombé ou un arc. Alerter les secours et l'exploitant depuis un endroit sûr, empêcher l'accès sans s'exposer et suivre les consignes des secours. Une électrisation nécessite une évaluation médicale urgente. Ne pas improviser l'extinction d'un feu électrique ou de batterie.

## 15. Références officielles à consulter

- INRS — Risques électriques et habilitation : https://www.inrs.fr/risques/electriques/habilitation-electrique.html
- INRS — FAQ habilitation, TBT, PV et opérations spécifiques : https://www.inrs.fr/risques/electriques/habilitation-electrique-foire-aux-questions.html
- INRS — Prévention du risque électrique : https://www.inrs.fr/risques/electriques/prevention-risque-electrique.html
- INRS — Opérations sur les installations électriques : https://www.inrs.fr/risques/electriques/operations-installations.html
- INRS — Réglementation : https://www.inrs.fr/risques/electriques/reglementation-prevention-risque-electrique.html
- INRS — Consignations et déconsignations (ED 6109) : https://www.inrs.fr/dam/jcr%3A69feb470-6958-4e76-a6bb-f34f673b2b8c/ed6109.pdf

Les normes complètes peuvent être soumises à licence et évoluer. Vérifier leur édition en vigueur et les exigences locales avant toute application professionnelle.

## 16. Plan de progression recommandé

1. Bases électriques et lecture de schémas.
2. Prévention, risques, habilitations et limites de rôle.
3. Protection, terre, régimes de neutre et architecture BT.
4. Métrologie et interprétation des mesures.
5. Consignation : rôles, documents et concepts, sans simulation d'une intervention réelle.
6. Électronique de puissance et énergies stockées.
7. PV, véhicules électrifiés et sources secourues.
8. Réseaux HT, HVDC, ferroviaire, maritime et automatismes : culture technique et reconnaissance des situations à escalader.
9. Data centers, installations médicales et continuité de service.
10. Études de cas, traçabilité et analyse de risque.

**Règle d'or :** RepairNow peut enseigner à reconnaître, comprendre, documenter et escalader. Il ne doit jamais pousser une personne non habilitée à toucher, mesurer, manœuvrer ou réparer une installation dangereuse.
