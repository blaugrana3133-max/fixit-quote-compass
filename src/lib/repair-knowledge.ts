import { electricalSpecialistKnowledge, electricalSpecialistQuiz, electricalSpecialistCases } from './electrical-specialist';
import { mathematicsKnowledge, mathematicsQuiz, mathematicsCases } from './mathematics-specialist';

export const knowledgeCategories = [
  'diagnostic', 'power', 'charging', 'display', 'liquid', 'battery', 'software', 'connectivity', 'quality', 'data', 'electricity', 'mathematics',
] as const;
export type KnowledgeCategory = typeof knowledgeCategories[number];

export type KnowledgeArticle = {
  id: string;
  category: KnowledgeCategory;
  title: string;
  summary: string;
  keywords: string[];
  questions: string[];
  checks: string[];
  stopConditions: string[];
  record: string[];
};

/** General, non-model-specific field guidance. Manufacturer service documentation takes precedence. */
export const repairKnowledge: KnowledgeArticle[] = [
  {
    id: 'methodical-triage', category: 'diagnostic', title: 'Méthode de diagnostic méthodique',
    summary: 'Partir des symptômes observables, reproduire la panne si cela est sûr, puis isoler les causes sans remplacer des pièces au hasard.',
    keywords: ['diagnostic', 'panne', 'intermittent', 'méthode', 'tests', 'reproduction'],
    questions: ['Quel est le symptôme exact et depuis quand ?', 'La panne est-elle permanente ou intermittente ?', 'Quel événement l’a précédée : choc, liquide, mise à jour ou réparation ?', 'Quelles actions ont déjà été tentées et avec quel résultat ?'],
    checks: ['Consigner l’état initial, les accessoires présents et les éventuels dommages visibles.', 'Définir un test simple, reproductible et non destructif pour chaque symptôme.', 'Ne modifier qu’un facteur à la fois et noter le résultat.', 'Distinguer clairement le fait observé, l’hypothèse et le test qui la confirme.'],
    stopConditions: ['Toute odeur de brûlé, fumée, gonflement, chaleur anormale ou trace de liquide près d’un circuit alimenté impose l’arrêt des essais.', 'Ne pas poursuivre si le test risque d’aggraver un dommage ou d’exposer une personne.'],
    record: ['Symptôme initial et conditions de reproduction.', 'Tests réalisés, résultats mesurés et outils utilisés.', 'Hypothèses écartées, cause confirmée ou diagnostic encore incertain.'],
  },
  {
    id: 'power-no-start', category: 'power', title: 'Appareil qui ne démarre plus',
    summary: 'Séparer un défaut d’alimentation, un blocage logiciel et une défaillance interne avant toute conclusion.',
    keywords: ['allumage', 'démarrage', 'écran noir', 'ne démarre pas', 'alimentation', 'power'],
    questions: ['Y a-t-il une vibration, un son, une LED ou une réaction à une commande connue ?', 'Le défaut est-il apparu après une chute, une exposition au liquide ou une intervention ?', 'L’écran reste-t-il noir alors que des signes d’activité sont présents ?'],
    checks: ['Inspecter visuellement le boîtier et le connecteur sans introduire d’objet métallique.', 'Vérifier l’état et la compatibilité des accessoires d’alimentation connus comme fonctionnels, uniquement si aucun signe de dommage ou d’humidité n’est présent.', 'Consigner toute réaction observable sans multiplier les cycles de mise sous tension.'],
    stopConditions: ['Ne pas alimenter un appareil humide, déformé, très chaud ou présentant une batterie gonflée.', 'Ne pas tenter de réinitialisation susceptible d’effacer les données sans accord explicite du client.'],
    record: ['Accessoire et conditions de test.', 'Signes de vie observés et durée du test.', 'État physique et éventuels antécédents de choc ou liquide.'],
  },
  {
    id: 'charging', category: 'charging', title: 'Charge lente ou absence de charge',
    summary: 'Vérifier les facteurs externes et l’état du port avant de suspecter la batterie ou la carte électronique.',
    keywords: ['charge', 'recharge', 'usb', 'connecteur', 'câble', 'adaptateur', 'charge lente'],
    questions: ['Le problème concerne-t-il un seul câble ou plusieurs accessoires compatibles ?', 'Le connecteur présente-t-il du jeu, des débris ou des traces de corrosion ?', 'La charge est-elle interrompue lorsque l’appareil bouge ou chauffe ?'],
    checks: ['Examiner le port sous un éclairage adapté sans gratter ni forcer.', 'Tester un accessoire compatible connu comme fonctionnel si l’appareil est sec et sans dommage visible.', 'Noter les messages affichés et, si disponible, les informations de charge fournies par les outils de diagnostic approuvés.'],
    stopConditions: ['Ne pas brancher si le port est humide, corrodé, brûlé ou déformé.', 'Arrêter immédiatement en cas d’échauffement inhabituel, d’odeur ou de bruit électrique.'],
    record: ['Accessoires utilisés et compatibilité vérifiée.', 'État du port et comportement observé.', 'Charge stable, intermittente, lente ou absente selon le test.'],
  },
  {
    id: 'display-touch', category: 'display', title: 'Écran, affichage et tactile',
    summary: 'Distinguer un dommage physique, un défaut d’affichage et une absence de réponse tactile.',
    keywords: ['écran', 'affichage', 'tactile', 'pixels', 'lignes', 'luminosité', 'vitre'],
    questions: ['L’image est-elle absente, déformée, avec des lignes ou seulement trop sombre ?', 'Le tactile est-il inactif partout ou sur une zone précise ?', 'La vitre ou le châssis présente-t-il une fissure ou une déformation ?'],
    checks: ['Photographier l’état extérieur avant toute manipulation.', 'Noter séparément les symptômes d’affichage et de tactile.', 'Vérifier les réglages accessibles sans effacer de données, si l’appareil reste utilisable.', 'Après intervention, contrôler l’affichage sur plusieurs niveaux de luminosité et tester les zones tactiles de manière méthodique.'],
    stopConditions: ['Ne pas presser une dalle fissurée ni tenter de redresser un châssis déformé.', 'Un châssis gonflé ou soulevé peut signaler une batterie endommagée : arrêter et appliquer la procédure de sécurité batterie.'],
    record: ['Photos avant intervention avec accord du client.', 'Zones affectées et défauts reproduits.', 'Résultats des contrôles après intervention.'],
  },
  {
    id: 'liquid-damage', category: 'liquid', title: 'Exposition à un liquide',
    summary: 'Priorité à la sécurité et à la limitation des dommages ; l’absence de symptôme immédiat ne prouve pas l’absence de corrosion.',
    keywords: ['eau', 'liquide', 'humidité', 'oxydation', 'corrosion', 'mouillé'],
    questions: ['Quel liquide, quelle quantité estimée et à quel moment ?', 'L’appareil était-il allumé ou branché ?', 'Quels symptômes sont apparus immédiatement ou plus tard ?'],
    checks: ['Ne pas connecter l’appareil à une source d’alimentation.', 'Documenter les circonstances et l’état externe sans secouer ni chauffer l’appareil.', 'Suivre la procédure de prise en charge du fabricant et les règles de sécurité de l’atelier.'],
    stopConditions: ['Ne pas charger, chauffer, sécher au sèche-cheveux ou tenter des mises sous tension répétées.', 'Si batterie chaude, gonflée, fumante ou odeur inhabituelle : isoler la zone selon la procédure sécurité de l’atelier et appeler les secours si nécessaire.'],
    record: ['Nature du liquide déclarée, heure approximative et appareil alimenté ou non.', 'Symptômes et signes visibles.', 'Mesures de sécurité prises et décision de mise en quarantaine ou d’expertise.'],
  },
  {
    id: 'battery-safety', category: 'battery', title: 'Batteries lithium : sécurité et signaux d’alerte',
    summary: 'Une batterie endommagée peut présenter un risque d’incendie. Ne jamais improviser une procédure de retrait ou de stockage.',
    keywords: ['batterie', 'gonflée', 'lithium', 'chaleur', 'fumée', 'odeur', 'autonomie'],
    questions: ['Le boîtier est-il bombé ou l’écran se soulève-t-il ?', 'Une chaleur inhabituelle, une odeur, un sifflement ou de la fumée sont-ils présents ?', 'L’appareil a-t-il subi un choc, une perforation ou une exposition au liquide ?'],
    checks: ['Faire une inspection visuelle sans appuyer sur la batterie ni le châssis.', 'Appliquer les consignes de sécurité et de stockage du fabricant et de l’atelier.', 'Utiliser uniquement du personnel formé et un équipement adapté pour toute intervention sur batterie.'],
    stopConditions: ['Ne pas charger, perforer, plier, comprimer, chauffer ou tenter de retirer une batterie gonflée ou endommagée.', 'En cas de fumée, feu ou emballement thermique suspecté, s’éloigner et appliquer le plan d’urgence local.'],
    record: ['Signes visibles et circonstances rapportées.', 'Personnes informées et procédure de sécurité appliquée.', 'Filière de traitement ou d’élimination conforme retenue.'],
  },
  {
    id: 'thermal', category: 'battery', title: 'Surchauffe et consommation anormale',
    summary: 'Identifier les conditions de survenue et différencier une sollicitation logicielle d’un échauffement anormal potentiellement dangereux.',
    keywords: ['surchauffe', 'chauffe', 'température', 'autonomie', 'consommation', 'redémarrage'],
    questions: ['La chaleur apparaît-elle au repos, en charge ou pendant une tâche précise ?', 'La zone chaude est-elle localisée ?', 'Y a-t-il gonflement, odeur, déformation ou arrêt spontané ?'],
    checks: ['Ne pas reproduire le défaut si la température est anormale ou si un signe de batterie endommagée est présent.', 'Si aucun signal de danger n’est présent, consigner le contexte logiciel et les accessoires utilisés.', 'Comparer les observations dans des conditions identiques, sans dépasser les limites du fabricant.'],
    stopConditions: ['Arrêter l’usage et la charge en cas de chaleur inhabituelle, gonflement, odeur ou déformation.', 'Ne jamais refroidir brutalement un appareil ni le placer dans un réfrigérateur ou congélateur.'],
    record: ['Contexte de survenue et durée.', 'Zone concernée et signes associés.', 'Mesures ou messages d’alerte observés.'],
  },
  {
    id: 'software-update', category: 'software', title: 'Bugs logiciels, lenteurs et redémarrages',
    summary: 'Rechercher une corrélation avec une application, un réglage ou une mise à jour avant toute opération destructive.',
    keywords: ['logiciel', 'mise à jour', 'lent', 'blocage', 'redémarrage', 'application', 'système'],
    questions: ['Le problème a-t-il commencé après une mise à jour ou l’installation d’une application ?', 'Est-il limité à une application ou touche-t-il tout le système ?', 'Le stockage disponible ou les messages système signalent-ils une anomalie ?'],
    checks: ['Recueillir la version du système et les messages exacts.', 'Reproduire le défaut avec une séquence simple et documentée.', 'Privilégier les vérifications réversibles et les outils officiels du fabricant.', 'Confirmer la sauvegarde et l’accord écrit avant toute réinitialisation ou opération pouvant effacer des données.'],
    stopConditions: ['Ne pas installer de micrologiciel non officiel ni contourner les protections du fabricant.', 'Ne pas lancer d’effacement, restauration ou mise à jour risquée sans consentement et plan de sauvegarde convenu.'],
    record: ['Version système et application concernée.', 'Étapes de reproduction et messages d’erreur.', 'Sauvegarde confirmée, consentement et résultat de chaque action.'],
  },
  {
    id: 'connectivity', category: 'connectivity', title: 'Wi-Fi, Bluetooth et réseau mobile',
    summary: 'Isoler le problème entre l’appareil, le réseau, les réglages et l’environnement.',
    keywords: ['wifi', 'wi-fi', 'bluetooth', 'réseau', '4g', '5g', 'connexion', 'signal'],
    questions: ['Le défaut touche-t-il un seul réseau ou plusieurs ?', 'D’autres appareils fonctionnent-ils au même endroit ?', 'Le problème est-il apparu après une chute, une mise à jour ou un changement de carte SIM ?'],
    checks: ['Noter le type de réseau, le lieu et l’heure du défaut.', 'Comparer avec un autre réseau ou accessoire autorisé, sans modifier les comptes du client.', 'Vérifier les réglages de connexion et les éventuelles restrictions connues du fournisseur.'],
    stopConditions: ['Ne pas demander ni consigner de mot de passe, code à usage unique ou identifiant confidentiel.', 'Ne pas réinitialiser les paramètres réseau sans expliquer les conséquences possibles et obtenir l’accord.'],
    record: ['Réseau et environnement testés.', 'Résultat comparatif et intensité/indication disponible.', 'Réglages modifiés et accord du client.'],
  },
  {
    id: 'camera-audio', category: 'diagnostic', title: 'Caméra, microphone et haut-parleurs',
    summary: 'Localiser le symptôme par fonction et application, en distinguant un réglage logiciel d’un défaut matériel.',
    keywords: ['caméra', 'photo', 'microphone', 'micro', 'haut-parleur', 'son', 'audio'],
    questions: ['Le défaut concerne-t-il une seule application ou plusieurs ?', 'Le son est-il absent, faible, déformé ou intermittent ?', 'La caméra affiche-t-elle une image noire, floue ou un message d’erreur ?'],
    checks: ['Tester les fonctions avec les outils intégrés ou applications fiables autorisées.', 'Vérifier les autorisations et réglages sans accéder au contenu privé.', 'Inspecter les ouvertures sans introduire d’objet ni de liquide.'],
    stopConditions: ['Ne pas enregistrer d’audio, vidéo ou photo personnelle sans consentement explicite.', 'Ne pas souffler de l’air comprimé ou injecter un produit dans les ouvertures sans procédure fabricant.'],
    record: ['Fonction et application testées.', 'Résultat et message affiché.', 'Autorisations ou réglages modifiés avec accord.'],
  },
  {
    id: 'data-privacy', category: 'data', title: 'Données personnelles et confidentialité',
    summary: 'Limiter l’accès aux données au strict nécessaire et protéger les informations du client à chaque étape.',
    keywords: ['données', 'confidentialité', 'mot de passe', 'sauvegarde', 'photos', 'rgpd', 'vie privée'],
    questions: ['Quelles données sont strictement nécessaires au diagnostic ?', 'Une sauvegarde existe-t-elle et le client l’a-t-il vérifiée ?', 'Le client a-t-il compris les risques de perte de données ?'],
    checks: ['Demander au client de déverrouiller lui-même l’appareil lorsque possible.', 'Ne jamais demander de communiquer un mot de passe, code PIN ou code à usage unique au réparateur.', 'Utiliser un mode maintenance ou un profil de test si le fabricant le propose.', 'Limiter les photos et notes aux informations techniques nécessaires et les protéger.'],
    stopConditions: ['Ne pas parcourir, copier ou conserver des contenus personnels non nécessaires.', 'Ne pas promettre une récupération de données certaine ; formaliser les limites et risques.'],
    record: ['Consentements, sauvegarde déclarée et périmètre d’accès convenu.', 'Opérations pouvant affecter les données et accord préalable.', 'Données techniques conservées et durée prévue selon la politique applicable.'],
  },
  {
    id: 'post-repair-qa', category: 'quality', title: 'Contrôle qualité après réparation',
    summary: 'Valider les fonctions liées à la panne initiale et les fonctions susceptibles d’avoir été affectées par l’intervention.',
    keywords: ['qualité', 'test final', 'contrôle', 'validation', 'garantie', 'compte rendu'],
    questions: ['Quel était le symptôme initial et comment était-il reproduit ?', 'Quelles fonctions ont été manipulées pendant l’intervention ?', 'Quelles limites de test ou pièces non remplacées doivent être signalées ?'],
    checks: ['Rejouer le test initial dans des conditions comparables.', 'Contrôler les fonctions voisines concernées par le démontage ou le remplacement.', 'Vérifier l’état extérieur, les alertes et les accessoires rendus.', 'Faire relire le compte rendu et expliquer au client les résultats et limites.'],
    stopConditions: ['Ne pas déclarer la réparation réussie si le défaut initial n’a pas été retesté ou si un contrôle essentiel échoue.', 'Ne pas affirmer une étanchéité ou une certification restaurée sans procédure et preuve conformes au fabricant.'],
    record: ['Tests avant/après et résultats.', 'Pièces remplacées, références et traçabilité.', 'Limites, recommandations, garantie applicable et validation client.'],
  },
  {
    id: 'estimate-communication', category: 'quality', title: 'Devis clair et communication client',
    summary: 'Présenter les faits, les hypothèses, les options et les incertitudes de façon compréhensible avant de commencer.',
    keywords: ['devis', 'prix', 'communication', 'client', 'consentement', 'délai'],
    questions: ['Le diagnostic est-il confirmé ou reste-t-il une hypothèse ?', 'Quelles pièces, opérations et exclusions sont prévues ?', 'Quels risques, délais ou coûts supplémentaires éventuels doivent être expliqués ?'],
    checks: ['Décrire séparément main-d’œuvre, pièces et frais éventuels.', 'Indiquer la durée de validité, les délais estimés et les conditions de garantie.', 'Obtenir l’acceptation du devis avant toute opération facturable.', 'Contacter le client et demander un nouvel accord si le périmètre ou le prix change.'],
    stopConditions: ['Ne pas effectuer de travaux supplémentaires non autorisés.', 'Ne pas annoncer une date ou une cause certaine lorsque les éléments ne le permettent pas.'],
    record: ['Devis communiqué et acceptation horodatée.', 'Options refusées et limites acceptées.', 'Toute modification de périmètre et nouvel accord.'],
  },  {
    id: 'intermittent-faults', category: 'diagnostic', title: 'Pannes intermittentes et diagnostic reproductible',
    summary: 'Transformer un symptôme aléatoire en observations comparables sans provoquer de contrainte mécanique ou thermique risquée.',
    keywords: ['intermittent', 'aléatoire', 'faux contact', 'reproductible', 'journal', 'conditions'],
    questions: ['À quelle fréquence le défaut apparaît-il et dans quelles conditions d’usage ?', 'Le défaut dépend-il d’un mouvement, d’un accessoire, d’une application ou d’un niveau de charge ?', 'Le client peut-il décrire une séquence précise juste avant la panne ?'],
    checks: ['Créer une fiche d’observation avec date, contexte, état de charge déclaré et résultat.', 'Comparer une seule variable à la fois dans les limites de fonctionnement du fabricant.', 'Éviter de plier, tordre, chauffer, refroidir ou secouer l’appareil pour provoquer le défaut.', 'Utiliser les journaux ou diagnostics intégrés autorisés, sans collecter de contenu personnel.'],
    stopConditions: ['Arrêter si la reproduction exige une contrainte physique, une température anormale ou une alimentation d’un appareil suspect.', 'Ne pas conclure à un faux contact sans observation ou test probant.'],
    record: ['Conditions exactes de reproduction et fréquence.', 'Variables modifiées et résultats de chaque essai.', 'Niveau de confiance du diagnostic et éléments encore inconnus.'],
  },
  {
    id: 'esd-workspace', category: 'quality', title: 'Prévention des décharges électrostatiques (ESD)',
    summary: 'Réduire le risque de dommages invisibles aux composants sensibles en appliquant les règles ESD de l’atelier.',
    keywords: ['esd', 'électricité statique', 'bracelet', 'tapis', 'composants', 'carte mère'],
    questions: ['Le poste de travail est-il équipé et contrôlé selon la procédure ESD de l’atelier ?', 'Les composants déposés sont-ils protégés dans un emballage adapté ?', 'L’opérateur connaît-il les limites et la méthode de vérification du matériel ESD ?'],
    checks: ['Appliquer le plan ESD documenté du lieu de travail et les consignes du fabricant.', 'Utiliser uniquement des équipements ESD adaptés, entretenus et vérifiés selon leur notice.', 'Manipuler les cartes par leurs bords lorsque la procédure le prévoit et éviter de toucher les contacts.', 'Séparer les composants sensibles des matériaux générateurs de charges.'],
    stopConditions: ['Ne pas intervenir sur une carte sensible si les protections ESD requises sont indisponibles ou défectueuses.', 'Ne jamais improviser une mise à la terre ou utiliser un équipement ESD endommagé.'],
    record: ['Poste et équipements ESD utilisés.', 'Contrôles ou vérifications de poste requis par la procédure.', 'Anomalies constatées et mesures correctives.'],
  },
  {
    id: 'parts-compatibility', category: 'quality', title: 'Compatibilité et traçabilité des pièces',
    summary: 'Vérifier la référence exacte et les limites fonctionnelles d’une pièce avant de l’installer ou de la présenter comme équivalente.',
    keywords: ['compatibilité', 'référence', 'pièce', 'OEM', 'origine', 'équivalent', 'traçabilité'],
    questions: ['La référence correspond-elle au modèle, à la variante régionale et à la révision concernés ?', 'La pièce est-elle neuve, reconditionnée, d’occasion ou compatible tierce ?', 'Des fonctions, calibrations ou avertissements peuvent-ils différer après remplacement ?'],
    checks: ['Comparer la référence avec la documentation et les catalogues fiables du fabricant ou du fournisseur.', 'Vérifier la provenance, l’état, les conditions de garantie et la politique de retour.', 'Informer le client de la nature de la pièce et des fonctions dont la compatibilité n’est pas confirmée.', 'Conserver la référence de la pièce réellement installée et le fournisseur.'],
    stopConditions: ['Ne pas installer une pièce dont la compatibilité ou la provenance est douteuse.', 'Ne pas promettre une fonction, une calibration ou une résistance à l’eau non vérifiée.'],
    record: ['Modèle exact et variante identifiés.', 'Référence, lot, état et fournisseur de la pièce.', 'Compatibilités vérifiées, limites et information donnée au client.'],
  },
  {
    id: 'connectors-flex', category: 'charging', title: 'Connecteurs, nappes et dommages mécaniques',
    summary: 'Prévenir les dommages secondaires lors de l’inspection de connecteurs et liaisons internes.',
    keywords: ['nappe', 'connecteur', 'flex', 'broche', 'port', 'mécanique', 'corrosion'],
    questions: ['Le défaut est-il apparu après un choc, une torsion ou une intervention ?', 'Le connecteur présente-t-il des broches déformées, une corrosion ou un verrouillage endommagé ?', 'La documentation du modèle décrit-elle un verrou ou une méthode spécifique ?'],
    checks: ['Consulter la documentation de service du modèle avant toute déconnexion.', 'Inspecter sous éclairage adapté sans forcer ni gratter les contacts.', 'Utiliser les outils adaptés et protéger les nappes contre les plis et tractions.', 'Comparer les photos avant/après lorsque cela est autorisé et utile.'],
    stopConditions: ['Arrêter en cas de connecteur arraché, broche déformée, corrosion importante ou résistance mécanique inattendue.', 'Ne pas forcer un verrou ou une nappe dont le sens de déconnexion n’est pas confirmé.'],
    record: ['Zone inspectée et état initial.', 'Dommages constatés et méthode autorisée utilisée.', 'Pièce ou connecteur à remplacer et limites de réparation.'],
  },
  {
    id: 'biometrics-calibration', category: 'display', title: 'Capteurs, biométrie et calibrations',
    summary: 'Identifier les fonctions qui peuvent dépendre d’un appairage, d’une calibration ou d’une procédure logicielle officielle.',
    keywords: ['biométrie', 'empreinte', 'face id', 'capteur', 'calibration', 'appairage', 'proximité'],
    questions: ['Quelle fonction précise est affectée et quel message est affiché ?', 'La pièce remplacée est-elle liée à une fonction de sécurité ou appairée au dispositif ?', 'Une procédure officielle de calibration ou de configuration est-elle disponible pour ce modèle ?'],
    checks: ['Consulter la documentation fabricant et vérifier les restrictions de réparation du modèle exact.', 'Tester uniquement avec l’accord du client et sans collecter de données biométriques.', 'Distinguer une panne matérielle d’une calibration non effectuée ou d’une limitation logicielle.', 'Informer le client avant intervention si une fonction peut rester indisponible.'],
    stopConditions: ['Ne pas contourner les mécanismes de sécurité, d’appairage ou d’authentification.', 'Ne pas promettre la restauration d’une fonction biométrique sans procédure officielle et résultat vérifié.'],
    record: ['Fonction concernée et message observé.', 'Procédure officielle consultée et étape réalisée.', 'Résultat du test et éventuelle limitation expliquée au client.'],
  },
  {
    id: 'network-isolation', category: 'connectivity', title: 'Isoler une panne réseau',
    summary: 'Distinguer un problème de couverture, de configuration, de carte SIM ou de matériel sans modifier les données inutilement.',
    keywords: ['réseau', 'sim', 'esim', 'opérateur', 'antenne', 'wifi', 'bluetooth', 'couverture'],
    questions: ['Le problème concerne-t-il un seul réseau ou plusieurs lieux et opérateurs ?', 'Les autres appareils fonctionnent-ils au même endroit ?', 'Le problème touche-t-il les appels, les données mobiles, le Wi-Fi ou le Bluetooth ?'],
    checks: ['Noter le message exact et les conditions géographiques générales sans conserver de localisation précise inutile.', 'Comparer avec un autre réseau ou accessoire autorisé, lorsque cela est possible et consenti.', 'Vérifier les réglages non destructifs et les incidents opérateur connus avant toute réinitialisation.', 'Ne pas supprimer un profil eSIM ou réinitialiser les paramètres réseau sans accord et explication des conséquences.'],
    stopConditions: ['Ne pas modifier ou supprimer un profil opérateur sans validation explicite du client.', 'Ne pas ouvrir l’appareil avant d’avoir écarté les causes externes et consulté la procédure du modèle.'],
    record: ['Fonction réseau affectée, lieu/contexte approximatif et message.', 'Comparaisons effectuées et résultats.', 'Réglages modifiés avec accord et étapes restant à confirmer.'],
  },
  {
    id: 'water-resistance', category: 'quality', title: 'Étanchéité et fermeture après intervention',
    summary: 'Ne pas assimiler un joint neuf ou une fermeture visuelle correcte à une étanchéité certifiée.',
    keywords: ['étanchéité', 'eau', 'joint', 'adhésif', 'IP', 'résistance eau', 'fermeture'],
    questions: ['Le modèle possède-t-il une classification ou une consigne fabricant applicable ?', 'Les joints et adhésifs sont-ils prévus pour la référence exacte ?', 'Un test d’étanchéité adapté et documenté est-il disponible après intervention ?'],
    checks: ['Consulter les instructions de remplacement des joints et de fermeture du fabricant.', 'Utiliser les consommables adaptés et respecter la méthode de préparation spécifiée.', 'Effectuer uniquement les tests prévus par une procédure et un équipement adaptés.', 'Expliquer au client toute limite si la résistance à l’eau n’a pas été vérifiée.'],
    stopConditions: ['Ne jamais déclarer une étanchéité restaurée sur la seule base d’une inspection visuelle.', 'Ne pas immerger un appareil pour tester une réparation sans procédure et équipement appropriés.'],
    record: ['Consommables et références employés.', 'Procédure de fermeture et contrôle réellement effectué.', 'Résultat du test ou mention explicite de l’absence de certification.'],
  },
  {
    id: 'repair-evidence', category: 'diagnostic', title: 'Preuves, photos et niveau de confiance',
    summary: 'Rendre le diagnostic vérifiable en séparant les observations, les hypothèses, les mesures et la conclusion.',
    keywords: ['preuve', 'photo', 'mesure', 'hypothèse', 'confiance', 'rapport', 'diagnostic'],
    questions: ['Quel élément observable soutient chaque hypothèse ?', 'La mesure est-elle associée à un outil, une unité et des conditions connues ?', 'Quelles informations manquent encore pour confirmer la cause ?'],
    checks: ['Utiliser une grille simple : fait observé, hypothèse, test, résultat, conclusion.', 'Photographier uniquement les zones techniques nécessaires avec l’accord approprié.', 'Noter les outils, conditions et limites de mesure ; ne pas inventer de valeur de référence.', 'Exprimer la conclusion comme confirmée, probable ou indéterminée selon les preuves.'],
    stopConditions: ['Ne pas transformer une corrélation ou un symptôme en cause certaine sans preuve suffisante.', 'Ne pas conserver de photo contenant des données personnelles non nécessaires.'],
    record: ['Faits et preuves associés à chaque hypothèse.', 'Outil, conditions et résultat des mesures.', 'Niveau de confiance, incertitudes et prochaine vérification.'],
  },
  {
    id: 'usb-c-power-negotiation', category: 'charging', title: 'Diagnostic avancé de la charge USB-C',
    summary: 'Distinguer accessoire, connecteur, négociation d’alimentation et circuit interne en privilégiant les contrôles non destructifs.',
    keywords: ['usb-c', 'type-c', 'pd', 'power delivery', 'charge rapide', 'négociation', 'câble', 'chargeur', 'puissance'],
    questions: ['Le défaut apparaît-il avec un seul câble, chargeur ou adaptateur ?', 'La charge fonctionne-t-elle à faible puissance mais pas avec un chargeur rapide compatible ?', 'Le connecteur présente-t-il un jeu, une contamination, une corrosion ou une déformation ?', 'Le modèle prend-il en charge le protocole et la puissance de l’accessoire utilisé ?'],
    checks: ['Confirmer les spécifications de charge du modèle dans la documentation fabricant, sans supposer qu’un port USB-C implique une même puissance ou un même protocole.', 'Comparer avec un câble et un adaptateur de référence, compatibles et en bon état.', 'Inspecter visuellement le port sous éclairage adapté ; ne pas gratter les contacts ni introduire d’objet métallique.', 'Si un analyseur USB est utilisé, choisir un outil adapté et interpréter les valeurs selon le protocole et les spécifications du modèle.', 'Séparer les observations de négociation, de courant, de tension et de température ; une mesure isolée ne suffit pas à désigner le composant fautif.'],
    stopConditions: ['Ne pas connecter ni charger un appareil humide, déformé, anormalement chaud ou présentant un signe de batterie endommagée.', 'Arrêter si le connecteur chauffe, produit une odeur, présente des traces d’arc ou si l’accessoire devient anormalement chaud.', 'Ne jamais court-circuiter les broches, forcer un connecteur ou injecter une tension hors procédure constructeur.'],
    record: ['Modèle exact, variantes et spécifications de charge consultées.', 'Accessoires de référence utilisés et résultats comparatifs.', 'Outil de mesure, protocole identifié, valeurs observées et conditions.', 'Conclusion confirmée, hypothèse restante ou besoin d’escalade.'],
  },
  {
    id: 'camera-audio-diagnosis', category: 'quality', title: 'Diagnostic des caméras, microphones et haut-parleurs',
    summary: 'Isoler les défauts de module, connectique, obstruction, configuration ou logiciel sans exposer les données privées du client.',
    keywords: ['caméra', 'appareil photo', 'microphone', 'micro', 'haut-parleur', 'audio', 'focus', 'mise au point', 'son'],
    questions: ['Le défaut touche-t-il un seul module ou toutes les caméras et sorties audio ?', 'Le symptôme est-il reproductible dans une application système et dans une autre application autorisée ?', 'Le défaut est-il apparu après un choc, une exposition au liquide ou une réparation ?', 'Un message d’autorisation, de calibration ou d’erreur est-il affiché ?'],
    checks: ['Vérifier les autorisations et réglages non destructifs avant toute ouverture.', 'Inspecter les lentilles, grilles et ouvertures sans introduire d’objet ni appliquer de liquide non prévu.', 'Tester aperçu, mise au point, bascule entre modules et lecture audio avec un contenu neutre et l’accord du client.', 'Consulter la procédure du modèle pour les modules appairés, les calibrations et les restrictions logicielles.', 'Comparer les résultats avant/après dans les mêmes conditions et ne conserver aucun enregistrement personnel inutile.'],
    stopConditions: ['Arrêter en cas de trace de liquide, corrosion, connecteur arraché ou dommage mécanique pouvant s’aggraver.', 'Ne pas enregistrer de conversation, prendre de photo privée ou consulter le contenu personnel pour réaliser un test.', 'Ne pas promettre la restauration d’une fonction nécessitant une calibration ou un appairage non disponible.'],
    record: ['Fonction et module concernés, message exact et conditions de test.', 'Applications et autorisations utilisées, avec accord.', 'Procédure officielle de calibration consultée et résultat.', 'Limites fonctionnelles restantes expliquées au client.'],
  },
  {
    id: 'wireless-charging', category: 'charging', title: 'Diagnostic de la recharge sans fil',
    summary: 'Séparer l’alignement, les accessoires, les réglages, la température et le récepteur interne sans supposer que tout appareil compatible Qi se comporte de façon identique.',
    keywords: ['qi', 'qi2', 'recharge sans fil', 'induction', 'bobine', 'chargeur sans fil', 'alignement', 'magnetique'],
    questions: ['Le modèle prend-il officiellement en charge la recharge sans fil et à quelle norme ?', 'Le défaut apparaît-il avec un seul socle ou plusieurs accessoires compatibles ?', 'Une coque, un accessoire magnétique ou un objet métallique est-il interposé ?', 'La charge s’interrompt-elle après échauffement ou reste-t-elle absente dès le départ ?'],
    checks: ['Vérifier la prise en charge et les limites du modèle exact dans la documentation fabricant.', 'Tester un socle et une alimentation de référence compatibles, en respectant les consignes du fabricant.', 'Retirer les accessoires non nécessaires et positionner l’appareil selon les repères du chargeur.', 'Comparer les messages, l’icône de charge et la stabilité sans multiplier les cycles ni provoquer un échauffement.', 'Après ouverture, inspecter uniquement selon la procédure du modèle : bobine, nappe, connecteur, adhésifs et éventuels dommages.'],
    stopConditions: ['Arrêter en cas de chaleur anormale, odeur, déformation, batterie suspecte ou trace de liquide.', 'Ne pas placer d’objet métallique entre l’appareil et le chargeur ni poursuivre un essai qui chauffe anormalement.', 'Ne pas conclure à une bobine défectueuse avant d’avoir écarté le socle, l’alimentation, l’alignement et les limites de compatibilité.'],
    record: ['Modèle exact, norme et puissance prises en charge selon le fabricant.', 'Socle, alimentation, coque et position utilisés pour le test.', 'Messages, stabilité, température anormale éventuelle et conditions d’arrêt.', 'Résultat comparatif et hypothèses restantes.'],
  },
  {
    id: 'location-sensors', category: 'connectivity', title: 'GPS, localisation et capteurs de proximité',
    summary: 'Distinguer couverture et environnement, autorisations, réglages, obstruction et défaut matériel en limitant la collecte de données personnelles.',
    keywords: ['gps', 'gnss', 'localisation', 'position', 'boussole', 'proximité', 'accéléromètre', 'gyroscope', 'capteur'],
    questions: ['Le défaut concerne-t-il la précision, la disponibilité ou une application particulière ?', 'Le symptôme est-il reproductible dans un environnement dégagé et avec une application système autorisée ?', 'Le problème est-il apparu après un choc, une ouverture, une pose de coque ou une mise à jour ?', 'Un capteur précis est-il concerné ou plusieurs fonctions de mouvement/localisation ?'],
    checks: ['Demander l’accord avant tout test de localisation et éviter d’enregistrer des coordonnées ou trajets.', 'Vérifier les autorisations, réglages de localisation, mode économie d’énergie et restrictions de l’application.', 'Comparer dans des conditions environnementales comparables ; les bâtiments et obstacles peuvent dégrader le signal.', 'Consulter les diagnostics et procédures du fabricant pour les capteurs et calibrations du modèle exact.', 'Après intervention, rejouer les mêmes tests autorisés et comparer les résultats sans conserver de données de déplacement.'],
    stopConditions: ['Ne pas suivre, enregistrer ou partager la position du client au-delà du test explicitement accepté.', 'Ne pas lancer de calibration non documentée ni ouvrir l’appareil avant les vérifications logicielles et environnementales.', 'Arrêter si un dommage mécanique, liquide ou une batterie suspecte rend les essais dangereux.'],
    record: ['Fonction et capteur concernés, application et autorisations utilisées.', 'Conditions générales de test, sans historique de localisation.', 'Procédure officielle de calibration consultée et résultat.', 'Limites du test et conclusion au niveau de preuve disponible.'],
  },
  {
    id: 'backup-data-transfer', category: 'data', title: 'Sauvegarde et transfert des données avant réparation',
    summary: 'Préparer une intervention en protégeant les données, en clarifiant les responsabilités et en évitant les promesses de récupération.',
    keywords: ['sauvegarde', 'backup', 'transfert', 'migration', 'données', 'photos', 'cloud', 'réinitialisation', 'effacement'],
    questions: ['La réparation exige-t-elle réellement un effacement, une réinitialisation ou un remplacement de carte ?', 'Le client a-t-il vérifié lui-même la date et le contenu de sa sauvegarde ?', 'Les données sont-elles accessibles et le client souhaite-t-il une aide au transfert ?', 'Quelles données ou quels services ne sont pas inclus dans une sauvegarde standard ?'],
    checks: ['Expliquer les risques de perte avant toute opération susceptible d’effacer ou de rendre les données inaccessibles.', 'Laisser le client saisir lui-même ses identifiants et codes ; ne pas les demander, noter ou photographier.', 'Faire confirmer par le client la sauvegarde et les éléments importants qu’il souhaite préserver.', 'Obtenir un accord explicite et traçable avant réinitialisation, restauration ou transfert.', 'Limiter l’accès aux données au strict nécessaire et supprimer les copies temporaires selon la politique de l’atelier.'],
    stopConditions: ['Ne jamais promettre une récupération garantie ni lancer une opération destructive sans accord explicite.', 'Ne pas conserver de mot de passe, PIN, code à usage unique, clé de récupération ou copie de données personnelles.', 'Si les données sont irremplaçables et qu’aucune sauvegarde vérifiée n’existe, suspendre toute opération risquant de les effacer et expliquer les options.'],
    record: ['Information donnée sur les risques et accord obtenu.', 'Sauvegarde déclarée par le client et date qu’il a lui-même vérifiée.', 'Opérations autorisées, périmètre et limites annoncées.', 'Copies temporaires créées et procédure de suppression appliquée.'],
  },
  {
    id: 'display-panel-diagnostics', category: 'display', title: 'Diagnostic avancé des dalles OLED et LCD',
    summary: 'Distinguer un défaut de dalle, de rétroéclairage, de liaison ou de traitement logiciel avec des observations reproductibles et sans solliciter excessivement l’écran.',
    keywords: ['oled', 'lcd', 'amoled', 'rétroéclairage', 'burn-in', 'marquage', 'rétention image', 'pixels morts', 'lignes', 'teinte', 'uniformité', 'luminosité', 'dalle'],
    questions: ['Le défaut est-il visible en permanence, seulement à faible luminosité ou après affichage prolongé d’un élément fixe ?', 'S’agit-il de lignes, zones noires, scintillement, teinte, taches, pixels anormaux ou image rémanente ?', 'Le défaut apparaît-il dans plusieurs applications et sur les écrans système ?', 'L’écran a-t-il été remplacé récemment, subi un choc, une pression ou une exposition à un liquide ?', 'Le modèle utilise-t-il une dalle OLED ou LCD et quelles limites de test indique sa documentation ?'],
    checks: ['Identifier la technologie de dalle à partir de la documentation du modèle exact ; ne pas déduire OLED ou LCD de la seule apparence.', 'Photographier le symptôme avec l’accord du client et noter luminosité, contenu affiché, durée et conditions de reproduction.', 'Afficher brièvement des fonds unis neutres et des niveaux de gris via une fonction de test fiable, sans laisser une image fixe prolongée ni utiliser une luminosité extrême.', 'Comparer le défaut dans plusieurs écrans et applications ; si c’est possible sans risque, comparer une capture d’écran sur un autre appareil pour distinguer contenu rendu et anomalie physique de la dalle.', 'Sur LCD, distinguer une absence d’image avec rétroéclairage défaillant d’une image présente mais difficile à voir ; ne pas conclure sans procédure de service adaptée.', 'Sur OLED, distinguer une rétention potentiellement temporaire d’un marquage persistant ; un test bref ne suffit pas toujours à établir la cause ni la réversibilité.', 'Après remplacement, vérifier la référence exacte, les connecteurs, les fonctions et calibrations prévues par le fabricant.'],
    stopConditions: ['Ne pas appuyer, plier, chauffer ou tenter de masser une dalle pour faire disparaître un défaut.', 'Arrêter si le châssis est déformé, si l’écran se soulève ou si un signe de batterie gonflée apparaît ; appliquer la procédure de sécurité batterie.', 'Ne pas prolonger les tests par des images fixes, des cycles répétés ou une luminosité extrême.', 'Ne pas promettre qu’une rétention ou un marquage est réversible sans diagnostic et documentation propres au modèle.'],
    record: ['Technologie de dalle et référence de pièce confirmées ou restant à confirmer.', 'Symptôme observé, conditions, luminosité et écrans où il apparaît.', 'Photos autorisées, tests effectués et résultats comparatifs.', 'Distinction entre constat, hypothèse logicielle et suspicion matérielle.', 'Calibration ou procédure constructeur requise, limites et information donnée au client.'],
  },
  {
    id: 'liquid-ingress-assessment', category: 'liquid', title: 'Évaluation approfondie après infiltration de liquide',
    summary: 'Structurer la prise en charge d’un appareil exposé à un liquide : sécurité, chronologie, documentation et décision d’escalade, sans alimentation ni nettoyage improvisé.',
    keywords: ['infiltration', 'liquide', 'corrosion', 'oxydation', 'humidité', 'indicateur liquide', 'contamination', 'résidu', 'salinité', 'boisson', 'sucrée'],
    questions: ['Quel liquide est en cause selon le client : eau douce, boisson, eau salée, produit de nettoyage ou liquide inconnu ?', 'L’appareil était-il allumé, en charge ou connecté à un accessoire au moment de l’exposition ?', 'Combien de temps s’est écoulé et quelles actions ont déjà été tentées ?', 'Des fonctions ont-elles cessé immédiatement ou progressivement ?', 'Les données sont-elles prioritaires et une sauvegarde a-t-elle été vérifiée par le client ?'],
    checks: ['Ne pas connecter, charger ni tenter de démarrer l’appareil ; retirer uniquement les accessoires externes si cela peut être fait sans risque.', 'Consigner la chronologie déclarée, le type de liquide et les tentatives antérieures sans présenter ces déclarations comme des mesures vérifiées.', 'Photographier les dommages externes et les indicateurs visibles uniquement si la procédure du fabricant le prévoit et avec les autorisations requises.', 'Faire évaluer l’appareil hors tension par une personne formée selon la procédure de service du modèle exact ; l’inspection visuelle externe ne permet pas d’exclure une contamination interne.', 'Distinguer corrosion visible, résidus, indicateur d’exposition et panne fonctionnelle : aucun de ces éléments pris isolément ne prouve l’étendue complète des dommages.', 'Établir avec le client la priorité entre sécurité, préservation des données et remise en service avant toute opération supplémentaire.'],
    stopConditions: ['Ne pas alimenter un appareil potentiellement humide, même brièvement, et ne pas multiplier les essais de démarrage.', 'Ne pas utiliser riz, four, sèche-cheveux, chauffage direct, air comprimé ou immersion dans un produit de nettoyage comme méthode improvisée.', 'Ne pas gratter les contacts, brosser une carte ou appliquer un solvant sans procédure documentée, équipement adapté et compétence requise.', 'En cas de batterie gonflée, anormalement chaude, fumante, odorante ou endommagée, interrompre la prise en charge ordinaire et appliquer immédiatement la procédure de sécurité batterie.', 'Si les données sont irremplaçables et non sauvegardées, ne pas effectuer d’opération destructive ni promettre une récupération.'],
    record: ['Type de liquide déclaré, heure approximative, appareil alimenté ou non et circonstances rapportées.', 'Actions déjà tentées par le client et symptômes apparus dans le temps.', 'Constats réellement visibles, photos autorisées et limites de l’inspection.', 'Mesures de sécurité, décision de mise en attente ou d’escalade et personne responsable.', 'Priorités données par le client, état de sauvegarde déclaré et opérations expressément autorisées.'],
  },

  {
    id: 'electricity-fundamentals', category: 'electricity', title: 'Fondamentaux électriques : grandeurs, lois et puissance',
    summary: 'Réviser les grandeurs électriques et les modèles de base pour comprendre un schéma, interpréter une mesure et repérer une incohérence sans intervenir sur un circuit dangereux.',
    keywords: ['électricité', 'tension', 'courant', 'résistance', 'puissance', 'énergie', 'ohm', 'joule', 'watt', 'volt', 'ampère', 'alternatif', 'continu', 'fréquence', 'phase', 'facteur puissance', 'harmonique'],
    questions: ['Le circuit est-il en courant continu (DC) ou alternatif (AC) ?', 'Quelle grandeur est réellement mesurée et avec quel appareil ?', 'La valeur est-elle nominale, efficace (RMS), crête, instantanée ou calculée ?', 'Le schéma indique-t-il la topologie, les protections et les références exactes ?'],
    checks: ['Distinguer tension (V), courant (A), résistance (Ω), puissance (W) et énergie (Wh ou J).', 'Connaître les relations de base U = R × I, P = U × I en régime continu ou pour une charge résistive appropriée, et E = P × t ; ne pas appliquer ces formules simples sans tenir compte du déphasage et de la forme d’onde en AC.', 'Comprendre les lois des nœuds et des mailles de Kirchhoff comme outils d’analyse de schémas.', 'En alternatif, distinguer valeurs efficaces, crête, fréquence, phase, puissance active, réactive et apparente ; le facteur de puissance dépend de la charge et de la distorsion.', 'Documenter la source, la charge, les conditions et l’incertitude de toute valeur communiquée.'],
    stopConditions: ['Les calculs théoriques ne démontrent jamais qu’un circuit est hors tension ou sûr à toucher.', 'Ne pas sonder un circuit sous tension sans habilitation, analyse de risque, appareil adapté et procédure autorisée.', 'Ne pas extrapoler une valeur nominale à une installation réelle dont la topologie ou l’état est inconnu.'],
    record: ['Schéma, source, type AC/DC et caractéristiques nominales documentées.', 'Grandeurs mesurées, unité, instrument, plage, catégorie et conditions.', 'Hypothèses de calcul, limites et incertitudes.', 'Écarts constatés et décision d’escalade.'],
  },
  {
    id: 'electrical-safety-france', category: 'electricity', title: 'Sécurité électrique et habilitations en France',
    summary: 'Comprendre le cadre de prévention, les rôles et les limites des habilitations. Un module de connaissances ne forme ni n’habilite une personne.',
    keywords: ['habilitation', 'NF C 18-510', 'NF C 18-550', 'B0', 'B1', 'B2', 'BR', 'BS', 'BC', 'H0', 'H1', 'H2', 'HC', 'BE', 'HE', 'TBT', 'BT', 'HT', 'voisinage', 'travail sous tension', 'formation'],
    questions: ['Quelle installation, quel domaine de tension et quel environnement sont concernés ?', 'Quelle opération exacte est demandée : travail, intervention, consignation, essai, mesurage, vérification ou manœuvre ?', 'Le titre d’habilitation est-il valide et couvre-t-il précisément l’opération et le site ?', 'Les instructions, l’analyse de risque, les moyens de prévention et la compétence métier sont-ils établis ?'],
    checks: ['En France, se référer au Code du travail, à la NF C 18-510 pour les installations et ouvrages, et à la NF C 18-550 pour les véhicules et engins à énergie électrique embarquée.', 'Comprendre la logique des symboles : B/ H désignent le domaine, les chiffres et lettres décrivent le rôle ou l’opération, les attributs précisent certaines conditions ; seul le titre complet et son champ d’application font foi.', 'Une formation préparatoire à l’habilitation porte sur la prévention du risque électrique ; elle ne remplace pas la qualification technique métier.', 'L’habilitation est délivrée par l’employeur après formation adaptée, évaluation et prise en compte de l’aptitude ; elle ne s’auto-attribue pas.', 'Les travaux sous tension relèvent d’un cadre spécifique et d’une formation spécialisée auprès d’un organisme agréé.', 'La TBT n’est pas synonyme d’absence de risque : court-circuit, arc, énergie stockée, environnement humide et batteries peuvent rester dangereux.'],
    stopConditions: ['Ne jamais entreprendre une opération si le titre d’habilitation, le périmètre, la compétence ou la procédure ne couvrent pas la tâche.', 'Ne jamais interpréter un quiz RepairNow comme un titre d’habilitation, une autorisation de travail ou une validation réglementaire.', 'Aucune intervention au voisinage, sous tension ou en HT n’est proposée à une personne non habilitée et non désignée.'],
    record: ['Référence de l’installation et opération demandée.', 'Habilitation et champ d’application vérifiés par l’employeur.', 'Analyse de risque, instructions, responsable et limites de l’intervention.', 'Formation métier complémentaire et documents constructeur consultés.'],
  },
  {
    id: 'low-voltage-installations', category: 'electricity', title: 'Installations basse tension : distribution et architecture',
    summary: 'Comprendre les tableaux, circuits terminaux, protections, sections, régimes de neutre et défauts typiques en BT sans guider une intervention sous tension.',
    keywords: ['basse tension', 'BT', 'tableau', 'disjoncteur', 'fusible', 'câble', 'section', 'neutre', 'phase', 'triphasé', 'monophasé', 'circuit', 'distribution', '230V', '400V'],
    questions: ['Quel est le schéma unifilaire et quel circuit est concerné ?', 'Quel régime de liaison à la terre est prévu : TT, TN ou IT ?', 'Quelles sont les caractéristiques assignées des protections et conducteurs ?', 'Le défaut est-il surcharge, court-circuit, défaut d’isolement, défaut différentiel ou perte de phase ?'],
    checks: ['Reconnaître les architectures monophasées et triphasées, les conducteurs actifs, le neutre et le conducteur de protection selon le schéma.', 'Comprendre les fonctions distinctes des fusibles, disjoncteurs, dispositifs différentiels et protections contre les surtensions.', 'Étudier coordination, sélectivité, pouvoir de coupure, courant assigné, courbe de déclenchement et compatibilité avec les conducteurs à partir des données constructeur et normes applicables.', 'Comprendre les régimes TT, TN et IT et leurs conséquences sur la détection et la coupure des défauts.', 'Lire un schéma unifilaire, repérer circuits, repérages, sources secondaires, retours possibles et alimentation de secours.', 'Toute vérification pratique est réservée au personnel compétent, habilité et équipé selon le périmètre de l’installation.'],
    stopConditions: ['Ne jamais ouvrir un tableau, retirer un capot ou accéder à des pièces nues sous tension sans habilitation et procédure adaptées.', 'Un disjoncteur qui déclenche à répétition ne doit jamais être réarmé en boucle ni remplacé par un calibre supérieur sans étude.', 'Ne jamais supprimer, ponter ou neutraliser un différentiel, une terre, un fusible ou un interverrouillage.'],
    record: ['Schéma et repérage de circuit utilisés.', 'Protection et conducteur concernés, références exactes et données constructeur.', 'Symptôme rapporté, historique de déclenchement et conditions.', 'Résultats établis par une personne autorisée, limites et mesures correctives proposées.'],
  },
  {
    id: 'high-voltage-systems', category: 'electricity', title: 'Haute tension : postes, réseaux et distances de sécurité',
    summary: 'Culture technique HT : production, transport, distribution, postes, appareillage et risques. Aucune manœuvre ni approche de pièces HT n’est enseignée ici.',
    keywords: ['haute tension', 'HT', 'HTA', 'HTB', 'poste', 'transformateur', 'cellule', 'disjoncteur HT', 'sectionneur', 'ligne électrique', 'arc électrique', 'réseau', 'sous-station', 'RTE', 'Enedis'],
    questions: ['S’agit-il d’un réseau, d’un poste, d’une cellule, d’un câble ou d’un équipement embarqué ?', 'Qui est l’exploitant et qui détient l’autorité de manœuvre ?', 'Existe-t-il des sources multiples, retours, induction, énergie stockée ou alimentation de secours ?', 'Les limites de zone, distances, accès et consignes du site sont-ils formellement définis ?'],
    checks: ['Comprendre les rôles des postes de transformation, transformateurs, cellules, disjoncteurs, sectionneurs, parafoudres et systèmes de protection.', 'Distinguer séparation, coupure, sectionnement et mise à la terre : ces fonctions ne sont pas interchangeables.', 'Comprendre les risques d’électrisation, d’électrocution, d’arc électrique, d’induction, de tension de pas et de contact.', 'Les distances d’approche et zones sont déterminées par les textes, la configuration, le domaine de tension et les procédures de l’exploitant : ne jamais les déduire d’une règle générique.', 'Toute opération HT relève d’une organisation habilitée, d’une autorisation explicite, d’une coordination avec l’exploitant et de procédures écrites.', 'En cas de câble au sol, conducteur tombé ou équipement endommagé : rester à distance, empêcher l’approche et prévenir immédiatement l’exploitant ou les secours.'],
    stopConditions: ['Ne pas approcher, toucher, déplacer ou tenter d’identifier un conducteur HT tombé ou un équipement endommagé.', 'Ne jamais manœuvrer une cellule, un sectionneur, un disjoncteur ou une mise à la terre HT sur la base de cette fiche.', 'Ne jamais pénétrer dans un poste ou une zone électrique réservée sans autorisation et habilitation appropriées.', 'Ne pas considérer une installation coupée comme hors tension sans procédure formelle réalisée par les personnes habilitées.'],
    record: ['Exploitant, responsable de site et identification de l’ouvrage.', 'Limites de la zone et documents de sécurité fournis par l’exploitant.', 'Autorisation, habilitations, consignation et coordination confirmées par les responsables.', 'Anomalies signalées, heure, localisation et personnes prévenues, sans approche dangereuse.'],
  },
  {
    id: 'lockout-tagout-vat', category: 'electricity', title: 'Consignation, condamnation et vérification d’absence de tension',
    summary: 'Comprendre la logique de mise en sécurité des installations et les erreurs critiques. La procédure réelle dépend de l’ouvrage, du domaine de tension et de la norme applicable.',
    keywords: ['consignation', 'déconsignation', 'condamnation', 'VAT', 'vérification absence tension', 'séparation', 'identification', 'mise à la terre', 'court-circuit', 'LOTO', 'énergie résiduelle'],
    questions: ['L’équipement est-il identifié sans ambiguïté et toutes ses sources sont-elles connues ?', 'Qui est chargé de la consignation et qui autorise la suite des opérations ?', 'Des alimentations auxiliaires, condensateurs, batteries, retours ou énergies mécaniques/hydrauliques subsistent-ils ?', 'La procédure du site et le matériel requis sont-ils disponibles ?'],
    checks: ['Connaître les principes de séparation de toutes les sources, condamnation, identification, vérification d’absence de tension et, lorsque requis, mise à la terre et en court-circuit.', 'Comprendre qu’une VAT est réalisée au lieu de travail par une personne habilitée avec un dispositif dédié conforme ; un multimètre ou un tournevis testeur ne remplace pas un VAT.', 'Comprendre le contrôle de bon fonctionnement du dispositif de VAT selon sa notice et la procédure applicable.', 'Identifier les énergies non électriques et stockées : condensateurs, ressorts, pression, inertie, gravité, batteries et sources autonomes.', 'La déconsignation et la remise en service sont coordonnées et autorisées par les responsables désignés.'],
    stopConditions: ['Cette fiche n’est pas une procédure de consignation opérationnelle et ne doit pas servir de check-list autonome pour intervenir.', 'Ne jamais se fier à un voyant éteint, un arrêt logiciel, un interrupteur mural ou une mesure au multimètre pour conclure à l’absence de tension.', 'Ne jamais retirer la condamnation d’autrui, contourner un verrouillage ou remettre sous tension sans autorisation formelle.'],
    record: ['Équipement précisément identifié et sources d’énergie recensées.', 'Responsables de consignation et de travaux désignés.', 'Référence de la procédure officielle et étapes validées par les personnes habilitées.', 'Énergies résiduelles et mesures de maîtrise consignées.', 'Autorisation de déconsignation et remise en service documentée.'],
  },
  {
    id: 'electrical-measurement', category: 'electricity', title: 'Mesure électrique, appareils et catégories de sécurité',
    summary: 'Choisir et interpréter un instrument de mesure sans transformer un appareil de diagnostic en dispositif de sécurité ou de VAT.',
    keywords: ['multimètre', 'pince ampèremétrique', 'oscilloscope', 'CAT III', 'CAT IV', 'sonde différentielle', 'isolement', 'mégohmmètre', 'terre', 'VAT', 'mesure', 'instrument'],
    questions: ['Quelle mesure est nécessaire et quel est le niveau de risque du point de mesure ?', 'L’appareil, les cordons, sondes et accessoires ont-ils la catégorie, tension et état requis ?', 'La mesure peut-elle être obtenue hors tension ou par une méthode indirecte plus sûre ?', 'La personne est-elle formée, habilitée et autorisée pour ce mesurage ?'],
    checks: ['Distinguer multimètre, pince, oscilloscope, appareil de mesure d’isolement, contrôleur d’installation et vérificateur d’absence de tension.', 'Comprendre les catégories de mesure CAT II, CAT III et CAT IV comme niveaux de tenue aux transitoires selon l’environnement ; elles ne sont pas des niveaux d’habilitation.', 'Vérifier la compatibilité des cordons, pointes, sondes, fusibles internes, plage, environnement et instructions du fabricant.', 'Comprendre les limites d’une mesure : impédance d’entrée, bande passante, fréquence, forme d’onde, précision et perturbation du circuit.', 'Un oscilloscope de table relié à la terre peut créer un court-circuit dangereux si la référence de masse est mal comprise ; les mesures différentielles exigent des sondes appropriées et un usage formé.', 'Les essais d’isolement peuvent endommager les équipements électroniques connectés : ils nécessitent une procédure définie et l’isolement préalable des éléments sensibles par une personne compétente.'],
    stopConditions: ['Ne jamais mesurer sur une installation dangereuse sans habilitation, procédure, EPI et instrument appropriés.', 'Ne jamais utiliser un appareil, une sonde ou un cordon endommagé, non classé ou de catégorie insuffisante.', 'Ne jamais employer un oscilloscope standard ou une sonde artisanale sur le secteur ou la HT.', 'Ne pas utiliser un mégohmmètre sur une électronique connectée sans procédure constructeur validée.'],
    record: ['Instrument, référence, catégorie CAT, accessoires et état de vérification.', 'Point et conditions de mesure définis par la procédure autorisée.', 'Valeur, unité, plage, fréquence et incertitude si disponibles.', 'Limites de mesure et anomalies constatées.'],
  },
  {
    id: 'earthing-protection', category: 'electricity', title: 'Mise à la terre, liaisons équipotentielles et protections',
    summary: 'Comprendre la protection contre les contacts indirects, les défauts d’isolement, les surtensions et les risques liés à une terre défaillante.',
    keywords: ['terre', 'prise de terre', 'PE', 'liaison équipotentielle', 'différentiel', 'DDR', 'RCD', 'disjoncteur', 'parafoudre', 'surtension', 'isolement', 'TT', 'TN', 'IT'],
    questions: ['Quel schéma de liaison à la terre est documenté ?', 'Quelle protection assure la coupure en cas de défaut et selon quelles caractéristiques ?', 'Les masses, conducteurs de protection et liaisons équipotentielles sont-ils identifiés ?', 'Un défaut, une modification ou une corrosion a-t-il affecté la continuité de protection ?'],
    checks: ['Comprendre le rôle du conducteur de protection et des liaisons équipotentielles sans les confondre avec le neutre.', 'Distinguer protection contre les surintensités, protection différentielle et protection contre les surtensions.', 'Comprendre qu’un dispositif différentiel ne protège pas de tous les contacts possibles et ne remplace pas les autres mesures.', 'Identifier les principes des parafoudres, coordination des protections et exigences de raccordement selon l’installation.', 'Les mesures de terre, continuité et déclenchement doivent être réalisées selon les méthodes normalisées par du personnel compétent.'],
    stopConditions: ['Ne jamais déconnecter une terre ou une liaison équipotentielle pour faire disparaître un déclenchement.', 'Ne jamais remplacer un différentiel par un calibre ou une sensibilité différente sans étude et conformité.', 'Ne pas considérer l’absence de déclenchement comme preuve de la qualité de la terre ou de la protection.'],
    record: ['Schéma de liaison à la terre et protections identifiés.', 'Références des appareils et documents de coordination.', 'Mesures réglementaires réalisées par une personne qualifiée.', 'Défauts, réserves et travaux à faire vérifier.'],
  },
  {
    id: 'power-electronics-capacitors', category: 'electricity', title: 'Électronique de puissance, condensateurs et convertisseurs',
    summary: 'Comprendre alimentations à découpage, redresseurs, onduleurs, variateurs et stockage d’énergie, dont les tensions internes peuvent persister après coupure.',
    keywords: ['électronique de puissance', 'condensateur', 'bus continu', 'onduleur', 'variateur', 'redresseur', 'IGBT', 'MOSFET', 'alimentation à découpage', 'PFC', 'DC link', 'énergie stockée'],
    questions: ['Quel convertisseur et quelle topologie sont documentés ?', 'Le fabricant indique-t-il une énergie stockée ou un temps d’attente avant intervention ?', 'Quels condensateurs, batteries ou bus DC peuvent conserver une énergie après séparation ?', 'La procédure de service confirme-t-elle l’état sûr avant toute inspection ?'],
    checks: ['Reconnaître les grandes fonctions : redressement AC/DC, conversion DC/DC, inversion DC/AC, correction du facteur de puissance et filtrage.', 'Comprendre les composants de commutation et leurs rôles sans chercher à intervenir sur des étages actifs.', 'Savoir qu’un condensateur ou bus continu peut rester chargé après débranchement et que l’absence d’affichage ne prouve rien.', 'Identifier les alimentations auxiliaires, circuits de démarrage, résistances de décharge et indicateurs comme éléments du schéma, jamais comme preuve isolée de sécurité.', 'Respecter les temps d’attente, moyens de contrôle et méthodes de décharge explicitement prescrits par le fabricant et exécutés par du personnel habilité.'],
    stopConditions: ['Ne jamais court-circuiter un condensateur avec un outil, improviser une résistance de décharge ou toucher un bus DC.', 'Ne jamais ouvrir une alimentation secteur, un onduleur ou un variateur sans habilitation, procédure de consignation et vérification adaptée.', 'Ne pas supposer qu’un appareil débranché est sans énergie.'],
    record: ['Référence de l’équipement, schéma et manuel de service.', 'Sources et stockages d’énergie identifiés.', 'Procédure constructeur appliquée par le personnel autorisé.', 'Anomalies visuelles, alarmes et résultats documentés sans exposition.'],
  },
  {
    id: 'photovoltaic-systems', category: 'electricity', title: 'Photovoltaïque : chaînes DC, onduleurs et stockage',
    summary: 'Cartographier les risques spécifiques du solaire : production dès l’éclairement, plusieurs sources, courant continu, connecteurs, batteries et retour réseau.',
    keywords: ['photovoltaïque', 'PV', 'panneau solaire', 'chaîne', 'string', 'MPPT', 'onduleur', 'micro-onduleur', 'DC', 'arc DC', 'batterie solaire', 'stockage', 'BP', 'BR PV'],
    questions: ['L’installation comporte-t-elle modules, chaînes, micro-onduleurs, stockage ou alimentation de secours ?', 'Quels schémas, tensions à vide, courants et limites du fabricant s’appliquent ?', 'L’éclairement peut-il maintenir une production malgré une coupure côté réseau ?', 'Qui exploite l’installation et quelle habilitation précise couvre la tâche ?'],
    checks: ['Comprendre les modules, chaînes en série/parallèle, coffrets DC, protections, sectionnement, MPPT, onduleurs et interfaces réseau.', 'Savoir que les modules éclairés produisent de l’énergie et que la coupure AC ne supprime pas nécessairement la tension DC côté modules.', 'Comprendre le risque d’arc en courant continu et la spécificité des connecteurs : marques, familles et outils ne sont pas présumés compatibles.', 'Prendre en compte batteries, BMS, alimentation de secours et retours possibles ; une installation hybride peut avoir plusieurs sources.', 'Les habilitations BP/BR avec champ photovoltaïque ont un périmètre limité : vérifier les opérations autorisées auprès de l’INRS, de l’employeur et de la norme applicable.'],
    stopConditions: ['Ne jamais débrancher des connecteurs PV sous charge ni improviser une occultation, un court-circuit ou une mesure.', 'Ne pas intervenir sur chaînes, coffrets, onduleurs ou batteries sans habilitation et procédure spécifiques.', 'Ne jamais considérer la nuit, un arrêt d’onduleur ou une coupure réseau comme preuve d’absence de tension DC.'],
    record: ['Architecture, références modules/onduleurs et schémas.', 'Présence de stockage et sources de secours.', 'Habilitation et périmètre de tâche vérifiés.', 'Alarmes, données constructeur et anomalies communiquées à l’exploitant.'],
  },
  {
    id: 'ev-high-voltage', category: 'electricity', title: 'Véhicules électriques et hybrides : architecture haute énergie',
    summary: 'Connaître les architectures traction, batterie, BMS, onduleur et interverrouillages. Le module ne donne aucune procédure de démontage ou de mise hors tension d’un véhicule.',
    keywords: ['véhicule électrique', 'hybride', 'haute tension embarquée', 'traction', 'batterie HV', 'BMS', 'interlock', 'service plug', 'onduleur', 'moteur électrique', 'NF C 18-550', 'B0L', 'B1VL', 'B2VL', 'BRL'],
    questions: ['Quelle technologie et quel modèle exact de véhicule ou engin ?', 'Quelle opération est demandée : carrosserie, diagnostic, réparation, remorquage, batterie ou contrôle ?', 'Le véhicule a-t-il subi un choc, une immersion, un incendie ou une déformation ?', 'Les symboles d’habilitation et procédures constructeur couvrent-ils l’opération et l’état du véhicule ?'],
    checks: ['Identifier les familles d’architecture : batterie de traction, BMS, contacteurs, précharge, bus DC, onduleur, moteur, convertisseur DC/DC et chargeur embarqué.', 'Comprendre que l’ouverture d’un contacteur ou la déconnexion apparente ne garantit pas l’absence de tension dans tous les sous-ensembles.', 'Connaître l’existence des câbles orange comme signal de repérage courant, sans en déduire qu’un câble non orange est sûr.', 'Les opérations sur véhicules sont encadrées notamment par la NF C 18-550 et des symboles spécifiques ; l’habilitation dépend de la tâche réelle.', 'Après accident, immersion, incendie ou choc batterie, appliquer la procédure constructeur et les consignes des secours/exploitants ; le risque peut persister après immobilisation.'],
    stopConditions: ['Ne pas toucher, couper, débrancher ou sonder un câble haute tension, une batterie de traction ou un connecteur de service.', 'Ne pas intervenir sur véhicule accidenté, immergé, fumant, chaud ou avec batterie endommagée sans équipe et procédure spécialisées.', 'Ne jamais assimiler une formation générale RepairNow à une habilitation véhicule électrique.'],
    record: ['Marque, modèle, variante et documentation constructeur exacte.', 'Historique accident, eau, incendie, alertes et état du véhicule.', 'Opération autorisée, habilitations et responsable désigné.', 'Consignes de quarantaine, zone et transfert à un spécialiste si nécessaire.'],
  },
  {
    id: 'motors-industrial-control', category: 'electricity', title: 'Moteurs, automatismes et installations industrielles',
    summary: 'Culture technique sur moteurs, contacteurs, relais, capteurs, automates et variateurs, avec priorité aux énergies multiples et aux redémarrages intempestifs.',
    keywords: ['moteur', 'asynchrone', 'synchrone', 'triphasé', 'contacteur', 'relais', 'automate', 'PLC', 'capteur', 'variateur', 'arrêt urgence', 'machine', 'consignation multi-énergie'],
    questions: ['Quel est le mode de commande et le schéma électrique de la machine ?', 'Quelles énergies alimentent l’équipement : électrique, mécanique, pneumatique, hydraulique, thermique ou gravitaire ?', 'Existe-t-il un redémarrage automatique, une télécommande ou une alimentation secourue ?', 'Qui est responsable de l’équipement et quelle procédure de consignation s’applique ?'],
    checks: ['Reconnaître moteurs asynchrones/synchrones, contacteurs, relais thermiques, variateurs, automates, capteurs et circuits de commande.', 'Distinguer arrêt fonctionnel, arrêt d’urgence, séparation électrique et consignation : un arrêt d’urgence ne constitue pas une consignation.', 'Comprendre les risques de rotation résiduelle, redémarrage automatique, pression stockée et mouvements par gravité.', 'Lire les schémas de puissance et commande en identifiant les sources auxiliaires et retours.', 'Les diagnostics sur machine sont réalisés selon la procédure du site par du personnel formé et habilité.'],
    stopConditions: ['Ne jamais neutraliser un interverrouillage, rideau lumineux, arrêt d’urgence ou capot de sécurité.', 'Ne jamais intervenir dans une zone de mouvement ou sur une machine susceptible de redémarrer.', 'Ne pas considérer une coupure électrique comme maîtrise des énergies pneumatiques, hydrauliques ou mécaniques.'],
    record: ['Machine, schéma, mode de commande et versions documentés.', 'Sources d’énergie et risques de redémarrage identifiés.', 'Procédure de consignation multi-énergie appliquée par les responsables.', 'Défauts, alarmes et résultats transmis à la maintenance habilitée.'],
  },
  {
    id: 'ups-generators-lightning', category: 'electricity', title: 'Onduleurs, groupes électrogènes, batteries stationnaires et foudre',
    summary: 'Comprendre les alimentations secourues et les risques de sources multiples, de retour réseau, d’énergie stockée et de surtensions atmosphériques.',
    keywords: ['UPS', 'ASI', 'onduleur', 'groupe électrogène', 'générateur', 'batterie stationnaire', 'secours', 'ATS', 'inverseur de source', 'foudre', 'parafoudre', 'retour réseau', 'microcoupure'],
    questions: ['Quelles sources peuvent alimenter simultanément ou alternativement l’installation ?', 'Existe-t-il un inverseur automatique, un bypass, une batterie ou un groupe de secours ?', 'Le réseau est-il isolé de manière certaine selon le schéma et la procédure du site ?', 'Les protections contre les surtensions et la foudre sont-elles documentées ?'],
    checks: ['Comprendre les fonctions d’une ASI/UPS, du bypass, du redresseur, de l’onduleur et du stockage batterie.', 'Identifier les groupes électrogènes et inverseurs de source comme sources possibles de réalimentation.', 'Comprendre les surtensions transitoires, effets indirects de la foudre, parafoudres et coordination des protections.', 'Connaître les risques de monoxyde de carbone, échappement, carburant et ventilation liés aux groupes thermiques.', 'La maintenance des batteries stationnaires et des sources de secours requiert procédures, compétences et périmètres d’habilitation propres.'],
    stopConditions: ['Ne jamais raccorder un groupe électrogène à une installation sans dispositif de transfert conçu, vérifié et installé par des professionnels qualifiés.', 'Ne jamais intervenir sur une ASI ou un banc de batteries en supposant que l’entrée secteur coupée supprime toutes les sources.', 'Ne pas intervenir sur une installation frappée par la foudre ou présentant des dommages sans évaluation professionnelle.'],
    record: ['Schéma des sources normales et secours.', 'Type d’ASI, groupe, inverseur, batteries et protections.', 'Procédure de maintenance et responsables.', 'Alarmes, événements de surtension et anomalies observées.'],
  },
  {
    id: 'electrical-fire-arc-first-aid', category: 'electricity', title: 'Arc électrique, incendie et accident : conduite d’urgence',
    summary: 'Reconnaître les urgences électriques et protéger les personnes. Les gestes de secours et moyens d’extinction doivent suivre la formation, le plan d’urgence et les consignes locales.',
    keywords: ['arc électrique', 'arc flash', 'électrisation', 'électrocution', 'incendie électrique', 'secours', '112', '18', 'brûlure', 'tension de pas', 'urgence', 'sauvetage'],
    questions: ['Une personne est-elle en contact avec une source électrique ou dans une zone dangereuse ?', 'Un arc, une fumée, un feu, un câble tombé ou une batterie en emballement est-il présent ?', 'La source peut-elle être mise en sécurité à distance par une personne autorisée sans exposition ?', 'Les secours ont-ils été alertés et la zone évacuée ?'],
    checks: ['Comprendre qu’une personne électrisée peut rester sous tension et qu’un contact direct peut exposer le sauveteur.', 'Ne pas toucher la victime ni l’équipement tant que le danger électrique n’est pas écarté par une personne autorisée.', 'Alerter les secours (112 ou numéro local ; en France 18 pour les pompiers) et suivre les instructions du régulateur.', 'Éloigner les personnes, empêcher l’accès et respecter les consignes spécifiques en cas de câble au sol ou de HT.', 'Une fois le danger écarté, les gestes de premiers secours relèvent de personnes formées et des instructions des secours ; toute électrisation nécessite une évaluation médicale urgente.'],
    stopConditions: ['Ne jamais tenter un sauvetage par contact direct avec une victime potentiellement sous tension.', 'Ne jamais s’approcher d’un câble HT au sol, d’un arc ou d’un équipement qui crépite ou fume.', 'Ne pas improviser l’extinction d’un feu électrique ou de batterie : évacuer, alerter et appliquer le plan d’urgence.', 'Ne pas réintégrer la zone avant autorisation des secours ou du responsable compétent.'],
    record: ['Heure, lieu, nature de l’événement et dangers observés à distance.', 'Alerte donnée, services contactés et consignes reçues.', 'Personnes exposées et mesures de protection prises.', 'Rapport d’incident selon la procédure de l’employeur.'],
  },
  {
    id: 'electrical-design-energy-efficiency', category: 'electricity', title: 'Conception, efficacité énergétique et qualité de l’énergie',
    summary: 'Explorer les notions avancées : harmoniques, déséquilibre, chutes de tension, compensation, rendement, thermique et supervision énergétique.',
    keywords: ['harmoniques', 'qualité énergie', 'THD', 'déséquilibre', 'chute tension', 'cos phi', 'compensation réactive', 'rendement', 'efficacité', 'thermographie', 'monitoring', 'smart grid', 'microgrid'],
    questions: ['Le problème concerne-t-il la qualité de tension, la continuité, le rendement ou l’échauffement ?', 'Les charges non linéaires, variateurs, alimentations et productions locales sont-ils connus ?', 'Les données sont-elles horodatées et mesurées avec un analyseur adapté ?', 'La comparaison tient-elle compte de la charge, du réseau et des conditions d’exploitation ?'],
    checks: ['Comprendre harmoniques, interharmoniques, THD, flicker, déséquilibre triphasé et creux/surtensions.', 'Distinguer puissance active, réactive et apparente, facteur de puissance et rendement.', 'Connaître les principes de compensation réactive, filtres harmoniques et correction de facteur de puissance sans dimensionner une installation à partir de cette fiche.', 'Comprendre les pertes Joule, échauffements, chutes de tension et effets de la température ambiante et du groupement des câbles.', 'Utiliser les données de supervision et analyseurs uniquement par personnel qualifié avec méthode de mesure adaptée.'],
    stopConditions: ['Ne pas installer de condensateurs de compensation ou filtres sans étude de résonance, protections et validation de conception.', 'Ne pas ouvrir une armoire ou réaliser une thermographie rapprochée sur pièces nues sous tension sans cadre de sécurité adapté.', 'Ne pas conclure à une non-conformité sur une seule mesure non contextualisée.'],
    record: ['Périmètre, schéma, profil de charge et période de mesure.', 'Instrument, paramètres, horodatage et conditions.', 'Indicateurs relevés et limites d’interprétation.', 'Étude complémentaire ou validation d’un bureau d’études requise.'],
  },


  {
    id: 'hvdc-grid-converters', category: 'electricity', title: 'HVDC, liaisons longues distances et stations de conversion',
    summary: 'Découvrir les réseaux à courant continu haute tension, stations de conversion, câbles sous-marins, filtres, électrodes et interactions avec les réseaux AC.',
    keywords: ['HVDC', 'courant continu haute tension', 'liaison sous marine', 'câble sous marin', 'station de conversion', 'LCC', 'VSC', 'MMC', 'FACTS', 'réseau interconnecté', 'électrode', 'transmission longue distance'],
    questions: ['S’agit-il d’une liaison HVDC, d’une station de conversion ou d’un équipement auxiliaire ?', 'Qui est l’exploitant et quelles procédures d’accès sont imposées ?', 'Les sources AC et DC, retours, condensateurs et systèmes auxiliaires sont-ils documentés ?', 'L’intervention relève-t-elle d’un contrat et d’une habilitation spécifiques ?'],
    checks: ['Comprendre les différences conceptuelles entre HVDC LCC et VSC/MMC, les convertisseurs, filtres et transformateurs associés.', 'Connaître les enjeux des liaisons longues distances et câbles sous-marins : pertes, compensation, isolation, refroidissement et surveillance.', 'Comprendre que les stations combinent plusieurs domaines de tension, systèmes de commande, auxiliaires et énergie stockée.', 'Étudier les fonctions des systèmes de protection, contrôle-commande, télécommunication et supervision à partir des documents d’exploitant.', 'Les ouvrages HVDC sont des installations HT spécialisées : accès, mesures et manœuvres sont réservés aux personnels autorisés et habilités.'],
    stopConditions: ['Ne jamais approcher une station, terminaison de câble ou électrode HVDC sans autorisation et procédure de l’exploitant.', 'Ne jamais ouvrir, sonder ou manœuvrer un convertisseur HVDC ou ses auxiliaires sur la base de cette fiche.', 'Ne pas supposer qu’une liaison DC est sans énergie parce qu’un convertisseur est à l’arrêt.'],
    record: ['Exploitant, ouvrage, zone et équipement identifiés par la documentation.', 'Domaine de tension, sources et auxiliaires recensés par l’équipe autorisée.', 'Référence de procédure, autorisation et responsables.', 'Alarmes ou événements transmis au centre de conduite sans intervention locale non autorisée.'],
  },
  {
    id: 'railway-electrification', category: 'electricity', title: 'Électrification ferroviaire et traction',
    summary: 'Culture technique des caténaires, rails conducteurs, sous-stations de traction, retours de courant et équipements embarqués ferroviaires.',
    keywords: ['ferroviaire', 'train', 'caténaire', '3e rail', 'troisième rail', 'traction', 'sous station traction', 'retour courant', 'rail', 'pantographe', 'signalisation', 'courant vagabond'],
    questions: ['L’équipement est-il une caténaire, un rail conducteur, une sous-station, un train ou un système de signalisation ?', 'Qui est le gestionnaire d’infrastructure et quel protocole d’accès s’applique ?', 'La zone est-elle exploitée, avec circulation, retour de courant ou réalimentation possible ?', 'L’intervention touche-t-elle la traction, la signalisation ou les équipements auxiliaires ?'],
    checks: ['Comprendre les architectures d’alimentation ferroviaire AC/DC et les sous-stations de traction.', 'Connaître les risques de caténaire et troisième rail, retour de courant par rails, tensions induites et courants vagabonds.', 'Distinguer alimentation traction, signalisation, télécommunication et auxiliaires embarqués.', 'Identifier les interfaces pantographe/caténaire et les contraintes de sectionnement comme éléments de culture système uniquement.', 'Les règles d’accès ferroviaire, habilitations, consignations et protection contre les circulations sont spécifiques au gestionnaire.'],
    stopConditions: ['Ne jamais approcher ou toucher caténaire, troisième rail, pantographe, rail suspect ou câble ferroviaire.', 'Ne jamais entrer sur les voies ou dans une emprise ferroviaire sans autorisation, formation sécurité et accompagnement exigés.', 'Ne jamais supposer qu’une caténaire est hors tension ou qu’un train immobilisé est électriquement sûr.'],
    record: ['Gestionnaire, site, zone et équipement concernés.', 'Autorisation d’accès, consignes circulation et responsables.', 'Références des procédures et habilitations ferroviaires.', 'Anomalies signalées au gestionnaire sans intervention improvisée.'],
  },
  {
    id: 'marine-electrical-systems', category: 'electricity', title: 'Électricité marine, navires et installations portuaires',
    summary: 'Explorer les réseaux de bord, groupes, batteries, propulsion électrique, alimentation à quai, corrosion galvanique et risques en environnement humide/salin.',
    keywords: ['marine', 'navire', 'bateau', 'shore power', 'alimentation à quai', 'propulsion électrique', 'batterie marine', 'groupe électrogène', 'corrosion galvanique', 'anode', 'liaison équipotentielle', 'milieu salin'],
    questions: ['Le système est-il à bord, à quai, dans une marina ou sur un équipement de propulsion ?', 'Quelles sources coexistent : quai, générateur, batterie, solaire ou convertisseur ?', 'Quel régime de liaison à la terre et quelle protection sont prévus par le constructeur ?', 'L’environnement présente-t-il humidité, immersion, corrosion ou atmosphère explosive ?'],
    checks: ['Comprendre les réseaux de bord AC/DC, groupes, batteries, chargeurs, convertisseurs et propulsion.', 'Étudier les risques liés à l’alimentation à quai, aux différences de potentiel et aux courants de fuite.', 'Comprendre corrosion galvanique, anodes sacrificielles, liaisons équipotentielles et compatibilité des matériaux.', 'Identifier les équipements adaptés à l’environnement marin : indice de protection, matériaux, étanchéité et résistance à la corrosion selon conception.', 'Les installations marines et portuaires suivent des normes et procédures propres au navire, pavillon, port et fabricant.'],
    stopConditions: ['Ne jamais connecter ou déconnecter une alimentation à quai sans procédure et personnel autorisés.', 'Ne pas intervenir dans un espace humide, confiné ou potentiellement explosif sans évaluation et permis requis.', 'Ne jamais neutraliser une liaison équipotentielle ou une protection différentielle pour résoudre un déclenchement.'],
    record: ['Navire, équipement, sources et documentation constructeur.', 'Conditions d’environnement et antécédents de corrosion ou infiltration.', 'Procédure d’accès et autorisations.', 'Constats et essais réalisés par personnel compétent.'],
  },
  {
    id: 'data-center-critical-power', category: 'electricity', title: 'Data centers et alimentation électrique critique',
    summary: 'Comprendre la redondance électrique, doubles voies, UPS, STS, groupes, distribution en rack, refroidissement et risques de réalimentation croisée.',
    keywords: ['data center', 'datacenter', 'centre de données', 'PDU', 'UPS', 'ASI', 'STS', 'A B feed', 'double alimentation', 'busway', 'groupe électrogène', 'redondance', 'N+1', '2N', 'maintenance concurrente'],
    questions: ['L’équipement est-il alimenté par une ou deux voies indépendantes ?', 'Quel est le schéma de redondance et le mode de maintenance prévu ?', 'Existe-t-il un bypass, STS, groupe, UPS ou alimentation partagée ?', 'L’opération peut-elle affecter disponibilité, refroidissement ou systèmes de sécurité ?'],
    checks: ['Comprendre les architectures N, N+1, 2N, voies A/B, UPS, STS, PDU, busway et groupes.', 'Distinguer redondance théorique et indépendance réelle des chemins électriques et de refroidissement.', 'Connaître les risques de retour d’énergie, bypass, transfert automatique, maintenance concurrente et erreur de repérage.', 'Comprendre les interactions entre puissance, refroidissement, supervision, incendie et continuité de service.', 'Les changements de topologie et bascules sont soumis à une procédure de changement, analyse d’impact et autorisation d’exploitation.'],
    stopConditions: ['Ne jamais déconnecter un cordon A/B ou basculer une source sans validation écrite et procédure de changement.', 'Ne pas considérer un serveur arrêté ou une PDU éteinte comme une installation hors tension.', 'Ne jamais neutraliser une redondance ou une protection sans validation de l’exploitant.'],
    record: ['Rack, PDU, voie A/B, UPS, STS et source identifiés.', 'Schéma actuel et schéma cible validés par l’exploitation.', 'Analyse d’impact, fenêtre, autorisations et plan de retour arrière.', 'État avant/après et alarmes transmis au centre d’exploitation.'],
  },
  {
    id: 'medical-electrical-environments', category: 'electricity', title: 'Locaux médicaux et équipements électromédicaux',
    summary: 'Culture des installations médicales : continuité de service, locaux à usage médical, liaisons équipotentielles, systèmes IT médicaux et sécurité des patients.',
    keywords: ['médical', 'hôpital', 'bloc opératoire', 'électromédical', 'patient', 'système IT médical', 'isolement médical', 'courant de fuite', 'liaison équipotentielle', 'IEC 60601', 'local médical'],
    questions: ['Le local est-il classé et quelle activité clinique y est pratiquée ?', 'L’équipement est-il un dispositif médical ou une installation fixe ?', 'Quelle procédure de maintenance et quel responsable biomédical sont désignés ?', 'La maintenance peut-elle interrompre un soin ou dégrader une fonction vitale ?'],
    checks: ['Comprendre les objectifs de sécurité patient, continuité de service, surveillance d’isolement et équipotentialité.', 'Distinguer installation électrique du bâtiment et dispositif électromédical ; les exigences et responsabilités ne sont pas interchangeables.', 'Connaître les notions de courant de fuite, partie appliquée, classification de matériel et maintenance biomédicale sans réaliser de test clinique improvisé.', 'Consulter les procédures de l’établissement, le service biomédical, le fabricant et les normes en vigueur pour le local et le dispositif exact.', 'Toute intervention est planifiée avec les équipes cliniques afin de garantir la continuité des soins et la traçabilité.'],
    stopConditions: ['Ne jamais intervenir sur un dispositif connecté à un patient ou sur un circuit médical critique sans autorisation et procédure biomédicale.', 'Ne jamais neutraliser une alarme, un système IT médical ou une liaison équipotentielle.', 'Ne pas remettre en service un équipement médical sans les contrôles, essais et validations exigés par l’établissement.'],
    record: ['Local, classe d’usage et dispositif identifiés.', 'Procédure biomédicale et fabricant consultés.', 'Mise hors service coordonnée avec l’équipe clinique.', 'Contrôles, résultats, réserves et autorisation de remise en service.'],
  },
  ...electricalSpecialistKnowledge,
  ...mathematicsKnowledge,
];

