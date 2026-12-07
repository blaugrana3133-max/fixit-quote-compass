/**
 * Registre local de compatibilité modèle ↔ pièce.
 * Ce module structure les preuves ; il ne prétend pas contenir un catalogue OEM mondial.
 */
export const FITMENT_SOURCE_TYPES = [
  { id: 'manufacturer-catalog', label: 'Catalogue officiel du fabricant' },
  { id: 'manufacturer-manual', label: 'Manuel / documentation technique fabricant' },
  { id: 'authorized-distributor', label: 'Distributeur agréé / catalogue autorisé' },
  { id: 'licensed-database', label: 'Base professionnelle sous licence (TecAlliance, etc.)' },
  { id: 'independent-catalog', label: 'Catalogue indépendant (recoupement requis)' },
  { id: 'supplier-listing', label: 'Fiche fournisseur / vendeur' },
] as const;

export type FitmentSourceType = typeof FITMENT_SOURCE_TYPES[number]['id'];
export type FitmentEvidence = 'exact-model-listed' | 'supplier-confirmed' | 'name-only' | 'not-listed' | 'mismatch';
export type FitmentStatus =
  | 'incomplete'
  | 'name-only-unverified'
  | 'incompatible'
  | 'not-listed'
  | 'supplier-confirmed-needs-oem-crosscheck'
  | 'catalog-listed-needs-technical-validation'
  | 'official-model-listed-needs-final-validation';

export interface DetailedPartFitmentRecord {
  category: string;
  brand: string;
  model: string;
  modelCode: string;
  productionYear: string;
  region: string;
  hardwareRevision: string;
  partType: string;
  oemPartNumber: string;
  replacementPartNumber: string;
  supersedes: string;
  supplierSku: string;
  connector: string;
  dimensions: string;
  sourceType: FitmentSourceType | '';
  sourceTitle: string;
  sourceUrl: string;
  checkedOn: string;
  evidence: FitmentEvidence | '';
  checks: {
    exactModel: boolean;
    region: boolean;
    revision: boolean;
    connector: boolean;
    dimensions: boolean;
    supersession: boolean;
  };
}

export const EMPTY_DETAILED_FITMENT: DetailedPartFitmentRecord = {
  category: '', brand: '', model: '', modelCode: '', productionYear: '', region: '', hardwareRevision: '',
  partType: '', oemPartNumber: '', replacementPartNumber: '', supersedes: '', supplierSku: '', connector: '',
  dimensions: '', sourceType: '', sourceTitle: '', sourceUrl: '', checkedOn: '', evidence: '',
  checks: { exactModel: false, region: false, revision: false, connector: false, dimensions: false, supersession: false },
};

export const FITMENT_CHECKS = [
  { id: 'exactModel', label: 'Code modèle complet identique à la documentation' },
  { id: 'region', label: 'Région / marché / variante confirmés' },
  { id: 'revision', label: 'Révision matérielle ou plage de production recoupée' },
  { id: 'connector', label: 'Connecteur, brochage et détrompage documentés' },
  { id: 'dimensions', label: 'Dimensions, fixations et caractéristiques recoupées' },
  { id: 'supersession', label: 'Remplacement / supersession OEM explicitement documenté ou déclaré non applicable' },
] as const;

export function normalizePartReference(value: string): string {
  return value.normalize('NFKC').toLocaleUpperCase('en-US').replace(/[\s._/\\-]+/g, '').replace(/[^A-Z0-9]/g, '');
}

export function arePartReferencesIdentical(first: string, second: string): boolean {
  const a = normalizePartReference(first);
  const b = normalizePartReference(second);
  return Boolean(a && b && a === b);
}

export function isSecureSourceUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    const hostname = parsed.hostname.toLocaleLowerCase('en-US');
    return parsed.protocol === 'https:' && Boolean(hostname) && !parsed.username && !parsed.password
      && hostname !== 'localhost' && !hostname.endsWith('.local');
  } catch {
    return false;
  }
}

export type FitmentReviewSeverity = 'blocking' | 'warning' | 'info';
export interface FitmentReviewIssue {
  code: string;
  severity: FitmentReviewSeverity;
  message: string;
}

const SOURCE_AUTHORITY: Record<FitmentSourceType, { level: number; label: string }> = {
  'manufacturer-catalog': { level: 4, label: 'Constructeur' },
  'manufacturer-manual': { level: 4, label: 'Documentation constructeur' },
  'authorized-distributor': { level: 3, label: 'Distributeur agréé' },
  'licensed-database': { level: 3, label: 'Base professionnelle sous licence' },
  'independent-catalog': { level: 2, label: 'Catalogue indépendant' },
  'supplier-listing': { level: 1, label: 'Fiche fournisseur' },
};

export function getFitmentSourceAuthority(sourceType: FitmentSourceType | '') {
  if (!sourceType) return { level: 0, label: 'Source non renseignée' };
  return SOURCE_AUTHORITY[sourceType];
}

