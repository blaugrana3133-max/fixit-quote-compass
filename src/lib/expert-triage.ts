export const triageScenarios = [
  { id: 'charging', label: 'Ne charge pas / charge lentement', observations: [
    { id: 'multiple-cables', label: 'Plusieurs câbles ou chargeurs compatibles donnent le même résultat' },
    { id: 'port-debris', label: 'Débris ou dommage visible au port' },
    { id: 'angle', label: 'La charge dépend de l’angle du connecteur' },
    { id: 'battery-drain', label: 'Décharge rapide également observée' },
    { id: 'no-detection', label: 'Aucune détection de connexion' },
  ], hypotheses: [
    { id: 'accessory', title: 'Accessoire ou alimentation externe', evidence: ['multiple-cables'], checks: ['Comparer avec un accessoire de référence compatible et vérifié.', 'Contrôler la prise secteur et le câble sans ouvrir l’appareil.'] },
    { id: 'port', title: 'Port ou liaison de charge', evidence: ['port-debris', 'angle', 'no-detection'], checks: ['Inspecter le port sous éclairage adapté, sans outil métallique ni grattage.', 'Consulter la procédure du modèle avant toute inspection interne.'] },
    { id: 'battery', title: 'Batterie ou circuit de gestion d’énergie', evidence: ['battery-drain', 'no-detection'], checks: ['Relever l’historique de charge et les symptômes associés.', 'Effectuer uniquement les contrôles prévus par la documentation du modèle.'] },
  ] },
  { id: 'display', label: 'Écran noir / affichage anormal', observations: [
    { id: 'sound-vibration', label: 'Sons, vibrations ou appels entrants encore présents' },
    { id: 'image-faint', label: 'Image très faible visible sous éclairage' },
    { id: 'after-impact', label: 'Apparu après choc ou pression' },
    { id: 'external-display', label: 'Affichage externe fonctionnel, si pris en charge' },
    { id: 'touch-only', label: 'Image présente mais tactile défaillant' },
  ], hypotheses: [
    { id: 'panel', title: 'Dalle ou ensemble écran', evidence: ['image-faint', 'after-impact', 'touch-only'], checks: ['Documenter l’image, les lignes, taches et zones tactiles touchées.', 'Vérifier la compatibilité de la pièce et les procédures de calibration.'] },
    { id: 'connection', title: 'Connexion ou nappe d’affichage', evidence: ['after-impact'], checks: ['Consulter la documentation exacte avant toute déconnexion.', 'Arrêter si connecteur arraché, broche déformée ou résistance anormale.'] },
    { id: 'system', title: 'Démarrage ou système', evidence: ['sound-vibration', 'external-display'], checks: ['Vérifier les signes de démarrage et les éléments accessibles sans effacement.', 'Préserver les données et obtenir l’accord avant toute opération logicielle destructive.'] },
  ] },
  { id: 'battery', label: 'Autonomie faible / chauffe', observations: [
    { id: 'swelling', label: 'Batterie gonflée ou coque soulevée' },
    { id: 'heat-idle', label: 'Chauffe même au repos' },
    { id: 'after-update', label: 'Début après mise à jour ou changement logiciel' },
    { id: 'rapid-drain', label: 'Chute rapide du niveau de batterie' },
    { id: 'localized-heat', label: 'Point chaud localisé inhabituel' },
  ], hypotheses: [
    { id: 'battery-wear', title: 'Vieillissement ou défaut de batterie', evidence: ['rapid-drain'], checks: ['Relever les données d’état disponibles et leur source.', 'Comparer le comportement dans des conditions reproductibles.'] },
    { id: 'software-load', title: 'Consommation logicielle ou activité en arrière-plan', evidence: ['after-update', 'heat-idle'], checks: ['Examiner les statistiques système disponibles sans réinitialiser.', 'Comparer après une période d’observation documentée.'] },
    { id: 'power-fault', title: 'Défaut de gestion d’énergie ou autre composant', evidence: ['localized-heat', 'heat-idle'], checks: ['Ne pas multiplier les cycles de charge ou tests thermiques.', 'Escalader vers une procédure de diagnostic adaptée au modèle.'] },
  ] },
  { id: 'liquid', label: 'Contact avec liquide / corrosion suspectée', observations: [
    { id: 'recent-liquid', label: 'Exposition récente à un liquide' },
    { id: 'residue', label: 'Traces, dépôt ou corrosion visibles' },
    { id: 'intermittent', label: 'Pannes intermittentes depuis l’exposition' },
    { id: 'power-issue', label: 'Ne démarre plus ou comportement électrique anormal' },
  ], hypotheses: [
    { id: 'contamination', title: 'Contamination ou corrosion', evidence: ['recent-liquid', 'residue', 'intermittent'], checks: ['Mettre hors tension si cela peut être fait sans risque et ne pas recharger.', 'Suivre la procédure atelier de prise en charge des appareils exposés aux liquides.'] },
    { id: 'secondary', title: 'Dommage secondaire sur un sous-ensemble', evidence: ['power-issue', 'intermittent'], checks: ['Documenter les symptômes avant toute intervention.', 'Ne pas tenter de démarrage répété ni de séchage par chaleur.'] },
  ] },
  { id: 'network', label: 'Réseau mobile / Wi-Fi instable', observations: [
    { id: 'one-location', label: 'Le problème survient dans un seul lieu' },
    { id: 'one-network', label: 'Un seul réseau ou opérateur est touché' },
    { id: 'all-networks', label: 'Plusieurs réseaux et lieux sont touchés' },
    { id: 'after-impact', label: 'Début après choc ou réparation' },
    { id: 'error-message', label: 'Message d’erreur SIM, eSIM ou réseau affiché' },
  ], hypotheses: [
    { id: 'coverage', title: 'Couverture ou incident opérateur', evidence: ['one-location', 'one-network'], checks: ['Comparer avec un autre appareil et une autre zone, avec accord.', 'Vérifier les incidents opérateur avant toute modification.'] },
    { id: 'config', title: 'Configuration SIM/eSIM ou paramètres', evidence: ['error-message', 'one-network'], checks: ['Noter le message exact et vérifier les paramètres non destructifs.', 'Ne pas supprimer de profil eSIM sans accord explicite.'] },
    { id: 'antenna', title: 'Antenne ou liaison matérielle', evidence: ['all-networks', 'after-impact'], checks: ['Écarter les causes externes avant ouverture.', 'Consulter les procédures de test radio propres au modèle.'] },
  ] },
  { id: 'camera', label: 'Caméra floue, noire ou indisponible', observations: [
    { id: 'camera-one-app', label: 'Le défaut apparaît dans une seule application' },
    { id: 'camera-all-apps', label: 'Le défaut apparaît dans plusieurs applications autorisées' },
    { id: 'camera-lens-damage', label: 'Verre de caméra fissuré, rayé ou obstrué' },
    { id: 'camera-after-impact', label: 'Le défaut est apparu après un choc ou une intervention' },
    { id: 'camera-focus', label: 'L’image existe mais la mise au point ne se fait pas' },
  ], hypotheses: [
    { id: 'camera-app-config', title: 'Application, autorisation ou réglage', evidence: ['camera-one-app'], checks: ['Vérifier les autorisations et essayer une autre application déjà approuvée, sans réinitialiser les données.', 'Noter si le défaut concerne une caméra ou toutes les caméras disponibles.'] },
    { id: 'camera-optics', title: 'Verre, lentille ou obstruction optique', evidence: ['camera-lens-damage', 'camera-focus'], checks: ['Inspecter extérieurement le verre et retirer uniquement les accessoires amovibles non nécessaires.', 'Ne pas appliquer de liquide, solvant ou pression sur le module optique.'] },
    { id: 'camera-module-link', title: 'Module, liaison ou calibration', evidence: ['camera-all-apps', 'camera-after-impact'], checks: ['Consulter la procédure et les exigences de calibration du code modèle exact.', 'Après ouverture, inspecter uniquement selon la documentation fabricant et vérifier la compatibilité de la pièce.'] },
  ] },
  { id: 'audio', label: 'Microphone, écouteur ou haut-parleur', observations: [
    { id: 'audio-one-app', label: 'Le défaut concerne une seule application ou un seul usage' },
    { id: 'audio-bluetooth-route', label: 'Le son est routé vers un accessoire Bluetooth' },
    { id: 'audio-one-direction', label: 'Un seul sens est touché : émission ou réception' },
    { id: 'audio-grille', label: 'Grille obstruée ou endommagée visuellement' },
    { id: 'audio-after-impact', label: 'Le défaut est apparu après choc ou réparation' },
  ], hypotheses: [
    { id: 'audio-routing-settings', title: 'Routage audio, application ou réglages', evidence: ['audio-one-app', 'audio-bluetooth-route'], checks: ['Vérifier la sortie audio sélectionnée, le volume et les autorisations de l’application.', 'Comparer avec un appel ou un enregistrement de test autorisé, sans enregistrer de conversation privée.'] },
    { id: 'audio-acoustic-path', title: 'Grille ou chemin acoustique', evidence: ['audio-grille', 'audio-one-direction'], checks: ['Inspecter la grille sans introduire d’aiguille ni de liquide.', 'Ne pas utiliser d’air comprimé puissant susceptible d’endommager la membrane.'] },
    { id: 'audio-module-link', title: 'Microphone, haut-parleur ou liaison interne', evidence: ['audio-after-impact', 'audio-one-direction'], checks: ['Identifier précisément le microphone ou haut-parleur concerné à partir du manuel du modèle.', 'Consulter la procédure fabricant avant toute ouverture ou remplacement.'] },
  ] },
  { id: 'intermittent', label: 'Panne intermittente', observations: [
    { id: 'movement', label: 'Le défaut dépend d’un mouvement ou d’une pression' },
    { id: 'temperature', label: 'Le défaut dépend de la température' },
    { id: 'after-repair', label: 'Le défaut est apparu après une réparation' },
    { id: 'random', label: 'Le défaut semble aléatoire et difficile à reproduire' },
  ], hypotheses: [
    { id: 'mechanical', title: 'Connexion ou dommage mécanique', evidence: ['movement', 'after-repair'], checks: ['Reproduire sans torsion ni pression dommageable et consigner les conditions.', 'Inspecter les zones concernées uniquement selon la procédure du modèle.'] },
    { id: 'thermal', title: 'Comportement dépendant de la température', evidence: ['temperature'], checks: ['Noter la température ambiante et les conditions, sans provoquer de surchauffe.', 'Arrêter si la chaleur devient anormale.'] },
    { id: 'software', title: 'Cause logicielle ou interaction de service', evidence: ['random'], checks: ['Noter fréquence, applications et contexte de reproduction.', 'Privilégier les vérifications réversibles et préserver les données.'] },
  ] },
  { id: 'startup', label: 'Ne démarre pas / redémarre en boucle', observations: [
    { id: 'startup-logo-loop', label: 'Le logo apparaît puis l’appareil redémarre' },
    { id: 'startup-recovery', label: 'Un écran de récupération ou un message système apparaît' },
    { id: 'startup-signs-life', label: 'Sons, vibrations ou notifications présents malgré un écran noir' },
    { id: 'startup-after-update', label: 'Le défaut a commencé après une mise à jour ou une installation' },
    { id: 'startup-after-impact', label: 'Le défaut est apparu après un choc ou une intervention' },
    { id: 'startup-no-response', label: 'Aucune réaction avec un accessoire d’alimentation vérifié' },
    { id: 'recent-liquid', label: 'L’appareil a été exposé récemment à un liquide' },
    { id: 'abnormal-heat', label: 'L’appareil chauffe anormalement' },
    { id: 'swelling', label: 'La batterie semble gonflée ou le boîtier se soulève' },
  ], hypotheses: [
    { id: 'startup-software', title: 'Démarrage logiciel ou mise à jour', evidence: ['startup-logo-loop', 'startup-recovery', 'startup-after-update'], checks: ['Relever le message exact, la version du système et le contexte d’apparition.', 'Consulter les procédures officielles de récupération du modèle sans lancer d’effacement.', 'Vérifier la sauvegarde et obtenir un accord explicite avant toute restauration ou réinitialisation.'] },
    { id: 'startup-power', title: 'Alimentation, batterie ou circuit de charge', evidence: ['startup-no-response', 'startup-logo-loop'], checks: ['Ne tester qu’avec un accessoire compatible connu comme fonctionnel si l’appareil est sec et sans signe de dommage.', 'Ne pas multiplier les cycles de démarrage ou de charge ; arrêter en cas de chaleur, odeur ou déformation.'] },
    { id: 'startup-display', title: 'Affichage ou liaison écran', evidence: ['startup-signs-life', 'startup-after-impact'], checks: ['Distinguer l’absence d’image d’une absence réelle de démarrage à partir de signes observables.', 'Consulter le manuel exact avant toute ouverture ou déconnexion.'] },
  ] },
  { id: 'touch', label: 'Tactile imprécis / touches fantômes', observations: [
    { id: 'touch-dead-zone', label: 'Une zone précise ne répond plus au toucher' },
    { id: 'touch-ghost', label: 'Des touches se déclenchent sans contact' },
    { id: 'touch-charging-only', label: 'Le défaut apparaît surtout pendant la charge' },
    { id: 'touch-after-repair', label: 'Le défaut est apparu après un remplacement d’écran' },
    { id: 'touch-protector', label: 'Le défaut change après retrait d’un accessoire amovible' },
    { id: 'touch-impact', label: 'La vitre ou le châssis est fissuré ou déformé' },
  ], hypotheses: [
    { id: 'touch-panel', title: 'Dalle tactile ou ensemble écran', evidence: ['touch-dead-zone', 'touch-ghost', 'touch-after-repair', 'touch-impact'], checks: ['Cartographier les zones touchées sans exercer de pression excessive.', 'Vérifier la référence exacte de l’écran et les exigences de calibration du fabricant.', 'Après réparation, contrôler méthodiquement toute la surface tactile et les fonctions associées.'] },
    { id: 'touch-accessory', title: 'Protection, accessoire ou environnement', evidence: ['touch-protector'], checks: ['Retirer uniquement les accessoires amovibles avec l’accord du client puis comparer dans les mêmes conditions.', 'Garder les mains et la surface propres et sèches ; ne pas appliquer de liquide dans les ouvertures.'] },
    { id: 'touch-power', title: 'Alimentation ou perturbation pendant la charge', evidence: ['touch-charging-only'], checks: ['Arrêter le test si l’appareil ou le chargeur chauffe anormalement.', 'Comparer avec un chargeur et un câble compatibles et vérifiés, uniquement si aucun signe de dommage n’est présent.'] },
  ] },
] as const;