export function normalizeKnowledgeText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').replace(/œ/g, 'oe').replace(/æ/g, 'ae').trim();
}

type KnowledgeSearchIndexEntry = {
  article: KnowledgeArticle;
  title: string;
  keywords: string;
  searchable: string;
};

// Normalize and concatenate each article once. Search keystrokes then only scan
// compact strings instead of repeatedly joining and normalizing long paragraphs.
const knowledgeSearchIndex: KnowledgeSearchIndexEntry[] = repairKnowledge.map(article => {
  const title = normalizeKnowledgeText(article.title);
  const keywords = normalizeKnowledgeText(article.keywords.join(' '));
  const content = normalizeKnowledgeText([
    article.summary, ...article.questions, ...article.checks,
    ...article.stopConditions, ...article.record,
  ].join(' '));

  return { article, title, keywords, searchable: `${title} ${keywords} ${content}` };
});

// Category buckets avoid filtering the full knowledge base for category-scoped searches.
const knowledgeByCategory = new Map<KnowledgeCategory, KnowledgeSearchIndexEntry[]>(
  knowledgeCategories.map(category => [
    category,
    knowledgeSearchIndex.filter(entry => entry.article.category === category),
  ]),
);

// Trigram postings narrow long substring searches before the exact `includes`
// check. They are only a candidate accelerator: the final matching and ranking
// rules below remain authoritative, so partial-word search semantics are kept.
const KNOWLEDGE_NGRAM_SIZE = 3;
const knowledgeByTrigram = new Map<string, Set<KnowledgeSearchIndexEntry>>();
for (const entry of knowledgeSearchIndex) {
  const seen = new Set<string>();
  for (let offset = 0; offset <= entry.searchable.length - KNOWLEDGE_NGRAM_SIZE; offset += 1) {
    const gram = entry.searchable.slice(offset, offset + KNOWLEDGE_NGRAM_SIZE);
    if (seen.has(gram)) continue;
    seen.add(gram);
    const posting = knowledgeByTrigram.get(gram);
    if (posting) posting.add(entry);
    else knowledgeByTrigram.set(gram, new Set([entry]));
  }
}

