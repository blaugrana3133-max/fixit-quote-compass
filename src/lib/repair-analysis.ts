export type MeasurementInput = { voltage?: number; current?: number; resistance?: number };
export type MeasurementResult = { powerW?: number; voltageV?: number; currentA?: number; resistanceOhm?: number; messages: string[] };
const valid = (value: number | undefined) => value === undefined || (Number.isFinite(value) && value >= 0);
/** Educational low-voltage Ohm-law helper. It never instructs probing live equipment. */
export function calculateOhmsLaw(input: MeasurementInput): MeasurementResult {
  const { voltage, current, resistance } = input;
  if (![voltage, current, resistance].every(valid)) throw new Error('Les valeurs doivent être des nombres finis positifs ou nulles.');
  const known = [voltage, current, resistance].filter(value => value !== undefined).length;
  if (known < 2) throw new Error('Renseigne au moins deux valeurs parmi tension, courant et résistance.');
  let v = voltage, i = current, r = resistance;
  if (v !== undefined && i !== undefined && r !== undefined) {
    const expectedVoltage = i * r;
    const tolerance = 1e-6 * Math.max(1, Math.abs(v), Math.abs(expectedVoltage));
    if (Math.abs(v - expectedVoltage) > tolerance) {
      throw new Error('Les trois valeurs ne sont pas cohérentes avec la loi d’Ohm (U = R × I).');
    }
  }
  if (v === undefined) v = (i as number) * (r as number);
  else if (i === undefined) {
    if (r === undefined || r === 0) throw new Error('La résistance ne peut pas être nulle ou absente pour calculer le courant.');
    i = v / r;
  } else if (r === undefined) {
    if (i === 0) throw new Error('Le courant ne peut pas être nul pour calculer la résistance.');
    r = v / i;
  }
  const powerW = (v as number) * (i as number);
  const messages = ['Résultat théorique selon la loi d’Ohm, dans un modèle résistif simple.', 'Ne pas utiliser ces résultats comme consigne de mesure sur un appareil alimenté ou un circuit secteur.'];
  if (powerW > 0) messages.push(`Puissance calculée : ${powerW.toPrecision(4)} W. Vérifier la puissance admissible du composant dans sa documentation.`);
  return { voltageV: v, currentA: i, resistanceOhm: r, powerW, messages };
}

export type TriageInput = { liquid?: boolean; swollenBattery?: boolean; smokeOrBurningSmell?: boolean; unusualHeat?: boolean; damagedHighVoltageEquipment?: boolean };
export function assessSafety(input: TriageInput): { stopUse: boolean; urgent: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (input.liquid) reasons.push('Présence ou suspicion de liquide : ne pas remettre sous tension ni recharger avant contrôle qualifié.');
  if (input.swollenBattery) reasons.push('Batterie gonflée : ne pas charger, comprimer, percer ni démonter ; éloigner des matières combustibles et faire traiter par un professionnel.');
  if (input.smokeOrBurningSmell) reasons.push('Fumée ou odeur de brûlé : cesser l’utilisation, s’éloigner et suivre les consignes locales de sécurité incendie.');
  if (input.unusualHeat) reasons.push('Échauffement anormal : arrêter l’utilisation et laisser l’appareil dans un endroit sûr, sans le manipuler inutilement.');
  if (input.damagedHighVoltageEquipment) reasons.push('Équipement secteur ou haute tension endommagé : ne pas ouvrir ni intervenir ; faire appel à un professionnel qualifié.');
  return { stopUse: reasons.length > 0, urgent: Boolean(input.smokeOrBurningSmell || input.swollenBattery), reasons };
}

export function buildDiagnosticSummary(data: { device: string; model: string; symptom: string; observations: string; checks: string[]; hypotheses: string[]; safety: string[] }): string {
  return ['REPAIRNOW — SYNTHÈSE DE DIAGNOSTIC', `Appareil : ${data.device || 'Non renseigné'}`, `Modèle : ${data.model || 'Non renseigné'}`, `Symptôme : ${data.symptom || 'Non renseigné'}`, `Observations : ${data.observations || 'Non renseignées'}`, 'Contrôles effectués :', ...(data.checks.length ? data.checks.map(x => `- ${x}`) : ['- Aucun']), 'Hypothèses à vérifier (non confirmées) :', ...(data.hypotheses.length ? data.hypotheses.map(x => `- ${x}`) : ['- Aucune']), 'Alertes de sécurité :', ...(data.safety.length ? data.safety.map(x => `- ${x}`) : ['- Aucune déclarée']), 'Cette synthèse ne constitue pas un diagnostic certain. Vérifier les procédures du fabricant et les compétences requises avant toute intervention.'].join('\n');
}

/** Parse une mesure saisie avec virgule ou point décimal (champ utilisateur français). */
export function parseLocalizedMeasurement(raw: string): number | undefined {
  const normalized = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!normalized) return undefined;
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}
