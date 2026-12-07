import { z } from 'zod';
export const profileSchema = z.object({company:z.string().trim().min(2).max(120),city:z.string().trim().min(2).max(100),postal_code:z.string().regex(/^\d{5}$/),phone:z.string().trim().regex(/^[+\d\s().-]{6,20}$/),email:z.string().email().max(255),specialties:z.array(z.string().trim().min(1).max(80)).min(1).max(12),description:z.string().trim().max(1500)});
export const interventionStatuses = ['assigned','accepted','declined','in_progress','completed'] as const;
export function nextInterventionStatuses(status:string){return status==='assigned'?['accepted','declined'] as const:status==='accepted'?['in_progress'] as const:status==='in_progress'?['completed'] as const:[];}
export const quoteSchema=z.object({interventionId:z.string().uuid(),amountCents:z.number().int().min(1).max(100000000),description:z.string().trim().min(10).max(2000),validUntil:z.string().datetime()});
export function canRespondToQuote(status:string,expiry:string,now=Date.now()){return status==='sent'&&new Date(expiry).getTime()>now;}

export type ProfessionalInterventionMetric = { status: string; created_at: string };
/** Aggregate only interventions already scoped to the authenticated professional. */
export function summarizeProfessionalPerformance(rows: ProfessionalInterventionMetric[], now = Date.now()) {
  const counts = { total: rows.length, active: 0, completed: 0, declined: 0, thisMonth: 0 };
  const monthStart = new Date(now);
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  for (const row of rows) {
    if (row.status === 'assigned' || row.status === 'accepted' || row.status === 'in_progress') counts.active += 1;
    if (row.status === 'completed') counts.completed += 1;
    if (row.status === 'declined') counts.declined += 1;
    const createdAt = new Date(row.created_at).getTime();
    if (Number.isFinite(createdAt) && createdAt >= monthStart.getTime() && createdAt <= now) counts.thisMonth += 1;
  }
  return { ...counts, completionRate: counts.total ? Math.round((counts.completed / counts.total) * 100) : 0 };
}


export type ProfessionalOperationalRow = {
  status: string;
  created_at: string;
  category?: string | null;
  brand?: string | null;
  model?: string | null;
};

/** Aggregates operational patterns from records already scoped to one professional. */
export function summarizeOperationalInsights(rows: ProfessionalOperationalRow[], now = new Date()) {
  const categoryCounts = new Map<string, number>();
  const deviceCounts = new Map<string, number>();
  const monthCounts = new Map<string, number>();
  const monthCursor = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthKeys = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return { key, label: new Intl.DateTimeFormat('fr-FR', { month: 'short', year: '2-digit' }).format(date) };
  });
  let completed = 0;
  let active = 0;
  for (const row of rows) {
    if (row.status === 'completed') completed += 1;
    if (row.status === 'assigned' || row.status === 'accepted' || row.status === 'in_progress') active += 1;
    const category = row.category?.trim();
    if (category) categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    const device = [row.brand?.trim(), row.model?.trim()].filter(Boolean).join(' ').trim();
    if (device) deviceCounts.set(device, (deviceCounts.get(device) ?? 0) + 1);
    const created = new Date(row.created_at);
    if (Number.isFinite(created.getTime())) {
      const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
      if (monthCounts.has(key)) monthCounts.set(key, (monthCounts.get(key) ?? 0) + 1);
    }
  }
  const top = (counts: Map<string, number>) => [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'fr'))
    .slice(0, 5);
  return {
    total: rows.length,
    completed,
    active,
    categories: top(categoryCounts),
    categoriesCount: categoryCounts.size,
    devices: top(deviceCounts),
    monthly: monthKeys.map(month => ({ ...month, count: monthCounts.get(month.key) ?? 0 })),
  };
}

export type ProfessionalQuoteMetric = { id: string; status: string; amount_cents: number };
export type ProfessionalPaymentMetric = { quote_id: string; status: string };
/** Business indicators computed only from records already returned for this professional. */
function validAmountCents(value: number) {
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
}

