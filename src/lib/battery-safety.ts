export const batteryWarningSigns = [
  { id: 'smoke-fire', emergency: true },
  { id: 'hissing-projection', emergency: true },
  { id: 'swelling-deformation', emergency: false },
  { id: 'puncture-crush', emergency: false },
  { id: 'leakage', emergency: false },
  { id: 'unusual-odor', emergency: false },
  { id: 'abnormal-heat', emergency: false },
  { id: 'rapid-discharge', emergency: false },
] as const;

export type BatteryWarningSign = typeof batteryWarningSigns[number]['id'];
export type BatterySafetyLevel = 'no-warning-reported' | 'damaged-battery' | 'emergency';

export function assessBatterySafety(signs: readonly string[]): BatterySafetyLevel {
  const knownSigns = new Set<string>(batteryWarningSigns.map(sign => sign.id));
  const selected = signs.filter(sign => knownSigns.has(sign));
  if (selected.some(sign => batteryWarningSigns.find(item => item.id === sign)?.emergency)) return 'emergency';
  if (selected.length > 0) return 'damaged-battery';
  return 'no-warning-reported';
}

export const batterySafetySources = [
  { title: 'INRS — Se protéger contre les batteries au lithium endommagées (ED 6475)', url: 'https://www.inrs.fr/dam/inrs/CataloguePapier/ED/TI-ED-6475.pdf' },
  { title: 'INRS — Charger une batterie au lithium en toute sécurité (ED 6476)', url: 'https://www.inrs.fr/dam/inrs/CataloguePapier/ED/TI-ED-6476.pdf' },
  { title: 'INRS — Utilisation de batteries au lithium : risques et prévention', url: 'https://www.inrs.fr/metiers/Energie/utilisation-batteries-lithium/utilisation-batteries-lithium-risques.html' },
] as const;