function findKnowledgeCandidates(
  entries: KnowledgeSearchIndexEntry[],
  tokens: string[],
): KnowledgeSearchIndexEntry[] {
  const indexedTokens = tokens.filter(token => token.length >= KNOWLEDGE_NGRAM_SIZE);
  if (indexedTokens.length === 0) return entries;

  const postings: Set<KnowledgeSearchIndexEntry>[] = [];
  for (const token of indexedTokens) {
    const grams = new Set<string>();
    for (let offset = 0; offset <= token.length - KNOWLEDGE_NGRAM_SIZE; offset += 1) {
      grams.add(token.slice(offset, offset + KNOWLEDGE_NGRAM_SIZE));
    }

    for (const gram of grams) {
      const posting = knowledgeByTrigram.get(gram);
      if (!posting) return [];
      postings.push(posting);
    }
  }

  postings.sort((a, b) => a.size - b.size);
  const [smallestPosting, ...remainingPostings] = postings;
  if (!smallestPosting) return entries;
  const candidates = new Set(smallestPosting);
  for (const posting of remainingPostings) {
    for (const candidate of candidates) {
      if (!posting.has(candidate)) candidates.delete(candidate);
    }
    if (candidates.size === 0) return [];
  }

  // Preserve the category bucket's stable order; exact substring checks below
  // remove any false positives caused by trigrams appearing in separate words.
  return entries.filter(entry => candidates.has(entry));
}