/** Business indicators computed only from quote records already scoped to this professional. */
export function summarizeQuotePerformance(quotes: ProfessionalQuoteMetric[], payments: ProfessionalPaymentMetric[]) {
  const sent = quotes.length;
  const acceptedQuotes = quotes.filter(quote => quote.status === 'accepted');
  const accepted = acceptedQuotes.length;
  const declined = quotes.filter(quote => quote.status === 'declined').length;
  const scopedQuoteIds = new Set(quotes.map(quote => quote.id));
  const paidQuoteIds = new Set(payments.filter(payment => payment.status === 'paid' && scopedQuoteIds.has(payment.quote_id)).map(payment => payment.quote_id));
  const paidRevenueCents = quotes.reduce((total, quote) => total + (paidQuoteIds.has(quote.id) ? validAmountCents(quote.amount_cents) : 0), 0);
  const totalQuotedCents = quotes.reduce((total, quote) => total + validAmountCents(quote.amount_cents), 0);
  const acceptedAmountCents = acceptedQuotes.reduce((total, quote) => total + validAmountCents(quote.amount_cents), 0);
  return {
    sent,
    accepted,
    declined,
    acceptanceRate: sent ? Math.round((accepted / sent) * 100) : 0,
    paidRevenueCents,
    paidCount: paidQuoteIds.size,
    pendingCount: quotes.filter(quote => quote.status === 'sent').length,
    totalQuotedCents,
    acceptedAmountCents,
    averageQuoteCents: sent ? Math.round(totalQuotedCents / sent) : 0,
  };
}

export type ClientQuoteState = 'awaiting_response' | 'expired' | 'declined' | 'accepted_payment_due' | 'paid' | 'unknown';
export function clientQuoteState(
  quote: { status: string; valid_until: string },
  payment: { status: string } | null | undefined,
  now = Date.now(),
): ClientQuoteState {
  if (payment?.status === 'paid') return 'paid';
  if (quote.status === 'declined') return 'declined';
  if (quote.status === 'sent') {
    const expiry = new Date(quote.valid_until).getTime();
    return Number.isFinite(expiry) && expiry > now ? 'awaiting_response' : 'expired';
  }
  if (quote.status === 'accepted') return 'accepted_payment_due';
  return 'unknown';
}

export function summarizeClientQuotes(
  quotes: { id: string; status: string; valid_until: string }[],
  payments: { quote_id: string; status: string }[],
  now = Date.now(),
) {
  const paymentByQuote = new Map(payments.map(payment => [payment.quote_id, payment]));
  const counts = { total: quotes.length, awaitingResponse: 0, expired: 0, paymentDue: 0, paid: 0, declined: 0 };
  quotes.forEach((quote, index) => {
    const payment = paymentByQuote.get(quote.id);
    const state = clientQuoteState(quote, payment, now);
    if (state === 'awaiting_response') counts.awaitingResponse += 1;
    else if (state === 'expired') counts.expired += 1;
    else if (state === 'accepted_payment_due') counts.paymentDue += 1;
    else if (state === 'paid') counts.paid += 1;
    else if (state === 'declined') counts.declined += 1;
  });
  return counts;
}


export type RepairerForMatching = { id: string; company: string; city: string; postal_code: string; specialties: string[]; activeInterventions: number; totalInterventions?: number; completedInterventions?: number; declinedInterventions?: number };
export type RepairRequestForMatching = { category: string; brand: string; model: string; issue: string; city: string; postal_code: string };
export type RepairerRecommendation = { repairerId: string; company: string; city: string; score: number; level: 'strong' | 'partial' | 'weak'; reasons: string[]; activeInterventions: number; completionRate: number | null; declinedRate: number | null; historySample: number };

