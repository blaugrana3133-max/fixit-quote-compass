export const partCompatibilityEvidence = [
  { id: 'exact-model-listed', label: 'Le code modèle exact est explicitement listé par la source' },
  { id: 'name-only', label: 'Seul le nom commercial ou la famille semble correspondre' },
  { id: 'supplier-confirmed', label: 'Le fournisseur a confirmé par écrit la référence et la variante' },
  { id: 'not-listed', label: 'Le code modèle exact est absent de la liste consultée' },
  { id: 'mismatch', label: 'La source indique une incompatibilité' },
] as const;

export type PartCompatibilityEvidence = typeof partCompatibilityEvidence[number]['id'];
export type PartCompatibilityAssessment = 'incomplete' | 'listed-needs-crosscheck' | 'supplier-confirmed-needs-crosscheck' | 'name-only-unverified' | 'not-listed' | 'incompatible';

export interface PartCompatibilityRecord {
  brand: string;
  model: string;
  modelCode: string;
  variant: string;
  partType: string;
  partNumber: string;
  supplier: string;
  sourceUrl: string;
  evidence: PartCompatibilityEvidence | '';
}

export function assessPartCompatibility(record: PartCompatibilityRecord): PartCompatibilityAssessment {
  if (![record.brand, record.model, record.modelCode, record.partType, record.partNumber, record.supplier, record.sourceUrl, record.evidence].every(value => value.trim()) || !isHttpsSource(record.sourceUrl)) return 'incomplete';
  if (record.evidence === 'mismatch') return 'incompatible';
  if (record.evidence === 'not-listed') return 'not-listed';
  if (record.evidence === 'name-only') return 'name-only-unverified';
  if (record.evidence === 'supplier-confirmed') return 'supplier-confirmed-needs-crosscheck';
  return 'listed-needs-crosscheck';
}

export function isHttpsSource(value: string): boolean {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}

export const compatibilitySources = [
  { id: 'ifixit', title: 'iFixit — vérification de compatibilité', url: 'https://www.ifixit.com/Info/Part_Verification', note: 'Quand le vérificateur est disponible sur une fiche produit, sélectionner le code exact et vérifier qu’il apparaît dans la liste.' },
  { id: 'partsivo', title: 'Partsivo — catalogue de compatibilité indépendant', url: 'https://partsivo.com/compatibility', note: 'Comparer la catégorie, la marque, le modèle et la référence. La couverture varie selon les appareils et les pièces ; une correspondance de nom ne prouve pas l’interchangeabilité.' },
  { id: 'ifixit-parts', title: 'iFixit — pièces pour téléphones', url: 'https://www.ifixit.com/en-eu/Parts/Phone', note: 'Utiliser les informations de la fiche de la pièce et le contrôle de compatibilité lorsqu’il est proposé.' },
] as const;
