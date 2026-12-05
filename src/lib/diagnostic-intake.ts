export const CONNECTION_TYPES = ['Wi-Fi', 'Bluetooth', 'Réseau mobile / appels', 'GPS / localisation', 'Plusieurs connexions'] as const;

export const CONNECTION_CHECKS: Record<(typeof CONNECTION_TYPES)[number], string[]> = {
  'Wi-Fi': ['Comparer avec un autre réseau Wi-Fi autorisé et vérifier si d’autres appareils se connectent au même point d’accès.', 'Noter si le réseau est visible, si l’association échoue ou si seule l’accès Internet manque.', 'Vérifier date/heure automatiques et mode avion sans demander ni noter le mot de passe du client.'],
  'Bluetooth': ['Tester avec un accessoire connu compatible et vérifier s’il fonctionne avec un autre appareil.', 'Distinguer appareil non détecté, association impossible et coupures après connexion.', 'Éloigner temporairement les sources d’interférences et noter la distance et les conditions du test.'],
  'Réseau mobile / appels': ['Comparer l’indication réseau dans une zone habituelle et vérifier les incidents opérateur connus.', 'Noter si les appels, SMS et données mobiles sont affectés séparément.', 'Ne pas retirer ni supprimer un profil SIM/eSIM sans accord explicite et procédure opérateur.'],
  'GPS / localisation': ['Comparer en extérieur dégagé et noter si le défaut touche une seule application ou plusieurs.', 'Vérifier les autorisations de localisation et les réglages de précision avec l’accord du client.', 'Ne pas conserver de coordonnées, d’historique de déplacement ou de capture contenant une adresse personnelle.'],
  'Plusieurs connexions': ['Comparer chaque technologie séparément afin d’éviter de conclure à une panne commune trop tôt.', 'Noter les fonctions touchées, le contexte et les messages exacts.', 'Privilégier les vérifications réversibles avant toute réinitialisation des réglages réseau.'],
};

export const DIAGNOSTIC_ACTIONS = [
  'Redémarrage de l’appareil',
  'Essai avec un autre câble ou chargeur compatible',
  'Essai sur une autre prise électrique',
  'Déconnexion des accessoires externes',
  'Vérification après une mise à jour',
  'Aucune manipulation effectuée',
] as const;

export const DIAGNOSTIC_FOLLOW_UP: Record<string, string> = {
  'Ne s’allume plus': 'L’appareil réagit-il encore (voyant, vibration, son) ?',
  'Ne charge plus': 'Le problème a-t-il été constaté avec plusieurs accessoires de charge compatibles ?',
  'Écran cassé ou noir': 'L’appareil semble-t-il fonctionner malgré l’écran (son, vibration, notification) ?',
  'Très lent ou se bloque': 'Le ralentissement concerne-t-il tout l’appareil ou seulement une application ?',
  'Surchauffe': 'La chaleur apparaît-elle pendant la charge, l’utilisation ou même au repos ?',
  'Bruit inhabituel': 'Le bruit apparaît-il au démarrage, pendant l’utilisation ou en continu ?',
  'Problème de connexion': 'La difficulté concerne-t-elle le Wi-Fi, le Bluetooth ou le réseau mobile ?',
  'Autre symptôme': 'Quel comportement inhabituel observez-vous exactement ?',
};

export function toggleDiagnosticAction(current: string[], action: string): string[] {
  const none = 'Aucune manipulation effectuée';
  if (action === none) return current.includes(none) ? [] : [none];
  const withoutNone = current.filter(item => item !== none);
  return withoutNone.includes(action)
    ? withoutNone.filter(item => item !== action)
    : [...withoutNone, action];
}

export type GuidedDiagnosticInput = {
  symptoms: string[];
  since: string;
  context: string;
  actions: string[];
  observation: string;
  errorCode: string;
  details: string;
  connectionType?: string;
  usageImpact?: string;
  frequency?: string;
};

export function buildGuidedDiagnosticSummary(input: GuidedDiagnosticInput): string {
  return [
    'Résumé guidé des symptômes :',
    `Symptômes : ${input.symptoms.length ? input.symptoms.join(', ') : 'Non précisés'}.`,
    `Depuis : ${input.since}.`,
    `Contexte : ${input.context || 'Non précisé'}.`,
    input.usageImpact ? `Impact sur l’utilisation : ${input.usageImpact}.` : '',
    input.frequency ? `Fréquence : ${input.frequency}.` : '',
    input.connectionType ? `Connexion concernée : ${input.connectionType}.` : '',
    `Vérifications déjà effectuées : ${input.actions.length ? input.actions.join(', ') : 'Non précisées'}.`,
    input.observation.trim() ? `Observation complémentaire : ${input.observation.trim()}` : '',
    input.errorCode.trim() ? `Message ou code d’erreur : ${input.errorCode.trim()}` : '',
    input.details.trim() ? `Autres précisions : ${input.details.trim()}` : '',
  ].filter(Boolean).join('\n').slice(0, 1800);
}