// A small LRU cache absorbs repeated searches (backspacing, tab changes, returning
// to a previous query) without allowing user-generated queries to grow memory forever.
const KNOWLEDGE_SEARCH_CACHE_LIMIT = 64;
const knowledgeSearchCache = new Map<string, KnowledgeArticle[]>();

export function searchKnowledge(query: string, category: KnowledgeCategory | 'all' = 'all'): KnowledgeArticle[] {
  const normalized = normalizeKnowledgeText(query);
  const cacheKey = `${category}\u0000${normalized}`;
  const cached = knowledgeSearchCache.get(cacheKey);
  if (cached) {
    knowledgeSearchCache.delete(cacheKey);
    knowledgeSearchCache.set(cacheKey, cached);
    return [...cached];
  }

  const entries = category === 'all' ? knowledgeSearchIndex : (knowledgeByCategory.get(category) ?? []);
  const tokens = normalized.split(/\s+/).filter(Boolean);
  let results: KnowledgeArticle[];

  if (tokens.length === 0) {
    results = entries.map(entry => entry.article);
  } else {
    results = findKnowledgeCandidates(entries, tokens)
      .map((entry, index) => {
        if (!tokens.every(token => entry.searchable.includes(token))) return null;
        const titleMatches = tokens.filter(token => entry.title.includes(token)).length;
        const keywordMatches = tokens.filter(token => entry.keywords.includes(token)).length;
        const phraseMatch = entry.title.includes(normalized) ? 1 : 0;
        return { article: entry.article, score: phraseMatch * 100 + titleMatches * 10 + keywordMatches * 4, index };
      })
      .filter((result): result is { article: KnowledgeArticle; score: number; index: number } => result !== null)
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map(result => result.article);
  }

  knowledgeSearchCache.set(cacheKey, results);
  if (knowledgeSearchCache.size > KNOWLEDGE_SEARCH_CACHE_LIMIT) {
    const oldestKey = knowledgeSearchCache.keys().next().value;
    if (oldestKey !== undefined) knowledgeSearchCache.delete(oldestKey);
  }
  return [...results];
}

