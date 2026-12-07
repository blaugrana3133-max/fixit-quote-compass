export const PARTNER_QUALITY_STORAGE_KEY = 'repairnow:partner-quality:v1';
export const PARTNER_DOCUMENT_TYPES = ['identity', 'company_registration', 'insurance', 'qualification'] as const;
export type PartnerDocumentType = typeof PARTNER_DOCUMENT_TYPES[number];
export type PartnerDocumentStatus = 'missing' | 'received' | 'verified' | 'expired';
export type PartnerDocumentRecord = { status: PartnerDocumentStatus; expiresAt: string | null; updatedAt: string };
export type PartnerQualityRecord = { documents: Partial<Record<PartnerDocumentType, PartnerDocumentRecord>>; note: string; updatedAt: string };
export type PartnerQualityStore = Record<string, PartnerQualityRecord>;

const MAX_STORE_BYTES = 500_000;
const validStatuses = new Set<PartnerDocumentStatus>(['missing', 'received', 'verified', 'expired']);

export function parsePartnerQualityStore(raw: string): PartnerQualityStore {
  if (new TextEncoder().encode(raw).byteLength > MAX_STORE_BYTES) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: PartnerQualityStore = {};
    for (const [partnerId, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!partnerId || partnerId.length > 128 || !value || typeof value !== 'object' || Array.isArray(value)) continue;
      const row = value as Record<string, unknown>;
      const documents: PartnerQualityRecord['documents'] = {};
      if (row.documents && typeof row.documents === 'object' && !Array.isArray(row.documents)) {
        for (const type of PARTNER_DOCUMENT_TYPES) {
          const doc = (row.documents as Record<string, unknown>)[type];
          if (!doc || typeof doc !== 'object' || Array.isArray(doc)) continue;
          const entry = doc as Record<string, unknown>;
          if (!validStatuses.has(entry.status as PartnerDocumentStatus)) continue;
          const expiresAt = typeof entry.expiresAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.expiresAt) ? entry.expiresAt : null;
          documents[type] = { status: entry.status as PartnerDocumentStatus, expiresAt, updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt.slice(0, 40) : '' };
        }
      }
      result[partnerId] = { documents, note: typeof row.note === 'string' ? row.note.slice(0, 1000) : '', updatedAt: typeof row.updatedAt === 'string' ? row.updatedAt.slice(0, 40) : '' };
    }
    return result;
  } catch { return {}; }
}

export function assessPartnerQuality(profile: { company?: string | null; city?: string | null; postal_code?: string | null; phone?: string | null; email?: string | null; specialties?: string[] | null; description?: string | null; verified?: boolean }, record: PartnerQualityRecord | undefined, now = new Date()) {
  const missingProfileFields = [
    ['company', profile.company], ['city', profile.city], ['postal_code', profile.postal_code],
    ['phone', profile.phone], ['email', profile.email],
  ].filter(([, value]) => typeof value !== 'string' || !value.trim()).map(([field]) => String(field));
  if (!Array.isArray(profile.specialties) || !profile.specialties.some(value => typeof value === 'string' && value.trim())) missingProfileFields.push('specialties');
  if (typeof profile.description !== 'string' || profile.description.trim().length < 30) missingProfileFields.push('description');
  const docs = PARTNER_DOCUMENT_TYPES.map(type => ({ type, ...(record?.documents[type] ?? { status: 'missing' as const, expiresAt: null, updatedAt: '' }) }));
  const expiredDocuments = docs.filter(doc => doc.status === 'expired' || (doc.expiresAt && Number.isFinite(Date.parse(doc.expiresAt)) && Date.parse(`${doc.expiresAt}T23:59:59`) < now.getTime()));
  const pendingDocuments = docs.filter(doc => doc.status === 'missing' || doc.status === 'received');
  const verifiedDocuments = docs.filter(doc => doc.status === 'verified' && !expiredDocuments.includes(doc));
  const alerts = [
    ...(missingProfileFields.length ? [`Profil incomplet : ${missingProfileFields.length} champ(s)`] : []),
    ...(pendingDocuments.length ? [`Documents à traiter : ${pendingDocuments.length}`] : []),
    ...(expiredDocuments.length ? [`Documents expirés : ${expiredDocuments.length}`] : []),
    ...(!profile.verified ? ['Partenaire non vérifié dans RepairNow'] : []),
  ];
  const level = expiredDocuments.length || missingProfileFields.length >= 3 ? 'critical' : alerts.length ? 'attention' : 'complete';
  return { missingProfileFields, docs, expiredDocuments: expiredDocuments.length, pendingDocuments: pendingDocuments.length, verifiedDocuments: verifiedDocuments.length, alerts, level } as const;
}

export function updatePartnerDocument(store: PartnerQualityStore, partnerId: string, type: PartnerDocumentType, status: PartnerDocumentStatus, expiresAt: string | null, now = new Date()): PartnerQualityStore {
  if (!partnerId || partnerId.length > 128 || !PARTNER_DOCUMENT_TYPES.includes(type) || !validStatuses.has(status)) return store;
  const safeExpiry = expiresAt && /^\d{4}-\d{2}-\d{2}$/.test(expiresAt) ? expiresAt : null;
  const current = store[partnerId] ?? { documents: {}, note: '', updatedAt: '' };
  return { ...store, [partnerId]: { ...current, documents: { ...current.documents, [type]: { status, expiresAt: safeExpiry, updatedAt: now.toISOString() } }, updatedAt: now.toISOString() } };
}

export function updatePartnerQualityNote(store: PartnerQualityStore, partnerId: string, note: string, now = new Date()): PartnerQualityStore {
  if (!partnerId || partnerId.length > 128) return store;
  const current = store[partnerId] ?? { documents: {}, note: '', updatedAt: '' };
  return { ...store, [partnerId]: { ...current, note: note.slice(0, 1000), updatedAt: now.toISOString() } };
}