function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function reviewDetailedFitment(record: DetailedPartFitmentRecord, now = new Date()): FitmentReviewIssue[] {
  const issues: FitmentReviewIssue[] = [];
  const add = (code: string, severity: FitmentReviewSeverity, message: string) => issues.push({ code, severity, message });

  if (!record.modelCode.trim()) add('model-code-missing', 'blocking', 'Le code modèle complet manque : le nom commercial seul ne suffit pas.');
  if (!record.evidence) add('evidence-missing', 'blocking', 'Le constat issu de la source doit être sélectionné.');
  if (!record.oemPartNumber.trim() && !record.replacementPartNumber.trim()) add('part-reference-missing', 'blocking', 'Aucune référence OEM ou de remplacement n’est renseignée.');
  if (!record.sourceType || !record.sourceTitle.trim() || !record.sourceUrl.trim()) add('source-incomplete', 'blocking', 'La nature, le titre et le lien de la source doivent être renseignés.');
  else if (!isSecureSourceUrl(record.sourceUrl)) add('source-url-invalid', 'blocking', 'Le lien source doit être une URL HTTPS valide, sans identifiant intégré.');
  if (!isRealIsoDate(record.checkedOn)) add('checked-date-invalid', 'blocking', 'La date de consultation doit être une vraie date au format AAAA-MM-JJ.');
  else {
    const checkedAt = new Date(`${record.checkedOn}T00:00:00.000Z`).getTime();
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    if (checkedAt > today) add('checked-date-future', 'blocking', 'La date de consultation est dans le futur.');
    else if (today - checkedAt > 365 * 24 * 60 * 60 * 1000) add('source-stale', 'warning', 'Preuve consultée il y a plus de 12 mois : revérifier la disponibilité et la révision.');
  }

  const detailFields: Array<[keyof DetailedPartFitmentRecord, string]> = [
    ['region', 'Région / marché'], ['hardwareRevision', 'Révision matérielle'],
    ['connector', 'Connecteur / brochage'], ['dimensions', 'Dimensions / contraintes'], ['supersedes', 'Historique de remplacement OEM'],
  ];
  for (const [field, label] of detailFields) {
    if (!String(record[field] ?? '').trim()) add(`detail-${field}-missing`, 'warning', `${label} non documenté.`);
  }
  for (const check of FITMENT_CHECKS) {
    if (!record.checks[check.id]) add(`check-${check.id}-pending`, 'warning', `Recoupement à effectuer : ${check.label.toLocaleLowerCase('fr')}.`);
  }

  const authority = getFitmentSourceAuthority(record.sourceType);
  if (authority.level <= 1 && record.evidence === 'exact-model-listed') add('low-authority-source', 'warning', 'Une fiche fournisseur seule ne remplace pas une preuve constructeur ou une base autorisée.');
  if (record.evidence === 'supplier-confirmed') add('supplier-confirmation-only', 'warning', 'Conserver la confirmation écrite et obtenir un recoupement constructeur avant montage.');
  if (record.oemPartNumber.trim() && record.replacementPartNumber.trim() && arePartReferencesIdentical(record.oemPartNumber, record.replacementPartNumber)) {
    add('same-oem-replacement-reference', 'info', 'Les deux références sont identiques après normalisation ; vérifier qu’il ne s’agit pas d’une simple recopie.');
  }
  if (record.evidence === 'mismatch') add('source-mismatch', 'blocking', 'La source indique une incompatibilité : ne pas commander ni monter.');
  if (record.evidence === 'not-listed') add('source-not-listed', 'blocking', 'Le modèle est absent de la source consultée : aucune compatibilité ne peut être déduite.');
  if (record.evidence === 'name-only') add('name-only-evidence', 'blocking', 'Une correspondance de nom commercial ne prouve pas la compatibilité.');
  return issues;
}

export function assessDetailedFitment(record: DetailedPartFitmentRecord): FitmentStatus {
  if (record.evidence === 'mismatch') return 'incompatible';
  if (record.evidence === 'not-listed') return 'not-listed';
  if (record.evidence === 'name-only') return 'name-only-unverified';

  const required = [record.category, record.brand, record.model, record.modelCode, record.partType,
    record.oemPartNumber || record.replacementPartNumber, record.sourceType, record.sourceTitle,
    record.sourceUrl, record.checkedOn, record.evidence];
  if (!required.every(value => value.trim()) || !isSecureSourceUrl(record.sourceUrl)) return 'incomplete';
  if (record.evidence === 'supplier-confirmed') return 'supplier-confirmed-needs-oem-crosscheck';

  const allChecks = FITMENT_CHECKS.every(check => record.checks[check.id]);
  const allCrosscheckDetailsRecorded = [record.region, record.hardwareRevision, record.connector, record.dimensions, record.supersedes].every(value => value.trim());
  // A replacement/SKU alone is not an OEM proof, even when the source is a manufacturer catalog.
  if (record.sourceType === 'manufacturer-catalog' && record.oemPartNumber.trim() && allChecks && allCrosscheckDetailsRecorded) return 'official-model-listed-needs-final-validation';
  return 'catalog-listed-needs-technical-validation';
}

export function createFitmentExport(record: DetailedPartFitmentRecord) {
  return {
    schema: 'repairnow.part-fitment.v2',
    exportedAt: new Date().toISOString(),
    status: assessDetailedFitment(record),
    sourceAuthority: getFitmentSourceAuthority(record.sourceType),
    review: reviewDetailedFitment(record),
    referenceComparison: record.oemPartNumber && record.replacementPartNumber
      ? { oem: record.oemPartNumber, replacement: record.replacementPartNumber, identicalTextNormalized: arePartReferencesIdentical(record.oemPartNumber, record.replacementPartNumber) }
      : null,
    record,
    disclaimer: 'Export local de preuves déclaratives. Ce fichier ne constitue pas une certification de compatibilité. Vérifier la source constructeur et le montage selon les procédures applicables.',
  };
}


export type PartSourceCoverageKind =
  | 'manufacturer-part-number-listed'
  | 'manufacturer-part-families-listed'
  | 'manufacturer-repair-catalogue-listed'
  | 'manufacturer-model-range-covered'
  | 'authorized-distributor-part-listed'
  | 'independent-declared-fit-not-verified';

export interface PartSourceCoverageRecord {
  id: string;
  brand: string;
  model: string;
  modelCode: string;
  partFamilies: string[];
  partNumber?: string;
  partDescription?: string;
  coverage: PartSourceCoverageKind;
  sourceTitle: string;
  sourceUrl: string;
  checkedOn: string;
  note: string;
}

export type PartCoverageFreshness = 'current' | 'stale' | 'future' | 'unknown';

export interface PartSourceCoverageSearchResult {
  record: PartSourceCoverageRecord;
  freshness: PartCoverageFreshness;
  match: 'exact-reference' | 'exact-model-code' | 'exact-model' | 'text';
}

function normalizeCoverageSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').replace(/[^a-z0-9]+/g, ' ').trim();
}

function coverageFreshness(checkedOn: string, now: Date): PartCoverageFreshness {
  if (!isRealIsoDate(checkedOn)) return 'unknown';
  const checkedAt = Date.parse(`${checkedOn}T00:00:00.000Z`);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (checkedAt > today) return 'future';
  return today - checkedAt > 365 * 24 * 60 * 60 * 1000 ? 'stale' : 'current';
}