// Stable ID lookup avoids a linear scan when opening a case study or linking a quiz.
// The map is built once from the same source array as the search index.
const knowledgeById = new Map(repairKnowledge.map(article => [article.id, article] as const));

export function getKnowledgeArticle(id: string): KnowledgeArticle | undefined {
  return knowledgeById.get(id);
}

/** Build a compact, deterministic knowledge pack for the AI diagnostic.
 * Individual symptom tokens are ranked independently so a long description
 * does not accidentally require every word to occur in one article.
 */
export function buildDiagnosticKnowledgeContext(input: {
  category?: string | null;
  brand?: string | null;
  model?: string | null;
  issue?: string | null;
  description: string;
  maxArticles?: number;
}): { articles: KnowledgeArticle[]; promptContext: string } {
  // Brand/model labels identify the device but usually add noise to symptom retrieval.
  const source = [input.issue, input.description]
    .filter((value): value is string => Boolean(value?.trim()))
    .join(' ');
  const normalized = normalizeKnowledgeText(source);
  const stopWords = new Set(['avec', 'sans', 'dans', 'depuis', 'apres', 'avant', 'alors', 'plus', 'moins', 'tres', 'trop', 'une', 'des', 'les', 'sur', 'pour', 'par', 'est', 'sont', 'etre', 'avoir', 'cela', 'cette', 'cet', 'mon', 'ma', 'mes', 'son', 'sa', 'ses', 'qui', 'que', 'quoi', 'comment', 'quand', 'the', 'and', 'for', 'with', 'from', 'this', 'that', 'device', 'phone', 'laptop']);
  const tokens = [...new Set(normalized.split(/[^a-z0-9+.-]+/).filter(token => token.length >= 3 && !stopWords.has(token)))].slice(0, 32);
  const scores = new Map<string, { article: KnowledgeArticle; score: number }>();

  for (const token of tokens) {
    for (const article of searchKnowledge(token).slice(0, 8)) {
      const current = scores.get(article.id);
      const title = normalizeKnowledgeText(article.title);
      const keywords = normalizeKnowledgeText(article.keywords.join(' '));
      const weight = title.includes(token) ? 5 : keywords.includes(token) ? 3 : 1;
      scores.set(article.id, { article, score: (current?.score ?? 0) + weight });
    }
  }

  // Safety-critical references are deliberately included when their signals appear,
  // even if a generic symptom would otherwise outrank them.
  const safetySignals = [
    { pattern: /gonfl|swollen|fumee|smoke|siffle|hiss|odeur de brule|burning smell/, id: 'battery-safety' },
    { pattern: /liquid|liquide|eau|water|humid|humide|corrosion|oxydation/, id: 'liquid-damage' },
    { pattern: /surchauff|tres chaud|very hot|temperature anormale|abnormal heat/, id: 'thermal' },
  ];
  for (const signal of safetySignals) {
    if (!signal.pattern.test(normalized)) continue;
    const article = getKnowledgeArticle(signal.id);
    if (article) {
      const current = scores.get(article.id);
      scores.set(article.id, { article, score: Math.max(current?.score ?? 0, 100) });
    }
  }

  const maxArticles = Math.min(6, Math.max(1, input.maxArticles ?? 4));
  const specialistElectricalRequest = /electri|haute tension|photovolta|solaire|industriel|reseau electrique|batterie stationnaire/.test(normalized);
  const articles = [...scores.values()]
    .filter(item => item.score >= 3)
    .filter(item => specialistElectricalRequest || !['electricity', 'mathematics'].includes(item.article.category))
    .sort((a, b) => b.score - a.score || a.article.id.localeCompare(b.article.id))
    .slice(0, maxArticles)
    .map(item => item.article);

  const promptContext = articles.map(article => [
    `REFERENCE: ${article.title} (${article.category})`,
    `Résumé: ${article.summary}`,
    `Questions: ${article.questions.slice(0, 3).join(' | ')}`,
    `Contrôles sûrs: ${article.checks.slice(0, 4).join(' | ')}`,
    `Arrêt / sécurité: ${article.stopConditions.slice(0, 3).join(' | ')}`,
  ].join('\n')).join('\n\n').slice(0, 6500);

  return { articles, promptContext };
}

