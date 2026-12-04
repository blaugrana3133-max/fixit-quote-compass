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


export type ProfessionalQuoteMetric = { id: string; status: string; amount_cents: number };
export type ProfessionalPaymentMetric = { quote_id: string; status: string };
/** Business indicators computed only from records already returned for this professional. */
export function summarizeQuotePerformance(quotes: ProfessionalQuoteMetric[], payments: ProfessionalPaymentMetric[]) {
  const sent = quotes.length;
  const accepted = quotes.filter(quote => quote.status === 'accepted').length;
  const declined = quotes.filter(quote => quote.status === 'declined').length;
  const paidQuoteIds = new Set(payments.filter(payment => payment.status === 'paid').map(payment => payment.quote_id));
  const paidRevenueCents = quotes.reduce((total, quote) => total + (paidQuoteIds.has(quote.id) ? Math.max(0, quote.amount_cents) : 0), 0);
  return {
    sent,
    accepted,
    declined,
    acceptanceRate: sent ? Math.round((accepted / sent) * 100) : 0,
    paidRevenueCents,
    paidCount: paidQuoteIds.size,
    pendingCount: quotes.filter(quote => quote.status === 'sent').length,
  };
}