/** Search the locally documented coverage records without inferring cross-model fitment. */
export function searchPartSourceCoverage(
  query: string,
  records: readonly PartSourceCoverageRecord[] = VERIFIED_PART_SOURCE_COVERAGE,
  now = new Date(),
): PartSourceCoverageSearchResult[] {
  const normalized = normalizeCoverageSearch(query);
  const terms = normalized.split(' ').filter(Boolean);
  if (!terms.length) return records.map(record => ({ record, freshness: coverageFreshness(record.checkedOn, now), match: 'text' }));

  const results: PartSourceCoverageSearchResult[] = [];
  for (const record of records) {
    const model = normalizeCoverageSearch(record.model);
    const modelCode = normalizeCoverageSearch(record.modelCode);
    const partNumbers = normalizeCoverageSearch(record.partNumber ?? '');
    const haystack = normalizeCoverageSearch([
      record.brand, record.model, record.modelCode, ...(record.partFamilies ?? []),
      record.partNumber ?? '', record.partDescription ?? '', record.sourceTitle, record.note,
    ].join(' '));
    if (!terms.every(term => haystack.includes(term))) continue;
    const match: PartSourceCoverageSearchResult['match'] = partNumbers === normalized ? 'exact-reference'
      : modelCode === normalized ? 'exact-model-code'
      : model === normalized ? 'exact-model' : 'text';
    results.push({ record, freshness: coverageFreshness(record.checkedOn, now), match });
  }
  const priority = { 'exact-reference': 0, 'exact-model-code': 1, 'exact-model': 2, text: 3 } as const;
  return results.sort((a, b) => priority[a.match] - priority[b.match] || a.record.brand.localeCompare(b.record.brand, 'fr') || a.record.model.localeCompare(b.record.model, 'fr'));
}

/**
 * Première vague de correspondances et de périmètres explicitement visibles dans des sources publiques.
 * Les références ne sont renseignées que lorsque la source affiche réellement le numéro.
 * Une famille/modèle listé ne vaut pas confirmation de toutes les variantes régionales ou révisions.
 */