export type KnowledgeQuizQuestion = {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  answer: string;
  explanation: string;
};

/** Short safety-first learning check; educational only, not a professional certification. */
export const knowledgeQuiz: KnowledgeQuizQuestion[] = [
  {
    id: 'swollen-battery', prompt: 'Vous constatez qu’une batterie semble gonflée. Quelle est la bonne première décision ?',
    options: [
      { id: 'a', label: 'La recharger pour vérifier si elle fonctionne encore.' },
      { id: 'b', label: 'Arrêter les essais et appliquer la procédure de sécurité de l’atelier.' },
      { id: 'c', label: 'Appuyer doucement sur le boîtier pour confirmer le gonflement.' },
    ], answer: 'b', explanation: 'Ne pas charger, comprimer, percer, plier ou chauffer une batterie suspecte. Appliquer les consignes de sécurité et d’isolement prévues par l’atelier.'
  },
  {
    id: 'liquid-exposure', prompt: 'Un appareil a été exposé à un liquide. Que faut-il éviter ?',
    options: [
      { id: 'a', label: 'Le brancher pour voir s’il démarre.' },
      { id: 'b', label: 'Consigner les circonstances rapportées.' },
      { id: 'c', label: 'Suivre la procédure de prise en charge du fabricant.' },
    ], answer: 'a', explanation: 'Ne pas alimenter ni recharger un appareil humide. Documenter les faits et appliquer la procédure adaptée.'
  },
  {
    id: 'diagnostic-method', prompt: 'Quelle méthode rend un diagnostic plus fiable ?',
    options: [
      { id: 'a', label: 'Remplacer plusieurs pièces pour gagner du temps.' },
      { id: 'b', label: 'Modifier un seul facteur à la fois et noter le résultat.' },
      { id: 'c', label: 'Considérer la première hypothèse comme certaine.' },
    ], answer: 'b', explanation: 'Un test reproductible, un facteur à la fois et une consignation précise aident à distinguer faits et hypothèses.'
  },
  {
    id: 'privacy', prompt: 'Comment traiter le code de déverrouillage d’un client ?',
    options: [
      { id: 'a', label: 'Le demander et le noter dans le dossier.' },
      { id: 'b', label: 'Le transmettre par e-mail pour le retrouver.' },
      { id: 'c', label: 'Ne pas demander au client de le communiquer ; le laisser déverrouiller lui-même si nécessaire.' },
    ], answer: 'c', explanation: 'Limiter l’accès aux données au strict nécessaire. Ne jamais consigner de mot de passe, PIN ou code à usage unique.'
  },
  {
    id: 'data-erasure', prompt: 'Avant une réinitialisation pouvant effacer des données, que faut-il faire ?',
    options: [
      { id: 'a', label: 'Obtenir un accord explicite et vérifier la sauvegarde avec le client.' },
      { id: 'b', label: 'Lancer l’opération si elle semble utile.' },
      { id: 'c', label: 'Promettre que les données seront récupérables.' },
    ], answer: 'a', explanation: 'Expliquer les risques, confirmer la sauvegarde et obtenir l’accord préalable avant toute opération destructive.'
  },
  {
    id: 'quality-check', prompt: 'Que faut-il faire avant de déclarer une réparation terminée ?',
    options: [
      { id: 'a', label: 'Vérifier uniquement que l’appareil s’allume.' },
      { id: 'b', label: 'Rejouer le test initial et contrôler les fonctions potentiellement affectées.' },
      { id: 'c', label: 'Déclarer la réparation réussie même si le défaut initial n’a pas été retesté.' },
    ], answer: 'b', explanation: 'Le contrôle qualité doit reprendre le symptôme initial et les fonctions susceptibles d’avoir été affectées par l’intervention.'
  },  {
    id: 'intermittent-test', prompt: 'Une panne n’apparaît que parfois. Quelle approche est la plus fiable ?',
    options: [
      { id: 'a', label: 'Tordre légèrement le châssis jusqu’à provoquer le défaut.' },
      { id: 'b', label: 'Consigner les conditions et comparer une variable à la fois sans contrainte risquée.' },
      { id: 'c', label: 'Remplacer directement la carte principale.' },
    ], answer: 'b', explanation: 'Un journal de reproduction aide à isoler les facteurs. Il ne faut pas provoquer une panne par torsion, chauffe ou autre contrainte dangereuse.'
  },
  {
    id: 'parts-variant', prompt: 'Un fournisseur annonce une pièce compatible avec une gamme de téléphones. Que faut-il vérifier ?',
    options: [
      { id: 'a', label: 'La couleur uniquement.' },
      { id: 'b', label: 'La référence exacte, la variante du modèle et les fonctions éventuellement limitées.' },
      { id: 'c', label: 'Le prix le plus bas suffit à confirmer la compatibilité.' },
    ], answer: 'b', explanation: 'La compatibilité doit être vérifiée pour le modèle et sa variante exacts, puis les limites doivent être communiquées au client.'
  },
  {
    id: 'esd-protection', prompt: 'Le poste ESD requis n’est pas disponible. Quelle décision prendre ?',
    options: [
      { id: 'a', label: 'Continuer en touchant le moins possible la carte.' },
      { id: 'b', label: 'Improviser une mise à la terre avec un objet métallique.' },
      { id: 'c', label: 'Reporter l’intervention sur composants sensibles jusqu’à disposer d’un poste conforme.' },
    ], answer: 'c', explanation: 'Ne pas improviser une protection ESD. Appliquer le plan et les équipements vérifiés de l’atelier.'
  },
  {
    id: 'waterproof-claim', prompt: 'Après remplacement d’un écran, la fermeture paraît parfaite. Peut-on garantir l’étanchéité ?',
    options: [
      { id: 'a', label: 'Oui, l’aspect visuel suffit.' },
      { id: 'b', label: 'Non, il faut une procédure et un test adaptés ; sinon signaler que ce point n’a pas été vérifié.' },
      { id: 'c', label: 'Oui, si un adhésif neuf a été utilisé.' },
    ], answer: 'b', explanation: 'Une fermeture visuelle ou un adhésif neuf ne prouvent pas le maintien d’une classification de résistance à l’eau.'
  },
  {
    id: 'biometric-repair', prompt: 'Une fonction biométrique ne fonctionne plus après remplacement d’une pièce. Quelle est la bonne démarche ?',
    options: [
      { id: 'a', label: 'Chercher à contourner l’appairage de sécurité.' },
      { id: 'b', label: 'Consulter la procédure officielle du modèle, expliquer les limites et ne pas promettre le rétablissement.' },
      { id: 'c', label: 'Demander au client son code et enregistrer ses données biométriques.' },
    ], answer: 'b', explanation: 'Certaines fonctions sont liées à des procédures officielles, à la calibration ou à l’appairage. Ne jamais contourner la sécurité ni collecter de données biométriques.'
  },
  {
    id: 'diagnostic-confidence', prompt: 'Quelle formulation convient si les symptômes orientent vers une cause mais ne la prouvent pas ?',
    options: [
      { id: 'a', label: 'Cause confirmée.' },
      { id: 'b', label: 'Cause probable, à confirmer par le test indiqué.' },
      { id: 'c', label: 'Réparation garantie.' },
    ], answer: 'b', explanation: 'Le compte rendu doit distinguer observation, hypothèse et confirmation. Le niveau de certitude doit correspondre aux preuves disponibles.'
  },
  {
    id: 'wireless-charge', prompt: 'La recharge sans fil s’interrompt. Quelle première démarche évite une conclusion hâtive ?',
    options: [
      { id: 'a', label: 'Remplacer immédiatement la bobine.' },
      { id: 'b', label: 'Vérifier la compatibilité du modèle, le socle, son alimentation, l’alignement et les accessoires interposés.' },
      { id: 'c', label: 'Placer un objet métallique pour stabiliser la position.' },
    ], answer: 'b', explanation: 'La charge sans fil dépend du modèle, de la norme, du socle, de l’alimentation et de l’alignement. Arrêter si une chaleur anormale apparaît.'
  },
  {
    id: 'location-privacy', prompt: 'Un test GPS est nécessaire. Quelle précaution est appropriée ?',
    options: [
      { id: 'a', label: 'Enregistrer le trajet complet du client pour le comparer.' },
      { id: 'b', label: 'Obtenir son accord, limiter le test au nécessaire et ne pas conserver ses coordonnées.' },
      { id: 'c', label: 'Partager la position avec l’atelier sans l’en informer.' },
    ], answer: 'b', explanation: 'Un test technique ne justifie pas une collecte de localisation au-delà du strict nécessaire et du consentement.'
  },
  {
    id: 'data-backup', prompt: 'Aucune sauvegarde récente n’est vérifiée et une réinitialisation est envisagée. Que faire ?',
    options: [
      { id: 'a', label: 'Réinitialiser pour gagner du temps.' },
      { id: 'b', label: 'Suspendre l’opération destructive, expliquer les risques et obtenir un accord explicite après vérification par le client.' },
      { id: 'c', label: 'Demander au client son mot de passe et le conserver.' },
    ], answer: 'b', explanation: 'Ne pas lancer d’opération destructive sans accord explicite et vérification de la sauvegarde par le client. Ne jamais conserver ses identifiants.'
  },
  {
    id: 'display-panel-assessment', prompt: 'Un écran présente une image rémanente après l’affichage prolongé d’une interface. Quelle conclusion est la plus rigoureuse ?',
    options: [
      { id: 'a', label: 'La dalle est forcément définitivement brûlée.' },
      { id: 'b', label: 'Documenter les conditions, identifier la technologie de dalle et distinguer rétention temporaire et marquage persistant selon la procédure du modèle.' },
      { id: 'c', label: 'Augmenter la luminosité au maximum et laisser une image fixe pour confirmer.' },
    ], answer: 'b', explanation: 'Une image rémanente ne suffit pas à prouver un marquage permanent. Les observations doivent être reproductibles, brèves et adaptées à la technologie de dalle ; éviter les tests prolongés ou agressifs.'
  },
  {
    id: 'liquid-ingress-followup', prompt: 'Un téléphone exposé à une boisson sucrée semble fonctionner. Quelle est la bonne décision ?',
    options: [
      { id: 'a', label: 'Le laisser en charge pour vérifier si tout fonctionne.' },
      { id: 'b', label: 'Ne pas l’alimenter, documenter l’exposition et organiser une évaluation selon la procédure du modèle.' },
      { id: 'c', label: 'Le chauffer pour accélérer l’évaporation.' },
    ], answer: 'b', explanation: 'Un fonctionnement apparent n’exclut pas des résidus ou une corrosion différée. Ne pas alimenter et ne pas improviser de séchage ou de nettoyage.'
  },

  {
    id: 'electrical-habilitation', prompt: 'Un technicien a lu le module RepairNow sur la haute tension. Peut-il entrer dans un poste HT pour inspecter une cellule ?',
    options: [
      { id: 'a', label: 'Oui, si le module a été terminé avec 100 % de bonnes réponses.' },
      { id: 'b', label: 'Non : il faut une habilitation et une autorisation adaptées, les compétences métier et les procédures de l’exploitant.' },
      { id: 'c', label: 'Oui, si le poste semble hors tension.' },
    ], answer: 'b', explanation: 'Un contenu pédagogique ne forme ni n’habilite. L’accès et les opérations HT sont strictement encadrés par le Code du travail, la norme applicable et l’exploitant.'
  },
  {
    id: 'electrical-vat', prompt: 'Quel appareil remplace un vérificateur d’absence de tension (VAT) pour conclure qu’une installation est hors tension ?',
    options: [
      { id: 'a', label: 'Un multimètre numérique ordinaire.' },
      { id: 'b', label: 'Un tournevis testeur.' },
      { id: 'c', label: 'Aucun : la VAT nécessite un dispositif dédié conforme et une procédure par une personne habilitée.' },
    ], answer: 'c', explanation: 'L’INRS précise qu’un multimètre ou un tournevis testeur ne constitue pas un VAT. La vérification se fait au lieu de travail selon la procédure applicable.'
  },
  {
    id: 'electrical-capacitor', prompt: 'Un onduleur est débranché du secteur. Peut-on considérer son bus continu comme sans danger ?',
    options: [
      { id: 'a', label: 'Oui, le débranchement supprime toutes les énergies.' },
      { id: 'b', label: 'Non : des condensateurs et batteries peuvent conserver de l’énergie ; suivre la procédure constructeur et faire intervenir du personnel habilité.' },
      { id: 'c', label: 'Oui, si le voyant est éteint.' },
    ], answer: 'b', explanation: 'Une énergie stockée peut subsister après coupure. Ne pas toucher ni improviser une décharge ; appliquer les temps et contrôles prescrits par le fabricant.'
  },
  {
    id: 'electrical-pv', prompt: 'Une installation photovoltaïque est isolée côté réseau AC. Quelle affirmation est correcte ?',
    options: [
      { id: 'a', label: 'Les modules éclairés peuvent toujours produire une tension côté DC.' },
      { id: 'b', label: 'La nuit est la seule condition pour intervenir.' },
      { id: 'c', label: 'Tous les connecteurs DC peuvent être débranchés en charge.' },
    ], answer: 'a', explanation: 'Les modules éclairés produisent de l’énergie. La coupure AC ne garantit pas l’absence de tension DC ; intervention réservée aux personnes habilitées selon le périmètre PV.'
  },
  {
    id: 'electrical-fallen-line', prompt: 'Un câble électrique est tombé sur la voie publique. Quelle est la bonne réaction ?',
    options: [
      { id: 'a', label: 'S’en approcher pour lire son marquage.' },
      { id: 'b', label: 'Le déplacer avec un objet isolant improvisé.' },
      { id: 'c', label: 'Rester à distance, empêcher l’approche sans se mettre en danger et alerter les secours/l’exploitant.' },
    ], answer: 'c', explanation: 'Un câble tombé peut rester sous tension et créer une zone dangereuse. Ne pas toucher ni approcher ; alerter depuis un endroit sûr.'
  },
  {
    id: 'electrical-ev', prompt: 'Un véhicule électrique a subi un choc important et présente un dommage près de la batterie de traction. Que faire ?',
    options: [
      { id: 'a', label: 'Ouvrir le connecteur de service pour vérifier.' },
      { id: 'b', label: 'Ne pas toucher au circuit HV ; appliquer la procédure constructeur et faire intervenir une équipe habilitée.' },
      { id: 'c', label: 'Couper les câbles orange avec des pinces isolées.' },
    ], answer: 'b', explanation: 'Les opérations sur véhicules électrifiés relèvent notamment de la NF C 18-550 et de procédures propres au véhicule. Choc et dommage batterie imposent une évaluation spécialisée.'
  },


  {
    id: 'electrical-rail', prompt: 'Un technicien doit récupérer un outil tombé près d’une caténaire ferroviaire. Quelle conduite est correcte ?',
    options: [
      { id: 'a', label: 'Récupérer rapidement l’outil si aucun train n’arrive.' },
      { id: 'b', label: 'Ne pas entrer dans l’emprise ni approcher la caténaire ; prévenir le gestionnaire ferroviaire.' },
      { id: 'c', label: 'Utiliser un manche isolant improvisé.' },
    ], answer: 'b', explanation: 'Les installations ferroviaires comportent des risques électriques et de circulation spécifiques. L’accès et les interventions sont strictement encadrés.'
  },
  {
    id: 'electrical-datacenter', prompt: 'Un serveur possède deux alimentations A et B. Peut-on débrancher l’une d’elles parce que l’autre fonctionne ?',
    options: [
      { id: 'a', label: 'Oui, la redondance rend toute intervention sans risque.' },
      { id: 'b', label: 'Non sans procédure : vérifier la topologie, l’indépendance des voies, la charge et l’autorisation d’exploitation.' },
      { id: 'c', label: 'Oui, si le voyant du serveur est vert.' },
    ], answer: 'b', explanation: 'La redondance peut être partagée ou dégradée. Toute intervention exige validation de l’exploitation et analyse d’impact.'
  },
  {
    id: 'electrical-medical', prompt: 'Un équipement électromédical doit être contrôlé alors qu’il est utilisé auprès d’un patient. Quelle priorité ?',
    options: [
      { id: 'a', label: 'Débrancher immédiatement pour gagner du temps.' },
      { id: 'b', label: 'Coordonner avec l’équipe clinique et biomédicale, appliquer la procédure et garantir la continuité des soins.' },
      { id: 'c', label: 'Désactiver les alarmes le temps du contrôle.' },
    ], answer: 'b', explanation: 'La sécurité du patient et la continuité des soins priment. Les tests et interventions suivent les procédures biomédicales et fabricant.'
  },
  ...electricalSpecialistQuiz,
  ...mathematicsQuiz,
];