function matchingText(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Transparent shortlist only: it never assigns a repairer or claims geographic distance or live availability. */
export function recommendRepairers(request: RepairRequestForMatching, repairers: RepairerForMatching[], limit = 3): RepairerRecommendation[] {
  const requestTerms = [request.category, request.brand, request.issue, request.model]
    .map(matchingText).filter(Boolean);
  const requestCity = matchingText(request.city);
  const requestDepartment = request.postal_code.slice(0, 2);
  const requestPostalSector = request.postal_code.slice(0, 3);
  return repairers.filter(repairer => repairer.id && repairer.company && /^\d{5}$/.test(repairer.postal_code) && repairer.specialties?.length)
    .map(repairer => {
      const specialties = repairer.specialties.map(matchingText).filter(Boolean);
      const matched = requestTerms.filter(term => specialties.some(specialty => specialty.includes(term) || term.includes(specialty)));
      const specialtyScore = Math.min(60, matched.reduce((total, term) => total + (term === matchingText(request.model) ? 6 : 18), 0));
      const sameCity = Boolean(requestCity && matchingText(repairer.city) === requestCity);
      const sameDepartment = Boolean(requestDepartment && repairer.postal_code.slice(0, 2) === requestDepartment);
      const samePostalSector = Boolean(requestPostalSector && repairer.postal_code.slice(0, 3) === requestPostalSector);
      const locationScore = sameCity ? 25 : samePostalSector ? 20 : sameDepartment ? 12 : 0;
      const active = Math.max(0, Number.isFinite(repairer.activeInterventions) ? Math.floor(repairer.activeInterventions) : 0);
      const loadPenalty = Math.min(15, active * 3);
      const historySample = Math.max(0, Math.floor(repairer.totalInterventions ?? 0));
      const completed = Math.max(0, Math.min(historySample, Math.floor(repairer.completedInterventions ?? 0)));
      const declined = Math.max(0, Math.min(historySample, Math.floor(repairer.declinedInterventions ?? 0)));
      const completionRate = historySample >= 3 ? completed / historySample : null;
      const declinedRate = historySample >= 3 ? declined / historySample : null;
      const reliabilityAdjustment = completionRate !== null && declinedRate !== null ? Math.round((completionRate - declinedRate) * 7) : 0;
      const score = Math.max(0, Math.min(100, specialtyScore + locationScore + 15 - loadPenalty + reliabilityAdjustment));
      const reasons: string[] = [];
      if (matched.length) reasons.push(`Spécialité correspondante : ${matched.join(', ')}`);
      if (sameCity) reasons.push('Même ville que le client');
      else if (samePostalSector) reasons.push('Même secteur de code postal (3 premiers chiffres)');
      else if (sameDepartment) reasons.push('Même département (2 premiers chiffres du code postal)');
      else reasons.push('Localisation différente ou non rapprochée');
      reasons.push(`${active} intervention(s) active(s) — indicateur de charge, pas une disponibilité confirmée`);
      if (completionRate !== null && declinedRate !== null) reasons.push(`Historique : ${Math.round(completionRate * 100)} % terminées, ${Math.round(declinedRate * 100)} % refusées sur ${historySample} dossier(s)`);
      else reasons.push('Historique opérationnel insuffisant pour évaluer la fiabilité');
      const level: RepairerRecommendation['level'] = score >= 65 && matched.length > 0 ? 'strong' : score >= 35 && matched.length > 0 ? 'partial' : 'weak';
      return { repairerId: repairer.id, company: repairer.company, city: repairer.city, score, level, reasons, activeInterventions: active, completionRate, declinedRate, historySample, hasSpecialtyMatch: matched.length > 0 };
    })
    .filter(candidate => candidate.hasSpecialtyMatch)
    .map(({ hasSpecialtyMatch: _hasSpecialtyMatch, ...candidate }) => candidate)
    .sort((a, b) => b.score - a.score || a.activeInterventions - b.activeInterventions || a.company.localeCompare(b.company, 'fr'))
    .slice(0, Math.max(0, Math.min(10, Math.floor(limit))));
}