export const VERIFIED_PART_SOURCE_COVERAGE: PartSourceCoverageRecord[] = [
  {
    id: 'lenovo-81mc-lcd-cover', brand: 'Lenovo', model: 'Famille machine 81MC', modelCode: '81MC',
    partFamilies: ['Capot écran B avec antenne'], partNumber: '5CB0T70888',
    partDescription: 'COVER LCD-Cover B 81MC W/Antenna', coverage: 'manufacturer-part-number-listed',
    sourceTitle: 'Lenovo Parts Lookup — pièce affichée dans le catalogue',
    sourceUrl: 'https://support.lenovo.com/us/en/parts-lookup', checkedOn: '2026-12-03',
    note: 'La fiche Lenovo affiche cette référence avec la désignation 81MC. La liste complète des variantes compatibles doit être résolue dans Parts Lookup avec le type machine et les identifiants exacts ; ne pas extrapoler à d’autres séries.',
  },
  {
    id: 'dell-latitude-5440-official-parts-route', brand: 'Dell', model: 'Latitude 5440', modelCode: 'Latitude 14 5440 ; Service Tag ou référence de pièce à relever pour la configuration exacte',
    partFamilies: ['Batteries et adaptateurs', 'Wi-Fi et réseau', 'Claviers', 'Écrans LCD', 'Cartes mères', 'Cartes d’extension', 'Boîtiers et panneaux'],
    coverage: 'manufacturer-model-range-covered', sourceTitle: 'Dell France — support Latitude 5440 et sélecteur officiel de pièces',
    sourceUrl: 'https://www.dell.com/fr-fr/shop/dell-parts/partsforyourdell', checkedOn: '2026-12-03',
    note: 'Dell référence le Latitude 5440 dans son support et permet de rechercher les pièces par modèle, Service Tag ou numéro de pièce. Les familles affichées sont des catégories du sélecteur Dell, pas une nomenclature propre à chaque configuration Latitude 5440. Résoudre chaque pièce avec le Service Tag ou la référence exacte ; disponibilité régionale variable. Aucun numéro OEM n’est déduit ici.',
  },
  ...(['Galaxy S20', 'Galaxy S21', 'Galaxy S22'] as const).map((model, index) => ({
    id: `samsung-${['s20','s21','s22'][index]}-repair-parts`, brand: 'Samsung', model, modelCode: 'À relever sur la référence produit complète',
    partFamilies: ['Kit Octa (ensemble écran et batterie)', 'Carte SUB PBA / port de chargement', 'Coque arrière'],
    coverage: 'manufacturer-part-families-listed' as const,
    sourceTitle: 'Samsung France — Autoréparation, pièces annoncées pour Galaxy S20/S21/S22',
    sourceUrl: 'https://www.samsung.com/fr/support/self-repair/', checkedOn: '2026-12-03',
    note: 'Samsung cite ces familles de pièces pour certaines réparations de ces générations. La référence OEM exacte, la sous-variante, la région et la disponibilité doivent être vérifiées dans le catalogue de pièces lié.',
  })),
  {
    id: 'fairphone-5-parts', brand: 'Fairphone', model: 'Fairphone 5', modelCode: 'Fairphone 5',
    partFamilies: ['Batterie', 'Écran', 'Port USB-C', 'Coque arrière', 'Caméra arrière', 'Caméra selfie'],
    coverage: 'manufacturer-part-families-listed', sourceTitle: 'Fairphone — Spare Parts / Fairphone 5',
    sourceUrl: 'https://www.fairphone.com/spare-parts', checkedOn: '2026-12-03',
    note: 'La page officielle énumère explicitement ces familles de pièces. Elle ne publie pas dans le contenu consulté les numéros OEM individuels ; ouvrir la fiche de la pièce et vérifier la variante avant commande.',
  },
  ...(['Fairphone 4', 'Fairphone (Gen. 6)', 'Fairphone (Gen. 6+)'] as const).map((model, index) => ({
    id: `fairphone-${['4','gen6','gen6plus'][index]}-catalogue`, brand: 'Fairphone', model, modelCode: 'Sélectionner le modèle exact dans le catalogue officiel',
    partFamilies: [], coverage: 'manufacturer-repair-catalogue-listed' as const,
    sourceTitle: 'Fairphone — sélection de pièces par appareil', sourceUrl: 'https://www.fairphone.com/spare-parts', checkedOn: '2026-12-03',
    note: 'Le catalogue officiel propose une entrée dédiée à cet appareil. Les pièces et leurs références doivent être relevées sur la page du modèle ; aucune compatibilité croisée n’est présumée.',
  })),
  {
    id: 'google-pixel-2-plus-range', brand: 'Google', model: 'Téléphones Pixel 2 et générations ultérieures',
    modelCode: 'Gamme ; modèle et code région à préciser', partFamilies: ['Batteries', 'Autres pièces détachées d’origine via iFixit France'],
    coverage: 'manufacturer-model-range-covered', sourceTitle: 'Google — Réparer soi-même son appareil Pixel',
    sourceUrl: 'https://support.google.com/pixelphone/answer/14257407?hl=fr', checkedOn: '2026-12-03',
    note: 'Google indique la disponibilité de pièces d’origine via iFixit et confirme la prise en charge en France. Le catalogue iFixit doit être consulté pour chaque modèle et chaque référence ; aucune référence OEM n’est copiée ici.',
  },
  ...(['Pixel Tablet', 'Pixel Watch 4', 'Pixel Buds'] as const).map((model, index) => ({
    id: `google-${['pixel-tablet','pixel-watch-4','pixel-buds'][index]}-parts`, brand: 'Google', model,
    modelCode: 'Référence exacte à relever sur le produit', partFamilies: ['Pièces détachées d’origine via iFixit ; détail par modèle dans le catalogue'],
    coverage: 'manufacturer-model-range-covered' as const, sourceTitle: 'Google — Réparer soi-même son appareil Pixel',
    sourceUrl: 'https://support.google.com/pixelphone/answer/14257407?hl=fr', checkedOn: '2026-12-03',
    note: 'Appareil cité dans le périmètre du programme Google. La source ne donne pas une nomenclature universelle ; rechercher le modèle exact dans le catalogue de pièces.',
  })),
  {
    id: 'xiaomi-15-authorized-catalogue-parts', brand: 'Xiaomi', model: 'Xiaomi 15',
    modelCode: 'Code produit / région à relever sur l’étiquette ou le logiciel ; non publié sur la page de pièces consultée',
    partFamilies: ['Coque arrière', 'Batterie', 'Module écran AMOLED', 'Tiroir SIM', 'Carte fille / sub-board', 'Haut-parleur supérieur', 'Caméra téléobjectif 50 Mpx', 'Caméra grand-angle 50 Mpx', 'Caméra ultra grand-angle arrière 50 Mpx', 'Adhésif de batterie', 'Caméra avant 32 Mpx', 'Vis M1.4 × 3.0 × 0.3'],
    coverage: 'authorized-distributor-part-listed', sourceTitle: 'Spare-Parts MI — catalogue pièces Xiaomi 15 (distributeur autorisé)',
    sourceUrl: 'https://spare-parts.mi.com/fr/collections/xiaomi-15', checkedOn: '2026-12-03',
    note: 'Les désignations de pièces sont visibles sur la collection du Xiaomi 15 opérée par E-Life GmbH, distributeur autorisé Xiaomi. Aucun numéro OEM n’est affiché dans la liste consultée. Contrôler variante régionale, coloris, révision et SKU sur chaque fiche avant commande.',
  },
  {
    id: 'redmi-a5-authorized-catalogue-parts', brand: 'Xiaomi / Redmi', model: 'Redmi A5',
    modelCode: 'Code produit / région à relever ; non publié dans la liste consultée',
    partFamilies: ['Coque arrière', 'Batterie', 'Module empreinte digitale', 'Tiroir SIM', 'Module écran LCD', 'Ensemble haut-parleur', 'Moteur de vibration', 'Carte fille / sub-board', 'Adhésif écran', 'Adhésif batterie', 'Chargeur MDY-18-EG 15 W EU', 'Nappe touches latérales'],
    coverage: 'authorized-distributor-part-listed', sourceTitle: 'Spare-Parts MI — catalogue pièces Redmi A5 (distributeur autorisé)',
    sourceUrl: 'https://spare-parts.mi.com/fr/collections/redmi-a5', checkedOn: '2026-12-03',
    note: 'Les familles de pièces et la désignation du chargeur sont visibles dans la collection Redmi A5. La référence de l’appareil et les variantes de pièces ne sont pas suffisamment détaillées pour affirmer une compatibilité inter-région.',
  },
  {
    id: 'poco-c85-authorized-parts', brand: 'Xiaomi / POCO', model: 'POCO C85',
    modelCode: 'Code modèle exact à relever ; non affiché sur les fiches pièces ouvertes',
    partFamilies: ['Ensemble coque batterie / Battery Cover Assy', 'Module lecteur d’empreinte digitale', 'Châssis central / Middle Frame Assy', 'Tiroir SIM', 'Ensemble touche volume'],
    coverage: 'authorized-distributor-part-listed', sourceTitle: 'Spare-Parts MI — fiches de pièces POCO C85 (distributeur autorisé)',
    sourceUrl: 'https://spare-parts.mi.com/fr/products/poco-c85-fingerprint-module', checkedOn: '2026-12-03',
    note: 'Les fiches ouvertes affichent explicitement POCO C85 et les désignations des composants. Les références OEM et le code matériel exact ne sont pas visibles dans le contenu consulté ; ne pas assimiler les noms de pièces à des numéros OEM.',
  },
  {
    id: 'poco-f7-authorized-battery', brand: 'Xiaomi / POCO', model: 'POCO F7',
    modelCode: 'Code modèle exact / région à relever ; non publié sur la fiche ouverte',
    partFamilies: ['Batterie', 'Coque arrière / Battery Cover Assy'],
    coverage: 'authorized-distributor-part-listed', sourceTitle: 'Spare-Parts MI — pièces POCO F7 (distributeur autorisé)',
    sourceUrl: 'https://spare-parts.mi.com/fr/products/poco-f7-battery', checkedOn: '2026-12-03',
    note: 'La fiche affiche explicitement une batterie POCO F7 et la collection liste également la coque arrière. La référence OEM, la capacité, le code batterie et les variantes régionales doivent être relevés sur les détails complets avant toute commande.',
  },
  {
    id: 'dyson-dc35-community-parts', brand: 'Dyson', model: 'DC35', modelCode: 'DC35',
    partFamilies: ['Suceur plat / Crevice Tool', 'Clip de déverrouillage du collecteur cyclone / Cyclone Canister Release Clip'],
    coverage: 'independent-declared-fit-not-verified', sourceTitle: 'Common Parts — Dyson DC35 (compatibilités déclarées, non confirmées par rapport d’impression)',
    sourceUrl: 'https://access.commonparts.org/en/product/dc35', checkedOn: '2026-12-03',
    note: 'Le registre indique explicitement « Declared » : ajustement revendiqué par la source ou un curateur, sans confirmation par rapport d’impression. Le suceur est listé pour DC34/DC35 et d’autres modèles ; le clip est listé pour DC30/DC31 et d’autres modèles. Ne pas traiter ces éléments comme des pièces OEM ni comme une compatibilité certifiée.',
  },
  {
    id: 'miele-triflex-hx1-community-parts', brand: 'Miele', model: 'Triflex HX1', modelCode: 'Triflex HX1',
    partFamilies: ['Support moteur de brosse / Brush Motor Mount', 'Engrenage d’entraînement de brosse / Brush Drive Gear'],
    coverage: 'independent-declared-fit-not-verified', sourceTitle: 'Common Parts — Miele Triflex HX1 (compatibilités déclarées, non confirmées par rapport d’impression)',
    sourceUrl: 'https://access.commonparts.org/en/product/triflex-hx1', checkedOn: '2026-12-03',
    note: 'Les deux pièces sont déclarées compatibles avec Triflex HX1 par la source/curateur, mais ne sont pas confirmées par rapport d’impression. Sources Thingiverse sous licences distinctes ; ce ne sont pas des références OEM Miele.',
  },
  {
    id: 'samsung-multi-device-official-parts-list', brand: 'Samsung', model: 'Catalogue multi-appareils — modèles pris en charge selon région',
    modelCode: 'Référence produit complète obligatoire pour confirmer chaque pièce',
    partFamilies: [
      'Téléviseurs / moniteurs : carte principale, dalle, alimentation externe, télécommande, module Wi-Fi/Bluetooth, cache arrière, récepteur infrarouge, haut-parleurs, connecteurs',
      'Lave-vaisselle : joints, bras gicleurs, filtres, paniers, charnières, pompe de vidange, pompe de cyclage, électrovanne, chauffage, capteurs, carte de puissance',
      'Lave-linge / lavante-séchante : moteur, courroie, pompe, amortisseurs, ressorts, tambour, roulements, manchette, verrou, chauffage, tuyaux, carte électronique, capteurs',
      'Réfrigérateurs : thermostats, capteurs de température, cartes électroniques, éclairage, loquets, charnières, bacs et étagères',
      'Smartphones / tablettes : batterie, écran, coque arrière, caméras, connecteurs audio et charge, boutons, microphones, haut-parleurs, charnières et mécanismes pliants',
      'Galaxy Book : SSD/HDD, écran, batterie, chargeur, ventilateur, clavier, carte mère, pavé tactile, lecteur d’empreinte',
      'Aspirateurs : batterie, moteur d’aspiration, rouleau-brosse, chargeur, tube, flexible, filtres, carte de commande, afficheur, poignée, roues',
    ],
    coverage: 'manufacturer-repair-catalogue-listed',
    sourceTitle: 'Samsung France — liste officielle des pièces détachées par famille d’appareils',
    sourceUrl: 'https://www.samsung.com/fr/support/spare-parts-list/', checkedOn: '2026-12-03',
    note: 'La page officielle publie les familles de pièces et distingue les pièces accessibles aux professionnels et aux particuliers. Elle ne fournit pas une nomenclature universelle par modèle : la référence produit complète, le pays et le manuel propre au modèle restent indispensables. Aucune référence OEM ni interchangeabilité n’est déduite de cette liste.',
  },
  {
    id: 'bosch-home-appliances-official-parts-families', brand: 'Bosch', model: 'Catalogue électroménager multi-modèles',
    modelCode: 'E-Nr complet requis (inclure le suffixe après la barre oblique)',
    partFamilies: [
      'Lave-linge : manchette de hublot, tambour, pompe de vidange, résistance chauffante, amortisseurs, verrouillage, module de commande',
      'Lave-vaisselle : pompe de chauffage, pompe de vidange, bras d’aspersion, microfiltre, paniers, AquaStop, distributeur, échangeur thermique',
      'Sèche-linge : filtre à peluches, poignée, courroie, ventilateur, échangeur thermique, bac à condensation',
      'Réfrigérateur / congélateur : joints de porte, charnières, balconnets, étagères, bacs à légumes, fabrique à glaçons',
      'Four / cuisson : résistances de voûte et de sole, vitre intérieure, porte, charnières, plaque vitrocéramique, module de commande',
      'Hottes et café : filtres à graisse, lampes, ventilateurs, moulin, réservoirs et groupes de passage',
    ],
    coverage: 'manufacturer-repair-catalogue-listed',
    sourceTitle: 'Bosch France — catalogue officiel des pièces détachées et aperçu des pièces',
    sourceUrl: 'https://www.bosch-home.fr/nos-services/spare_parts_top_200', checkedOn: '2026-12-03',
    note: 'La page officielle présente des désignations de pièces sur plusieurs familles d’appareils. La recherche de compatibilité se fait séparément par E-Nr exact ; ces familles ne signifient pas que chaque pièce convient à chaque appareil Bosch. Les numéros d’article doivent être relevés dans la fiche correspondant à l’E-Nr.',
  },
  ...([
    ['Mavic', 'mavic'], ['Avata & Neo', 'avata-neo'], ['Inspire', 'inspire'], ['Osmo Action / Nano / 360', 'osmo-action'],
    ['Osmo Pocket', 'osmo-pocket'], ['Osmo Mobile', 'osmo-mobile'], ['DJI Mic', 'dji-mic'], ['Ronin', 'ronin'],
    ['DJI Power', 'dji-power'], ['RoboMaster S1', 'robomaster-s1'],
  ] as const).map(([model, slug]) => ({
    id: `dji-${slug}-official-repair-manual`, brand: 'DJI', model: `${model} — série couverte par manuel constructeur`,
    modelCode: 'Modèle exact et variante à sélectionner dans la liste de pièces du manuel',
    partFamilies: ['Liste de pièces d’origine constructeur disponible dans le manuel de réparation de la série — référence individuelle à relever'],
    coverage: 'manufacturer-repair-catalogue-listed' as const,
    sourceTitle: `DJI — manuel de réparation et liste de pièces (${model})`,
    sourceUrl: 'https://support.dji.com/help/content?customId=en-us03400008037&documentType=artical&lang=en&paperDocType=paper&re=US&spaceId=34',
    checkedOn: '2026-12-03',
    note: 'DJI indique fournir des listes de pièces d’origine et des manuels d’inspection/réparation pour cette série. Ouvrir le manuel de la variante exacte et relever le numéro de pièce et la révision ; la fiche de couverture ne constitue pas une nomenclature complète ni une compatibilité entre générations.',
  })),
];

