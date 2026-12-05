export type QualityCheckStatus = 'pending' | 'pass' | 'fail' | 'not-applicable';
export type QualityCheck = {
  id: string;
  group: string;
  label: string;
  critical: boolean;
  guidance: string;
};

/** Generic post-repair checks. Only test functions present on the device and safe to exercise. */
export const repairQualityChecks: QualityCheck[] = [
  { id: 'initial-symptom', group: 'Validation de la demande', label: 'Le symptôme initial a été retesté dans des conditions comparables', critical: true, guidance: 'Reprendre le scénario décrit à l’arrivée et noter si le défaut est résolu, réduit ou toujours présent.' },
  { id: 'visual-condition', group: 'Validation de la demande', label: 'L’état extérieur et l’assemblage ont été inspectés', critical: true, guidance: 'Vérifier alignement, jeu, visserie prévue, absence de pincement visible et état des surfaces.' },
  { id: 'display-touch', group: 'Affichage et commandes', label: 'Affichage et tactile vérifiés sur les zones utiles', critical: false, guidance: 'Contrôler plusieurs zones et niveaux de luminosité, si ces fonctions existent.' },
  { id: 'buttons-haptics', group: 'Affichage et commandes', label: 'Boutons, vibration et retours physiques vérifiés', critical: false, guidance: 'Tester uniquement les commandes présentes, sans forcer.' },
  { id: 'audio-micro', group: 'Audio et image', label: 'Microphones et haut-parleurs vérifiés avec accord', critical: false, guidance: 'Utiliser un test neutre ; ne pas enregistrer de conversation ni consulter de contenu privé.' },
  { id: 'cameras', group: 'Audio et image', label: 'Caméras et flash vérifiés si présents', critical: false, guidance: 'Vérifier aperçu, mise au point et bascule entre modules disponibles, sans conserver d’image personnelle.' },
  { id: 'biometrics', group: 'Sécurité et identité', label: 'Biométrie et fonctions de sécurité vérifiées si autorisées', critical: false, guidance: 'Ne pas demander ni conserver le code secret. Certaines réparations nécessitent une procédure officielle ou une calibration.' },
  { id: 'charging', group: 'Connectivité et alimentation', label: 'Charge et connecteur vérifiés avec accessoires compatibles', critical: true, guidance: 'Uniquement si appareil sec, batterie et port sans signe de danger ; surveiller toute chauffe anormale.' },
  { id: 'wireless', group: 'Connectivité et alimentation', label: 'Wi-Fi, Bluetooth et réseau vérifiés si concernés', critical: false, guidance: 'Éviter de modifier les comptes, mots de passe ou réglages personnels sans accord.' },
  { id: 'sensors', group: 'Fonctions complémentaires', label: 'Capteurs et fonctions de proximité vérifiés si présents', critical: false, guidance: 'Adapter le test au modèle et à la documentation constructeur.' },
  { id: 'thermal', group: 'Sécurité et intégrité', label: 'Aucune chauffe, odeur, déformation ou alerte anormale constatée', critical: true, guidance: 'Au moindre signe de batterie endommagée ou d’échauffement anormal, arrêter les essais et appliquer la procédure atelier.' },
  { id: 'sealing', group: 'Sécurité et intégrité', label: 'Limites d’étanchéité expliquées et consignées', critical: true, guidance: 'Ne jamais déclarer l’étanchéité restaurée sans procédure et test adaptés au modèle ; un joint neuf seul ne suffit pas.' },
  { id: 'data-state', group: 'Données et restitution', label: 'État des données et éventuelles opérations effectuées expliqués', critical: true, guidance: 'Confirmer avec le client les éventuels changements, pertes ou limites ; ne pas promettre une conservation absolue.' },
  { id: 'parts-traceability', group: 'Données et restitution', label: 'Pièces et références réellement montées consignées', critical: false, guidance: 'Noter référence, provenance, état (neuf, reconditionné, récupéré) et preuve de compatibilité disponible.' },
  { id: 'limitations', group: 'Données et restitution', label: 'Tests non réalisés et réserves communiqués', critical: true, guidance: 'Distinguer clairement testé, non testé, non applicable et résultat incertain.' },
  { id: 'customer-handover', group: 'Données et restitution', label: 'Consignes d’usage, garantie applicable et restitution expliquées', critical: false, guidance: 'Présenter les limites et recommandations pertinentes sans promettre une durée de vie ou un résultat non vérifié.' },
];

// Pre-group the static checklist once; the UI reuses this structure on every state update.
export const repairQualityCheckGroups = Array.from(
  repairQualityChecks.reduce((groups, check) => {
    const group = groups.get(check.group) ?? [];
    group.push(check);
    groups.set(check.group, group);
    return groups;
  }, new Map<string, QualityCheck[]>()).entries(),
).map(([group, checks]) => ({ group, checks }));

export type QualityControlSummary = {
  total: number;
  completed: number;
  passed: number;
  failed: number;
  notApplicable: number;
  pending: number;
  criticalFailures: string[];
  missingJustifications: string[];
  readyForHandover: boolean;
};

/** A failed check always blocks handover; every not-applicable result needs a written reason. */
export function summarizeQualityControl(statuses: Record<string, QualityCheckStatus>, notes: Record<string, string> = {}): QualityControlSummary {
  const values = repairQualityChecks.map(check => ({ check, status: statuses[check.id] ?? 'pending' }));
  const failed = values.filter(item => item.status === 'fail');
  const pending = values.filter(item => item.status === 'pending');
  const criticalFailures = failed.filter(item => item.check.critical).map(item => item.check.id);
  const missingJustifications = values.filter(item => item.status === 'not-applicable' && (notes[item.check.id] ?? '').trim().length < 8).map(item => item.check.id);
  return {
    total: repairQualityChecks.length,
    completed: values.length - pending.length,
    passed: values.filter(item => item.status === 'pass').length,
    failed: failed.length,
    notApplicable: values.filter(item => item.status === 'not-applicable').length,
    pending: pending.length,
    criticalFailures,
    missingJustifications,
    readyForHandover: pending.length === 0 && failed.length === 0 && missingJustifications.length === 0,
  };
}
