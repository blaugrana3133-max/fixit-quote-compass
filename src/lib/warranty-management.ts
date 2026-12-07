export const WARRANTY_STORAGE_KEY = 'repairnow-admin-warranties-v155';
export const WARRANTY_STATUSES = ['active', 'expired', 'claim_open', 'resolved', 'closed'] as const;
export const WARRANTY_CLAIM_STATUSES = ['new', 'reviewing', 'awaiting_partner', 'awaiting_customer', 'corrective_repair', 'resolved', 'rejected', 'closed'] as const;
export const WARRANTY_CLAIM_TYPES = ['same_failure', 'new_failure', 'incomplete_repair', 'other'] as const;
export type WarrantyStatus = typeof WARRANTY_STATUSES[number];
export type WarrantyClaimStatus = typeof WARRANTY_CLAIM_STATUSES[number];
export type WarrantyClaimType = typeof WARRANTY_CLAIM_TYPES[number];
export type WarrantyEvent = { id: string; at: string; kind: 'created' | 'claim' | 'status' | 'note'; text: string };
export type WarrantyClaim = { id: string; type: WarrantyClaimType; status: WarrantyClaimStatus; reportedAt: string; description: string; outcome: string; events: WarrantyEvent[] };
export type WarrantyRecord = { id: string; requestId: string; interventionId: string; partnerId: string; partnerName: string; device: string; completedAt: string; durationMonths: number; startsAt: string; endsAt: string; originalIssue: string; notes: string; claims: WarrantyClaim[]; createdAt: string; updatedAt: string };
export type WarrantyStore = { version: 1; warranties: WarrantyRecord[] };
const clean = (v: unknown, max = 3000) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const date = (v: unknown, fallback: string) => typeof v === 'string' && Number.isFinite(Date.parse(v)) ? v : fallback;
const allowed = <T extends readonly string[]>(v: unknown, values: T, fallback: T[number]): T[number] => typeof v === 'string' && (values as readonly string[]).includes(v) ? v as T[number] : fallback;
export function addCalendarMonths(iso: string, months: number): string {
  const source = new Date(iso);
  if (!Number.isFinite(source.getTime()) || !Number.isInteger(months) || months < 1 || months > 36) throw new Error('Date de fin ou durée de garantie invalide.');
  const day = source.getUTCDate();
  const target = new Date(Date.UTC(source.getUTCFullYear(), source.getUTCMonth() + months, 1, source.getUTCHours(), source.getUTCMinutes(), source.getUTCSeconds(), source.getUTCMilliseconds()));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString();
}
export function emptyWarrantyStore(): WarrantyStore { return { version: 1, warranties: [] }; }
export function parseWarrantyStore(raw: string): WarrantyStore {
  if (typeof raw !== 'string' || raw.length > 1_000_000) return emptyWarrantyStore();
  try {
    const parsed = JSON.parse(raw) as { version?: unknown; warranties?: unknown };
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.warranties)) return emptyWarrantyStore();
    const warranties = parsed.warranties.slice(0, 2000).flatMap((w: any) => {
      if (!w || typeof w !== 'object' || typeof w.id !== 'string' || typeof w.requestId !== 'string' || typeof w.interventionId !== 'string') return [];
      const createdAt = date(w.createdAt, new Date(0).toISOString());
      const claims = Array.isArray(w.claims) ? w.claims.slice(-100).flatMap((c: any) => {
        if (!c || typeof c !== 'object' || typeof c.id !== 'string') return [];
        const reportedAt = date(c.reportedAt, createdAt);
        const events = Array.isArray(c.events) ? c.events.slice(-100).flatMap((e: any) => e && typeof e.id === 'string' ? [{ id: clean(e.id, 100), at: date(e.at, reportedAt), kind: allowed(e.kind, ['created','claim','status','note'] as const, 'note'), text: clean(e.text, 1500) }] : []) : [];
        return [{ id: clean(c.id, 100), type: allowed(c.type, WARRANTY_CLAIM_TYPES, 'other'), status: allowed(c.status, WARRANTY_CLAIM_STATUSES, 'new'), reportedAt, description: clean(c.description), outcome: clean(c.outcome), events } satisfies WarrantyClaim];
      }) : [];
      const startsAt = date(w.startsAt, createdAt);
      const durationMonths = Number.isInteger(w.durationMonths) ? Math.min(36, Math.max(1, w.durationMonths)) : 3;
      let endsAt = date(w.endsAt, '');
      if (!endsAt) { try { endsAt = addCalendarMonths(startsAt, durationMonths); } catch { endsAt = startsAt; } }
      return [{ id: clean(w.id, 100), requestId: clean(w.requestId, 120), interventionId: clean(w.interventionId, 120), partnerId: clean(w.partnerId, 120), partnerName: clean(w.partnerName, 180), device: clean(w.device, 240), completedAt: date(w.completedAt, startsAt), durationMonths, startsAt, endsAt, originalIssue: clean(w.originalIssue), notes: clean(w.notes), claims, createdAt, updatedAt: date(w.updatedAt, createdAt) } satisfies WarrantyRecord];
    });
    return { version: 1, warranties };
  } catch { return emptyWarrantyStore(); }
}
export function createWarranty(input: { requestId: string; interventionId: string; partnerId: string; partnerName: string; device: string; completedAt: string; durationMonths: number; originalIssue?: string }, now = new Date().toISOString(), id = `war-${Date.parse(now)}-${Math.random().toString(36).slice(2, 8)}`): WarrantyRecord {
  if (!clean(input.requestId) || !clean(input.interventionId) || !clean(input.partnerId) || !clean(input.partnerName) || !Number.isFinite(Date.parse(input.completedAt))) throw new Error('Demande, intervention, partenaire et date de fin sont obligatoires.');
  const durationMonths = Number(input.durationMonths);
  const endsAt = addCalendarMonths(input.completedAt, durationMonths);
  const event: WarrantyEvent = { id: `${id}-created`, at: now, kind: 'created', text: `Garantie partenaire enregistrée pour ${durationMonths} mois.` };
  return { id, requestId: clean(input.requestId, 120), interventionId: clean(input.interventionId, 120), partnerId: clean(input.partnerId, 120), partnerName: clean(input.partnerName, 180), device: clean(input.device, 240), completedAt: input.completedAt, durationMonths, startsAt: input.completedAt, endsAt, originalIssue: clean(input.originalIssue), notes: '', claims: [], createdAt: now, updatedAt: now };
}
export function addWarranty(store: WarrantyStore, item: WarrantyRecord): WarrantyStore {
  if (store.warranties.some(w => w.id === item.id || w.interventionId === item.interventionId)) return store;
  return { version: 1, warranties: [item, ...store.warranties].slice(0, 2000) };
}
export function addWarrantyClaim(store: WarrantyStore, warrantyId: string, input: { type: WarrantyClaimType; description: string }, now = new Date().toISOString(), id = `claim-${Date.parse(now)}-${Math.random().toString(36).slice(2, 8)}`): WarrantyStore {
  const description = clean(input.description);
  if (!description) throw new Error('La description du problème est obligatoire.');
  let found = false;
  const warranties = store.warranties.map(w => {
    if (w.id !== warrantyId) return w;
    found = true;
    const claim: WarrantyClaim = { id, type: allowed(input.type, WARRANTY_CLAIM_TYPES, 'other'), status: 'new', reportedAt: now, description, outcome: '', events: [{ id: `${id}-created`, at: now, kind: 'created', text: 'Signalement après réparation enregistré.' }] };
    return { ...w, claims: [claim, ...w.claims].slice(0, 100), updatedAt: now };
  });
  if (!found) return store;
  return { version: 1, warranties };
}
export function updateWarrantyClaim(store: WarrantyStore, warrantyId: string, claimId: string, patch: { status?: WarrantyClaimStatus; outcome?: string }, now = new Date().toISOString()): WarrantyStore {
  return { version: 1, warranties: store.warranties.map(w => w.id !== warrantyId ? w : { ...w, updatedAt: now, claims: w.claims.map(c => {
    if (c.id !== claimId) return c;
    const status = patch.status ? allowed(patch.status, WARRANTY_CLAIM_STATUSES, c.status) : c.status;
    const outcome = patch.outcome === undefined ? c.outcome : clean(patch.outcome);
    const events = [...c.events];
    if (status !== c.status) events.push({ id: `${claimId}-${Date.parse(now)}-status`, at: now, kind: 'status', text: `Statut du signalement : ${status}` });
    if (outcome !== c.outcome) events.push({ id: `${claimId}-${Date.parse(now)}-note`, at: now, kind: 'note', text: 'Compte rendu de traitement mis à jour.' });
    return { ...c, status, outcome, events: events.slice(-100) };
  }) }) };
}
export function updateWarrantyNotes(store: WarrantyStore, warrantyId: string, notes: string, now = new Date().toISOString()): WarrantyStore {
  return { version: 1, warranties: store.warranties.map(w => w.id === warrantyId ? { ...w, notes: clean(notes), updatedAt: now } : w) };
}
export function isWarrantyInPeriod(warranty: Pick<WarrantyRecord, 'startsAt'|'endsAt'>, at = Date.now()): boolean {
  const start = Date.parse(warranty.startsAt); const end = Date.parse(warranty.endsAt);
  return Number.isFinite(start) && Number.isFinite(end) && at >= start && at <= end;
}
export function summarizeWarranties(store: WarrantyStore, now = Date.now()) {
  const active = store.warranties.filter(w => isWarrantyInPeriod(w, now));
  const claims = store.warranties.flatMap(w => w.claims);
  return { total: store.warranties.length, inPeriod: active.length, outOfPeriod: store.warranties.length - active.length, openClaims: claims.filter(c => !['resolved','rejected','closed'].includes(c.status)).length, recurrent: claims.filter(c => c.type === 'same_failure').length, resolvedClaims: claims.filter(c => c.status === 'resolved').length };
}
export function exportWarrantyStore(store: WarrantyStore) { return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), warranties: store.warranties }, null, 2); }