export const PART_SOURCE_CATALOGS = [
  { id: 'apple-self-service', brand: 'Apple', scope: 'iPhone, iPad, Mac portables et fixes, écrans Apple et Beats ; le manuel propre au modèle indique les pièces et son identifiant est requis pour la commande.', url: 'https://support.apple.com/fr-fr/self-service-repair', sourceType: 'constructeur' },
  { id: 'samsung-self-repair', brand: 'Samsung', scope: 'Certains smartphones, tablettes, Galaxy Book, téléviseurs et appareils électroménagers ; couverture variable selon pays et référence produit.', url: 'https://www.samsung.com/fr/support/self-repair/', sourceType: 'constructeur' },
  { id: 'google-pixel-parts', brand: 'Google Pixel', scope: 'Pièces d’origine via iFixit ; gamme Pixel 2 et ultérieure, Pixel Tablet, Pixel Watch 4 et Pixel Buds selon pays.', url: 'https://support.google.com/pixelphone/answer/14257407?hl=fr', sourceType: 'constructeur + distributeur désigné' },
  { id: 'fairphone-parts', brand: 'Fairphone', scope: 'Catalogue officiel sélectionné par appareil : Fairphone 4/5/Gen 6 et Fairbuds.', url: 'https://www.fairphone.com/spare-parts', sourceType: 'constructeur' },
  { id: 'lenovo-parts', brand: 'Lenovo', scope: 'Recherche par numéro de série, type machine, produit ou numéro de pièce ; les références doivent être résolues dans la configuration exacte.', url: 'https://support.lenovo.com/fr/fr/parts-lookup', sourceType: 'constructeur' },
  { id: 'dell-parts', brand: 'Dell', scope: 'Recherche de pièces par Service Tag, modèle, marque ou numéro de pièce ; disponibilité régionale variable.', url: 'https://www.dell.com/support/kbdoc/en-us/000136422/where-can-i-find-parts-available-for-my-dell-computer-online', sourceType: 'constructeur' },
  { id: 'hp-parts', brand: 'HP', scope: 'Recherche par numéro de pièce, Product Number ou numéro de série ; le nom commercial seul n’est pas suffisant.', url: 'https://www.hp.com/us-en/parts-store', sourceType: 'constructeur' },
  { id: 'spareka', brand: 'Multi-marques — électroménager, jardin, outillage et multimédia', scope: 'Recherche de pièces compatibles à partir de la marque et de la référence exacte de l’appareil ; source distributeur indépendante, à recouper.', url: 'https://www.spareka.fr/pieces_detachees_accessoires', sourceType: 'distributeur indépendant' },
  { id: 'xiaomi-authorized-parts', brand: 'Xiaomi / Redmi / POCO', scope: 'Catalogue du distributeur autorisé : collections par modèle et fiches de pièces ; les pages consultées affichent des désignations, mais pas toujours les numéros OEM ou codes matériels complets.', url: 'https://spare-parts.mi.com/fr/collections/all', sourceType: 'distributeur autorisé Xiaomi (E-Life GmbH)' },
  { id: 'commonparts-open-registry', brand: 'Dyson, Miele, Kärcher, Roborock, iRobot, etc.', scope: 'Registre ouvert de pièces numériques et de produits ; certains ajustements sont déclarés par contributeurs/curateurs et ne sont pas des compatibilités constructeur certifiées.', url: 'https://access.commonparts.org/en/browse', sourceType: 'registre communautaire indépendant — CC BY-SA 4.0' },
  { id: 'partsivo-model-index', brand: 'Multi-marques — smartphones, tablettes, ordinateurs', scope: 'Index indépendant de modèles et codes appareils avec catégories de pièces ; utile pour découvrir les modèles, mais une relation de nom ne prouve pas l’interchangeabilité.', url: 'https://partsivo.com/compatibility', sourceType: 'catalogue indépendant' },
  { id: 'bosch-home-parts', brand: 'Bosch électroménager', scope: 'Catalogue officiel par catégorie et par E-Nr ; pièces listées pour lave-linge, lave-vaisselle, sèche-linge, réfrigérateurs, fours, hottes, aspirateurs et appareils de café. Le suffixe E-Nr est nécessaire pour confirmer la compatibilité.', url: 'https://www.bosch-home.fr/nos-produits/pieces-detachees', sourceType: 'constructeur' },
  { id: 'dell-latitude-parts-selector', brand: 'Dell — Latitude 5440 et autres PC Dell', scope: 'Le support confirme le modèle Latitude 5440 ; le sélecteur officiel accepte modèle, Service Tag et numéro de pièce. Résoudre la configuration exacte avant de choisir batterie, clavier, écran, carte mère ou autre composant.', url: 'https://www.dell.com/fr-fr/shop/dell-parts/partsforyourdell', sourceType: 'constructeur — identification par modèle / Service Tag / part number' },
  { id: 'samsung-official-parts-list', brand: 'Samsung — appareils mobiles, TV, informatique et électroménager', scope: 'Liste officielle de familles de pièces par produit et profils d’accès particuliers/professionnels ; les modèles et pièces disponibles varient selon le marché. Référence produit et manuel du modèle requis.', url: 'https://www.samsung.com/fr/support/spare-parts-list/', sourceType: 'constructeur' },
  { id: 'dji-official-repair-manuals', brand: 'DJI — drones, caméras, stabilisateurs, audio et énergie', scope: 'Manuels d’inspection/réparation et listes de pièces d’origine pour Mavic, Avata/Neo, Inspire, Osmo, Ronin, DJI Mic, Power et RoboMaster. Référence exacte à relever dans le manuel de chaque variante.', url: 'https://support.dji.com/help/content?customId=en-us03400008037&documentType=artical&lang=en&paperDocType=paper&re=US&spaceId=34', sourceType: 'constructeur' },
  { id: 'nintendo-fr-repair-service', brand: 'Nintendo — consoles et accessoires', scope: 'Portail SAV officiel France pour Switch, Switch 2, Switch Lite et accessoires ; Nintendo indique que ses réparations certifiées utilisent des pièces d’origine, mais ne publie pas de nomenclature OEM ouverte par modèle.', url: 'https://www.nintendo.com/fr-fr/Assistance/Reparations/Reparations-1106617.html', sourceType: 'SAV constructeur — nomenclature non publique' },
  { id: 'tecdoc-catalogue', brand: 'TecAlliance TecDoc — automobile multi-marques', scope: 'Catalogue professionnel annoncé avec plus de 1 200 marques, 260 000 types de véhicules, 12,8 millions de données articles et des liaisons véhicule/pièce ; recherche par VIN, référence pièce ou numéro OE. Accès/licence requis, données non copiées dans RepairNow.', url: 'https://www.tecalliance.net/fr/produits/cartes/tecdoc-catalogue', sourceType: 'base professionnelle sous licence' },
  { id: 'electrolux-official-parts', brand: 'Electrolux et marques associées', scope: 'Boutique officielle de pièces et accessoires ; recherche par PNC (Product Number Code) relevé sur la plaque signalétique. Vérifier la compatibilité avec le PNC exact avant achat.', url: 'https://shop.electrolux.fr/faq', sourceType: 'constructeur / boutique officielle' },
  { id: 'miele-service-parts', brand: 'Miele électroménager', scope: 'Portail constructeur d’assistance et de pièces ; relever la référence du modèle et les numéros de matériel/fabrication sur la plaque signalétique avant recherche.', url: 'https://www.miele.fr/c/plate-finder.htm', sourceType: 'constructeur' },
] as const;