export type TriageScenarioId = typeof triageScenarios[number]['id'];
export type TriageConfidence = 'piste à examiner' | 'indices concordants';
export type TriageResult = {
  hypotheses: { id: string; title: string; matches: number; total: number; confidence: TriageConfidence }[];
  nextChecks: string[];
  safetyStop: boolean;
  message: string;
};

const SAFETY_OBSERVATION_IDS = new Set([
  'swelling', 'swelling-deformation', 'recent-liquid', 'residue', 'abnormal-heat',
  'smoke-fire', 'puncture-crush', 'hissing-projection', 'leakage', 'unusual-odor',
]);

function getSafetyChecks(selected: Set<string>): string[] {
  const checks = new Set<string>();
  if (['smoke-fire', 'hissing-projection'].some(id => selected.has(id))) {
    checks.add('Éloigner les personnes, évacuer selon le plan du site et appeler les secours depuis un endroit sûr.');
    checks.add('Ne pas toucher, déplacer ou tenter de manipuler l’appareil ou la batterie.');
  }
  if (['swelling', 'swelling-deformation', 'puncture-crush', 'leakage'].some(id => selected.has(id))) {
    checks.add('Interrompre la réparation et toute charge ; ne pas percer, plier, comprimer ni manipuler davantage la batterie.');
    checks.add('Appliquer la procédure écrite de l’atelier avec du personnel formé ; ne pas déplacer l’appareil si cela présente un risque.');
  }
  if (['recent-liquid', 'residue'].some(id => selected.has(id))) {
    checks.add('Ne pas connecter l’appareil à une alimentation et ne pas tenter de remise sous tension.');
    checks.add('Consigner les circonstances et suivre la procédure de prise en charge du fabricant ou de l’atelier.');
  }
  if (['abnormal-heat', 'unusual-odor'].some(id => selected.has(id))) {
    checks.add('Cesser l’utilisation et la charge ; ne pas refroidir brutalement l’appareil ni provoquer de nouveaux essais.');
    checks.add('Éloigner les personnes et demander une évaluation par du personnel formé selon la procédure de sécurité.');
  }
  return [...checks];
}