export type KnowledgeCaseStudy = {
  id: string;
  title: string;
  scenario: string;
  prompt: string;
  options: { id: string; label: string }[];
  answer: string;
  explanation: string;
  articleId: string;
};

/** Short case studies teach safe reasoning; they do not replace model-specific service procedures. */
export const knowledgeCaseStudies: KnowledgeCaseStudy[] = [
  {
    id: 'case-no-charge', title: 'Cas pratique : charge absente',
    scenario: 'Un client signale que son téléphone ne charge plus. Aucun signe d’humidité, de déformation ou de chaleur anormale n’est rapporté.',
    prompt: 'Quelle première démarche est la plus pertinente ?',
    options: [
      { id: 'a', label: 'Remplacer immédiatement la batterie.' },
      { id: 'b', label: 'Vérifier le symptôme, l’état du port et un accessoire compatible connu comme fonctionnel.' },
      { id: 'c', label: 'Nettoyer le port avec un objet métallique.' },
    ], answer: 'b', explanation: 'Commencer par des contrôles externes non destructifs et documentés. Ne pas introduire d’objet ni alimenter un appareil suspect.', articleId: 'charging',
  },
  {
    id: 'case-black-screen', title: 'Cas pratique : écran noir',
    scenario: 'L’écran reste noir, mais le client rapporte une vibration et une sonnerie lors d’un appel.',
    prompt: 'Quelle hypothèse faut-il garder distincte ?',
    options: [
      { id: 'a', label: 'L’appareil est forcément totalement hors tension.' },
      { id: 'b', label: 'L’appareil peut être actif malgré un défaut d’affichage ; il faut séparer signes de démarrage et affichage.' },
      { id: 'c', label: 'La carte mère est forcément irréparable.' },
    ], answer: 'b', explanation: 'Les signes de vie et le défaut d’affichage sont deux observations différentes. Documenter les faits avant de conclure.', articleId: 'display-touch',
  },
  {
    id: 'case-liquid', title: 'Cas pratique : téléphone mouillé',
    scenario: 'Un appareil a été exposé à un liquide et le client demande de le brancher quelques secondes pour vérifier.',
    prompt: 'Quelle réponse est correcte ?',
    options: [
      { id: 'a', label: 'Accepter un essai très bref.' },
      { id: 'b', label: 'Refuser l’alimentation, consigner les circonstances et suivre la procédure de prise en charge.' },
      { id: 'c', label: 'Le chauffer pour accélérer le séchage.' },
    ], answer: 'b', explanation: 'Ne pas alimenter ni charger un appareil humide. L’absence de symptôme immédiat ne prouve pas l’absence de dommage.', articleId: 'liquid-damage',
  },
  {
    id: 'case-intermittent', title: 'Cas pratique : panne intermittente',
    scenario: 'Le client dit que la charge s’interrompt parfois lorsqu’il déplace le câble, mais aucun défaut n’est visible à l’œil nu.',
    prompt: 'Que faut-il consigner avant de proposer une pièce ?',
    options: [
      { id: 'a', label: 'La cause est certaine : port de charge à remplacer.' },
      { id: 'b', label: 'Les accessoires testés, les conditions, la répétabilité et l’état du port.' },
      { id: 'c', label: 'Le client doit tordre le câble pour reproduire le défaut.' },
    ], answer: 'b', explanation: 'Le symptôme oriente une piste mais ne confirme pas la cause. Éviter les manipulations qui pourraient aggraver le dommage.', articleId: 'intermittent-faults',
  },
  {
    id: 'case-finish', title: 'Cas pratique : fin d’intervention',
    scenario: 'Un écran vient d’être remplacé. L’affichage fonctionne, mais les fonctions proches de la zone démontée n’ont pas encore été testées.',
    prompt: 'Quand la réparation peut-elle être déclarée terminée ?',
    options: [
      { id: 'a', label: 'Dès que l’écran s’allume.' },
      { id: 'b', label: 'Après reprise du test initial et contrôle des fonctions potentiellement affectées, avec limites consignées.' },
      { id: 'c', label: 'Dès que le boîtier est refermé.' },
    ], answer: 'b', explanation: 'Le contrôle final doit vérifier le symptôme initial, les fonctions affectées et les limites de test. Ne pas affirmer l’étanchéité sans test approprié.', articleId: 'post-repair-qa',
  },
  {
    id: 'case-wireless', title: 'Cas pratique : charge sans fil instable',
    scenario: 'Un appareil compatible charge sans fil sur un socle de l’atelier, mais la charge s’interrompt avec le chargeur du client et sa coque habituelle.',
    prompt: 'Quelle démarche est la plus pertinente ?',
    options: [
      { id: 'a', label: 'Conclure immédiatement à une bobine interne défectueuse.' },
      { id: 'b', label: 'Comparer séparément le socle, son alimentation, l’alignement et la coque dans des conditions sûres.' },
      { id: 'c', label: 'Ajouter une plaque métallique entre le téléphone et le socle.' },
    ], answer: 'b', explanation: 'Le test comparatif permet d’isoler les facteurs externes avant d’envisager une défaillance interne. Interrompre si un échauffement anormal apparaît.', articleId: 'wireless-charging',
  },
  {
    id: 'case-data-loss', title: 'Cas pratique : risque de perte de données',
    scenario: 'Une réinitialisation est proposée pour résoudre un blocage logiciel, mais le client ne sait pas si ses photos sont sauvegardées.',
    prompt: 'Quelle décision protège le mieux le client ?',
    options: [
      { id: 'a', label: 'Lancer la réinitialisation puis vérifier les photos.' },
      { id: 'b', label: 'Suspendre l’effacement, expliquer le risque et demander au client de vérifier sa sauvegarde avant tout accord.' },
      { id: 'c', label: 'Demander et noter ses identifiants cloud.' },
    ], answer: 'b', explanation: 'Une opération destructive exige une information claire, une sauvegarde vérifiée par le client et un accord explicite. Les identifiants ne doivent jamais être collectés.', articleId: 'backup-data-transfer',
  },
  {
    id: 'case-display-image-retention', title: 'Cas pratique : image rémanente sur écran',
    scenario: 'Après une longue utilisation d’une application, le client remarque une trace pâle de son interface sur certains fonds. Le téléphone n’a pas subi de choc récent.',
    prompt: 'Quelle démarche est la plus adaptée avant de conclure à un remplacement de dalle ?',
    options: [
      { id: 'a', label: 'Laisser une image blanche à luminosité maximale pendant plusieurs heures.' },
      { id: 'b', label: 'Identifier la technologie de dalle, documenter les conditions et réaliser des observations brèves et comparatives sans sollicitation excessive.' },
      { id: 'c', label: 'Appuyer fortement sur la zone marquée pour la faire disparaître.' },
    ], answer: 'b', explanation: 'La rétention d’image et le marquage persistant ne sont pas interchangeables. Il faut relever les faits, respecter les consignes du fabricant et ne pas promettre de réversibilité.', articleId: 'display-panel-diagnostics',
  },
  {
    id: 'case-liquid-residue', title: 'Cas pratique : exposition à une boisson',
    scenario: 'Un téléphone a reçu une boisson sucrée. Il s’allume encore, mais le client signale que le port de charge a cessé de fonctionner quelques heures plus tard.',
    prompt: 'Quelle démarche est la plus appropriée ?',
    options: [
      { id: 'a', label: 'Brancher un chargeur à faible puissance pour confirmer le défaut.' },
      { id: 'b', label: 'Ne plus alimenter l’appareil, consigner la chronologie et organiser une évaluation formée selon la procédure du modèle.' },
      { id: 'c', label: 'Gratter les contacts du port avec un outil métallique.' },
    ], answer: 'b', explanation: 'Un liquide conducteur ou laissant des résidus peut provoquer des dommages différés. Ne pas alimenter ni improviser un nettoyage ; protéger aussi les données et la batterie.', articleId: 'liquid-ingress-assessment',
  },

  {
    id: 'case-ht-substation', title: 'Cas pratique : accès à un poste HT',
    scenario: 'Un client demande à un technicien de RepairNow de photographier une cellule dans un poste électrique fermé. Le technicien possède seulement une formation générale en électricité.',
    prompt: 'Quelle décision est correcte ?',
    options: [
      { id: 'a', label: 'Entrer rapidement si aucune alarme n’est visible.' },
      { id: 'b', label: 'Refuser l’accès et demander l’intervention de l’exploitant et du personnel habilité pour cette tâche.' },
      { id: 'c', label: 'Entrer avec des chaussures isolantes.' },
    ], answer: 'b', explanation: 'Un poste HT est une zone à accès contrôlé. L’EPI seul ne remplace ni habilitation, ni autorisation, ni procédure de l’exploitant.', articleId: 'high-voltage-systems',
  },
  {
    id: 'case-ups-capacitor', title: 'Cas pratique : onduleur hors secteur',
    scenario: 'Un onduleur industriel est débranché du secteur, mais son manuel mentionne un bus continu et des batteries internes.',
    prompt: 'Que faut-il conclure ?',
    options: [
      { id: 'a', label: 'L’équipement est sans énergie car la prise est retirée.' },
      { id: 'b', label: 'Des énergies stockées ou sources internes peuvent subsister ; ne pas ouvrir et suivre la procédure constructeur avec personnel habilité.' },
      { id: 'c', label: 'Court-circuiter les bornes du condensateur pour le décharger.' },
    ], answer: 'b', explanation: 'Les condensateurs et batteries peuvent maintenir une énergie dangereuse. Aucune décharge improvisée : respecter procédure, temps d’attente et contrôles prescrits.', articleId: 'power-electronics-capacitors',
  },
  {
    id: 'case-pv-isolation', title: 'Cas pratique : panneaux solaires isolés du réseau',
    scenario: 'Une installation PV est arrêtée depuis son interface AC. Les panneaux sont en plein soleil et une intervention sur un connecteur DC est envisagée.',
    prompt: 'Quelle est la bonne approche ?',
    options: [
      { id: 'a', label: 'Débrancher le connecteur DC : l’onduleur est arrêté.' },
      { id: 'b', label: 'Considérer que la production DC peut persister et confier l’opération à une personne habilitée dans le cadre PV approprié.' },
      { id: 'c', label: 'Mettre le connecteur en court-circuit.' },
    ], answer: 'b', explanation: 'L’éclairement peut maintenir une tension DC. Ne pas débrancher sous charge ni improviser une méthode d’isolement ; suivre la procédure de l’installation.', articleId: 'photovoltaic-systems',
  },
  {
    id: 'case-ev-crash', title: 'Cas pratique : véhicule électrique accidenté',
    scenario: 'Un véhicule électrique accidenté arrive à l’atelier. Le dessous est déformé et une odeur inhabituelle est signalée près du pack batterie.',
    prompt: 'Quelle décision est la plus sûre ?',
    options: [
      { id: 'a', label: 'Soulever le véhicule et inspecter le pack.' },
      { id: 'b', label: 'Ne pas toucher au système HV, isoler la zone selon le plan du site et faire intervenir les secours/spécialistes si nécessaire.' },
      { id: 'c', label: 'Débrancher la batterie 12 V puis travailler sur les câbles orange.' },
    ], answer: 'b', explanation: 'Un pack endommagé peut présenter un risque différé. Les procédures constructeur, secours et personnel habilité sont indispensables ; ne pas improviser une mise hors tension.', articleId: 'ev-high-voltage',
  },
  {
    id: 'case-fallen-cable', title: 'Cas pratique : câble au sol',
    scenario: 'Lors d’un déplacement, un technicien voit un câble tombé près d’une clôture et des personnes qui s’en approchent.',
    prompt: 'Quelle action doit-il privilégier ?',
    options: [
      { id: 'a', label: 'Déplacer le câble avec une perche.' },
      { id: 'b', label: 'Rester à distance, avertir les personnes sans s’approcher, alerter l’exploitant et les secours.' },
      { id: 'c', label: 'Tester le câble avec un multimètre.' },
    ], answer: 'b', explanation: 'Le câble peut être sous tension et le sol environnant dangereux. Ne pas approcher ni toucher ; protéger à distance et alerter.', articleId: 'electrical-fire-arc-first-aid',
  },


  {
    id: 'case-rail-catenary', title: 'Cas pratique : outil près d’une caténaire',
    scenario: 'Un outil est tombé dans une zone ferroviaire près d’une caténaire. Aucun train n’est visible.',
    prompt: 'Quelle est la bonne décision ?',
    options: [
      { id: 'a', label: 'Entrer sur la voie et récupérer l’outil.' },
      { id: 'b', label: 'Ne pas entrer ni approcher ; alerter le gestionnaire ferroviaire selon les consignes.' },
      { id: 'c', label: 'Demander à un collègue de surveiller les trains.' },
    ], answer: 'b', explanation: 'L’absence de train visible ne réduit pas le risque de traction électrique ni ne donne accès à l’emprise. Le gestionnaire organise la récupération.', articleId: 'railway-electrification',
  },
  {
    id: 'case-data-center-feed', title: 'Cas pratique : double alimentation d’un serveur',
    scenario: 'Une alimentation de serveur est signalée en défaut dans un data center. La voie A est alimentée, la voie B semble fonctionner.',
    prompt: 'Que faut-il vérifier avant toute action ?',
    options: [
      { id: 'a', label: 'Débrancher immédiatement la voie A.' },
      { id: 'b', label: 'Faire confirmer le schéma A/B, la redondance réelle, la charge et l’autorisation par l’exploitation.' },
      { id: 'c', label: 'Basculer les disjoncteurs du rack au hasard.' },
    ], answer: 'b', explanation: 'Une voie peut être commune, en surcharge ou en maintenance. La continuité et la sécurité exigent une procédure de changement validée.', articleId: 'data-center-critical-power',
  },
  {
    id: 'case-medical-equipment', title: 'Cas pratique : maintenance d’un dispositif médical',
    scenario: 'Un appareil électromédical présente une alarme intermittente alors qu’il participe à la prise en charge d’un patient.',
    prompt: 'Quelle priorité appliquer ?',
    options: [
      { id: 'a', label: 'Débrancher l’appareil sans prévenir pour le tester.' },
      { id: 'b', label: 'Alerter l’équipe clinique et le biomédical, sécuriser la continuité du soin et appliquer la procédure.' },
      { id: 'c', label: 'Désactiver l’alarme et poursuivre.' },
    ], answer: 'b', explanation: 'Ne pas interrompre un soin ni neutraliser une alarme. Le service biomédical et l’équipe clinique coordonnent la mise hors service et les contrôles.', articleId: 'medical-electrical-environments',
  },
  ...electricalSpecialistCases,
  ...mathematicsCases,
];

export function scoreKnowledgeCaseStudies(answers: Record<string, string>) {
  const correct = knowledgeCaseStudies.filter(item => answers[item.id] === item.answer).length;
  return { correct, total: knowledgeCaseStudies.length, percentage: Math.round((correct / knowledgeCaseStudies.length) * 100) };
}

export function scoreKnowledgeQuiz(answers: Record<string, string>) {
  const correct = knowledgeQuiz.filter(question => answers[question.id] === question.answer).length;
  return { correct, total: knowledgeQuiz.length, percentage: Math.round((correct / knowledgeQuiz.length) * 100) };
}