export interface PartIdentifierProfile {
  id: string;
  brand: string;
  scope: string;
  primaryIdentifier: string;
  additionalIdentifiers: string[];
  sourceUrl: string;
  verificationRule: string;
  privacyRule: string;
}

/**
 * Aide d'identification avant recherche de pièce. Ces profils guident vers l'identifiant
 * attendu par le constructeur ; ils ne sont pas eux-mêmes des tables de compatibilité.
 */
export const PART_IDENTIFIER_PROFILES: PartIdentifierProfile[] = [
  { id: 'dell', brand: 'Dell', scope: 'PC portables, fixes et stations de travail', primaryIdentifier: 'Service Tag ou modèle exact', additionalIdentifiers: ['Numéro de pièce Dell', 'Configuration / région'], sourceUrl: 'https://www.dell.com/fr-fr/shop/dell-parts/partsforyourdell', verificationRule: 'Comparer la pièce au Service Tag et au numéro de pièce affiché dans le sélecteur Dell ; la disponibilité dépend du pays.', privacyRule: 'Ne pas conserver le Service Tag complet dans un export public ; le masquer après résolution.' },
  { id: 'lenovo', brand: 'Lenovo', scope: 'ThinkPad, IdeaPad, Yoga, Legion et stations de travail', primaryIdentifier: 'Type machine / MTM ou numéro de série', additionalIdentifiers: ['FRU / part number', 'Nom produit exact'], sourceUrl: 'https://support.lenovo.com/fr/fr/parts-lookup', verificationRule: 'Rechercher par machine info, numéro de pièce ou nom de pièce ; confirmer la liste pour le type machine exact.', privacyRule: 'Ne pas publier le numéro de série ; conserver le MTM et les références FRU non sensibles.' },
  { id: 'samsung', brand: 'Samsung', scope: 'Galaxy, Galaxy Book, TV et électroménager', primaryIdentifier: 'Code modèle / référence produit complète', additionalIdentifiers: ['Suffixe régional', 'Révision / date de fabrication', 'Référence de pièce Samsung'], sourceUrl: 'https://www.samsung.com/fr/support/spare-parts-list/', verificationRule: 'Distinguer familles de pièces accessibles au public et nomenclature professionnelle ; vérifier le code produit exact et le profil d’accès.', privacyRule: 'Ne jamais saisir IMEI ni numéro de série complet dans le registre partagé.' },
  { id: 'bosch', brand: 'Bosch électroménager', scope: 'Lave-linge, lave-vaisselle, froid, cuisson et café', primaryIdentifier: 'E-Nr complet avec suffixe', additionalIdentifiers: ['FD / données de fabrication si demandées', 'Numéro d’article Bosch'], sourceUrl: 'https://www.bosch-home.fr/nos-produits/pieces-detachees', verificationRule: 'Le E-Nr complet doit être saisi dans le catalogue ; ne pas extrapoler depuis une famille ou un nom commercial.', privacyRule: 'Masquer les identifiants de série si une photo de plaque est partagée.' },
  { id: 'electrolux', brand: 'Electrolux et marques associées', scope: 'Électroménager', primaryIdentifier: 'PNC / Product Number Code', additionalIdentifiers: ['Référence modèle', 'Numéro d’article'], sourceUrl: 'https://shop.electrolux.fr/faq', verificationRule: 'Relever le PNC sur la plaque et utiliser le numéro complet attendu par le catalogue.', privacyRule: 'Éviter de publier le numéro de série complet de l’appareil.' },
  { id: 'miele', brand: 'Miele', scope: 'Électroménager', primaryIdentifier: 'Référence modèle exacte', additionalIdentifiers: ['Numéro de matériel', 'Numéro de fabrication'], sourceUrl: 'https://www.miele.fr/c/plate-finder.htm', verificationRule: 'Utiliser les données de plaque pour distinguer variantes et générations avant de relever la pièce.', privacyRule: 'Ne pas diffuser le numéro de fabrication complet hors du dossier technique autorisé.' },
  { id: 'xiaomi', brand: 'Xiaomi / Redmi / POCO', scope: 'Smartphones et appareils connectés', primaryIdentifier: 'Code modèle matériel exact', additionalIdentifiers: ['Région / marché', 'Référence imprimée sur la pièce', 'Révision'], sourceUrl: 'https://spare-parts.mi.com/fr/collections/all', verificationRule: 'Ne pas se fier au seul nom commercial ; vérifier région, code matériel et SKU sur la fiche du distributeur autorisé.', privacyRule: 'Ne jamais enregistrer IMEI ou numéro de série complet.' },
  { id: 'apple', brand: 'Apple', scope: 'iPhone, iPad, Mac et autres appareils couverts', primaryIdentifier: 'Modèle exact et manuel de réparation correspondant', additionalIdentifiers: ['Numéro de pièce Apple', 'Identifiant de pièce demandé lors de la commande', 'Région'], sourceUrl: 'https://support.apple.com/fr-fr/self-service-repair', verificationRule: 'Suivre le manuel Self Service Repair du modèle exact et faire correspondre la pièce au numéro indiqué par Apple.', privacyRule: 'Ne pas enregistrer le numéro de série, l’IMEI ou l’identifiant Apple du propriétaire.' },
  { id: 'automotive', brand: 'Automobile multi-marques', scope: 'Véhicules et pièces automobiles', primaryIdentifier: 'VIN résolu dans un catalogue professionnel autorisé', additionalIdentifiers: ['Code moteur / type véhicule', 'Numéro OE', 'Référence fabricant'], sourceUrl: 'https://www.tecalliance.net/fr/produits/cartes/tecdoc-catalogue', verificationRule: 'Utiliser une licence autorisée et valider véhicule, motorisation, période de production et numéro OE.', privacyRule: 'Ne jamais enregistrer un VIN complet dans un export non sécurisé ; utiliser un identifiant masqué.' },
];