export function buildExpertTriage(scenarioId: string, selected: string[]): TriageResult | null {
  const scenario = triageScenarios.find(item => item.id === scenarioId);
  if (!scenario) return null;

  const selectedIds = new Set(selected);
  const safetyStop = [...selectedIds].some(id => SAFETY_OBSERVATION_IDS.has(id));
  if (safetyStop) {
    return {
      hypotheses: [],
      nextChecks: getSafetyChecks(selectedIds),
      safetyStop: true,
      message: 'Essais interrompus : un critère de sécurité a été sélectionné. Ne pas poursuivre le diagnostic normal.',
    };
  }

  const hypotheses = scenario.hypotheses.map(item => {
    const matches = item.evidence.filter(id => selectedIds.has(id)).length;
    const coverage = item.evidence.length > 0 ? matches / item.evidence.length : 0;
    return {
      id: item.id,
      title: item.title,
      matches,
      total: item.evidence.length,
      confidence: (matches >= 2 && coverage >= 0.5 ? 'indices concordants' : 'piste à examiner') as TriageConfidence,
    };
  }).filter(item => item.matches > 0)
    .sort((a, b) => b.matches - a.matches || a.title.localeCompare(b.title, 'fr'));

  const nextChecks = scenario.hypotheses
    .filter(item => hypotheses.some(hypothesis => hypothesis.id === item.id))
    .flatMap(item => item.checks)
    .slice(0, 6);

  return {
    hypotheses,
    nextChecks: nextChecks.length
      ? nextChecks
      : ['Compléter les observations et rechercher un symptôme reproductible.', 'Consulter la fiche de connaissance correspondante et la documentation fabricant.'],
    safetyStop: false,
    message: hypotheses.length
      ? 'Classement indicatif fondé uniquement sur les observations cochées ; aucune piste ne constitue une confirmation.'
      : 'Aucun indice discriminant sélectionné : le diagnostic reste ouvert.',
  };
}
