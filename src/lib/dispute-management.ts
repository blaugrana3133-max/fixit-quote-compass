export const DISPUTE_STORAGE_KEY = 'repairnow-admin-disputes-v154';
export const DISPUTE_TYPES = ['quality', 'delay', 'damage', 'billing', 'communication', 'other'] as const;
export const DISPUTE_SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;
export const DISPUTE_STATUSES = ['open', 'investigating', 'awaiting_customer', 'awaiting_partner', 'resolved', 'closed'] as const;
export type DisputeType = typeof DISPUTE_TYPES[number];
export type DisputeSeverity = typeof DISPUTE_SEVERITIES[number];
export type DisputeStatus = typeof DISPUTE_STATUSES[number];
export type DisputeEvent = { id: string; at: string; kind: 'created' | 'status' | 'note' | 'partner_response' | 'resolution'; text: string };
export type DisputeCase = {
  id: string; requestId: string; type: DisputeType; severity: DisputeSeverity; status: DisputeStatus;
  title: string; description: string; evidence: string; partnerResponse: string; adminNotes: string;
  resolution: string; createdAt: string; updatedAt: string; events: DisputeEvent[];
};
export type DisputeStore = { version: 1; cases: DisputeCase[] };
const allowed = <T extends readonly string[]>(value: unknown, values: T, fallback: T[number]): T[number] =>
  typeof value === 'string' && (values as readonly string[]).includes(value) ? value as T[number] : fallback;
const clean = (value: unknown, max = 4000) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const validDate = (value: unknown, fallback: string) => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : fallback;
export function emptyDisputeStore(): DisputeStore { return { version: 1, cases: [] }; }
export function parseDisputeStore(raw: string): DisputeStore {
  try {
    const parsed = JSON.parse(raw) as { version?: unknown; cases?: unknown };
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.cases)) return emptyDisputeStore();
    const cases = parsed.cases.slice(0, 2000).flatMap((item: any) => {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string' || typeof item.requestId !== 'string') return [];
      const createdAt = validDate(item.createdAt, new Date(0).toISOString());
      const events = Array.isArray(item.events) ? item.events.slice(-300).flatMap((event: any) => event && typeof event === 'object' && typeof event.id === 'string' ? [{ id: clean(event.id, 80), at: validDate(event.at, createdAt), kind: allowed(event.kind, ['created','status','note','partner_response','resolution'] as const, 'note'), text: clean(event.text, 2000) }] : []) : [];
      return [{ id: clean(item.id, 80), requestId: clean(item.requestId, 120), type: allowed(item.type, DISPUTE_TYPES, 'other'), severity: allowed(item.severity, DISPUTE_SEVERITIES, 'medium'), status: allowed(item.status, DISPUTE_STATUSES, 'open'), title: clean(item.title, 180), description: clean(item.description), evidence: clean(item.evidence), partnerResponse: clean(item.partnerResponse), adminNotes: clean(item.adminNotes), resolution: clean(item.resolution), createdAt, updatedAt: validDate(item.updatedAt, createdAt), events } satisfies DisputeCase];
    });
    return { version: 1, cases };
  } catch { return emptyDisputeStore(); }
}
export function createDispute(input: Pick<DisputeCase, 'requestId'|'type'|'severity'|'title'|'description'>, now = new Date().toISOString(), id = `disp-${Date.parse(now)}-${Math.random().toString(36).slice(2, 8)}`): DisputeCase {
  const title = clean(input.title, 180);
  if (!clean(input.requestId, 120) || !title || !clean(input.description)) throw new Error('Référence, titre et description sont obligatoires.');
  const event: DisputeEvent = { id: `${id}-created`, at: now, kind: 'created', text: `Réclamation créée : ${title}` };
  return { id, requestId: clean(input.requestId, 120), type: allowed(input.type, DISPUTE_TYPES, 'other'), severity: allowed(input.severity, DISPUTE_SEVERITIES, 'medium'), status: 'open', title, description: clean(input.description), evidence: '', partnerResponse: '', adminNotes: '', resolution: '', createdAt: now, updatedAt: now, events: [event] };
}
export function updateDispute(store: DisputeStore, id: string, patch: Partial<Pick<DisputeCase, 'type'|'severity'|'status'|'title'|'description'|'evidence'|'partnerResponse'|'adminNotes'|'resolution'>>, now = new Date().toISOString()): DisputeStore {
  let found = false;
  const cases = store.cases.map(item => {
    if (item.id !== id) return item;
    found = true;
    const next = { ...item, ...patch, type: allowed(patch.type ?? item.type, DISPUTE_TYPES, 'other'), severity: allowed(patch.severity ?? item.severity, DISPUTE_SEVERITIES, 'medium'), status: allowed(patch.status ?? item.status, DISPUTE_STATUSES, 'open'), title: clean(patch.title ?? item.title, 180), description: clean(patch.description ?? item.description), evidence: clean(patch.evidence ?? item.evidence), partnerResponse: clean(patch.partnerResponse ?? item.partnerResponse), adminNotes: clean(patch.adminNotes ?? item.adminNotes), resolution: clean(patch.resolution ?? item.resolution), updatedAt: now };
    const events = [...item.events];
    if (patch.status && patch.status !== item.status) events.push({ id: `${id}-${Date.parse(now)}-status`, at: now, kind: 'status', text: `Statut modifié : ${patch.status}` });
    if (patch.partnerResponse && patch.partnerResponse !== item.partnerResponse) events.push({ id: `${id}-${Date.parse(now)}-partner`, at: now, kind: 'partner_response', text: 'Réponse du partenaire consignée par l’administrateur.' });
    if (patch.resolution && patch.resolution !== item.resolution) events.push({ id: `${id}-${Date.parse(now)}-resolution`, at: now, kind: 'resolution', text: 'Éléments de résolution mis à jour.' });
    if (patch.adminNotes && patch.adminNotes !== item.adminNotes) events.push({ id: `${id}-${Date.parse(now)}-note`, at: now, kind: 'note', text: 'Note interne mise à jour.' });
    return { ...next, events: events.slice(-300) };
  });
  if (!found) return store;
  return { version: 1, cases };
}
export function addDispute(store: DisputeStore, item: DisputeCase): DisputeStore {
  if (store.cases.some(existing => existing.id === item.id)) return store;
  return { version: 1, cases: [item, ...store.cases].slice(0, 2000) };
}
export function summarizeDisputes(store: DisputeStore) {
  return { total: store.cases.length, open: store.cases.filter(item => !['resolved','closed'].includes(item.status)).length, critical: store.cases.filter(item => item.severity === 'critical' && !['resolved','closed'].includes(item.status)).length, awaitingPartner: store.cases.filter(item => item.status === 'awaiting_partner').length, resolved: store.cases.filter(item => ['resolved','closed'].includes(item.status)).length };
}
export function exportDisputeStore(store: DisputeStore) { return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), cases: store.cases }, null, 2); }