export function findPartIdentifierProfile(brand: string): PartIdentifierProfile | undefined {
  const normalized = brand.trim().toLocaleLowerCase('fr');
  return PART_IDENTIFIER_PROFILES.find(profile => profile.brand.toLocaleLowerCase('fr') === normalized || profile.id === normalized);
}

export const FITMENT_RESEARCH_SOURCES = [
  { id: 'ifixit-parts', title: 'iFixit — pièces et vérification de compatibilité', url: 'https://www.ifixit.com/Parts', scope: 'Électronique grand public et appareils documentés ; couverture variable selon le modèle.' },
  { id: 'agoraplus', title: 'Agoraplus — API produits, pièces et nomenclatures', url: 'https://support.agoraplus.com/en/support/solutions/articles/43000714911-api-process-sda-small-domestic-appliances-', scope: 'Petit électroménager : références commerciales/techniques, pièces et BOM selon fabricants et droits d’accès.' },
  { id: 'tecalliance', title: 'TecAlliance OneDB — données véhicules et pièces', url: 'https://developer.tecalliance.cn/en/introduction/index.html', scope: 'Automobile : recherche véhicule/VIN, numéros OE et pièces ; accès réservé aux clients autorisés.' },
  { id: 'commonparts', title: 'Common Parts — registre ouvert de pièces numériques', url: 'https://commonparts.org/', scope: 'Identifiants et métadonnées structurées de pièces ; couverture dépendante des contributeurs.' },
  { id: 'vspik', title: 'VSPik — exemples de correspondances OEM', url: 'https://vspik.com/en/', scope: 'Exemples multi-familles ; contrôler individuellement chaque modèle et chaque référence.' },
  { id: 'apple-self-service', title: 'Apple — Self Service Repair', url: 'https://support.apple.com/fr-fr/self-service-repair', scope: 'Manuels par modèle et pièces d’origine pour iPhone, iPad, Mac et autres familles couvertes.' },
  { id: 'samsung-self-repair', title: 'Samsung France — autoréparation et pièces', url: 'https://www.samsung.com/fr/support/self-repair/', scope: 'Manuels et pièces pour certains modèles ; disponibilité par pays et code produit.' },
  { id: 'google-pixel-parts', title: 'Google — pièces Pixel via iFixit', url: 'https://support.google.com/pixelphone/answer/14257407?hl=fr', scope: 'Périmètre officiel Pixel, Pixel Tablet, Pixel Watch et Pixel Buds ; catalogue détaillé selon modèle.' },
  { id: 'fairphone-parts', title: 'Fairphone — catalogue officiel de pièces', url: 'https://www.fairphone.com/spare-parts', scope: 'Sélection par appareil ; pièces listées notamment pour Fairphone 5.' },
  { id: 'lenovo-parts', title: 'Lenovo — Parts Lookup', url: 'https://support.lenovo.com/fr/fr/parts-lookup', scope: 'Recherche constructeur par type machine, produit, série ou numéro de pièce.' },
  { id: 'dell-parts', title: 'Dell — recherche de pièces', url: 'https://www.dell.com/support/kbdoc/en-us/000136422/where-can-i-find-parts-available-for-my-dell-computer-online', scope: 'Recherche par Service Tag, modèle, marque ou numéro de pièce.' },
  { id: 'hp-parts', title: 'HP — Parts Store', url: 'https://www.hp.com/us-en/parts-store', scope: 'Recherche par référence de pièce, Product Number ou numéro de série.' },
  { id: 'spareka', title: 'Spareka — catalogue multi-marques', url: 'https://www.spareka.fr/pieces_detachees_accessoires', scope: 'Distributeur indépendant ; recherche par marque et référence appareil.' },
  { id: 'xiaomi-authorized-parts', title: 'Spare-Parts MI — catalogue autorisé Xiaomi / Redmi / POCO', url: 'https://spare-parts.mi.com/fr/collections/all', scope: 'Collections par modèle et fiches de pièces ; relever les détails complets, le code matériel et les références OEM lorsqu’ils sont publiés.' },
  { id: 'commonparts-open-registry', title: 'Common Parts — registre ouvert de pièces', url: 'https://access.commonparts.org/en/browse', scope: 'Données communautaires sous CC BY-SA 4.0 ; les compatibilités déclarées doivent rester marquées comme non certifiées.' },
  { id: 'partsivo-model-index', title: 'Partsivo — index indépendant modèles / pièces', url: 'https://partsivo.com/compatibility', scope: 'Index multi-marques de modèles et de familles de pièces ; contrôle technique et source constructeur toujours requis.' },
  { id: 'bosch-official-parts-list', title: 'Bosch France — pièces détachées et E-Nr', url: 'https://www.bosch-home.fr/nos-produits/pieces-detachees', scope: 'Catalogue officiel et recherche par E-Nr exact ; les désignations génériques ne confirment pas une compatibilité sans la fiche appareil.' },
  { id: 'samsung-official-parts-list', title: 'Samsung France — liste des pièces détachées', url: 'https://www.samsung.com/fr/support/spare-parts-list/', scope: 'Familles de pièces par TV, lave-vaisselle, lave-linge, réfrigérateurs, mobiles, Galaxy Book et aspirateurs ; disponibilité variable par modèle et région.' },
  { id: 'dji-official-repair-manuals', title: 'DJI — manuels de réparation et listes de pièces', url: 'https://support.dji.com/help/content?customId=en-us03400008037&documentType=artical&lang=en&paperDocType=paper&re=US&spaceId=34', scope: 'Listes de pièces d’origine et manuels pour plusieurs séries ; consulter le manuel exact de la variante.' },
  { id: 'nintendo-repair-service', title: 'Nintendo France — portail de réparation officiel', url: 'https://www.nintendo.com/fr-fr/Assistance/Reparations/Reparations-1106617.html', scope: 'Portail SAV et réparations certifiées avec pièces d’origine ; pas de nomenclature OEM ouverte par modèle.' },
  { id: 'tecdoc-catalogue', title: 'TecAlliance — TecDoc Catalogue automobile', url: 'https://www.tecalliance.net/fr/produits/cartes/tecdoc-catalogue', scope: 'Base professionnelle sous licence, recherche véhicule/VIN, référence de pièce ou OE ; ne pas recopier les données sous licence sans autorisation.' },
  { id: 'electrolux-parts', title: 'Electrolux — boutique officielle pièces et accessoires', url: 'https://shop.electrolux.fr/faq', scope: 'Recherche par PNC exact (9 à 11 chiffres selon le modèle) ; la référence de la plaque signalétique est nécessaire.' },
  { id: 'miele-plate-finder', title: 'Miele — repérage de plaque signalétique', url: 'https://www.miele.fr/c/plate-finder.htm', scope: 'Identifier la référence du modèle et les numéros de matériel/fabrication avant recherche de pièces.' },
] as const;
