export type MarketplaceIntervention = { id: string; request_id: string; repairer_id: string; status: string; created_at: string };
export type MarketplaceHistory = { intervention_id: string; status: string; created_at: string };
export type MarketplaceProfile = { id: string; company: string };
export type MarketplaceQuote = { id: string; intervention_id: string; amount_cents: number };
export type MarketplacePayment = { quote_id: string; amount_cents: number; status: string; paid_at: string | null; created_at: string };

const activeStatuses = new Set(['assigned', 'accepted', 'in_progress']);
const thresholds: Record<string, number> = { assigned: 24, accepted: 48, in_progress: 72 };
const validDate = (value: string) => {
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
};
const validAmount = (value: number) => Number.isSafeInteger(value) && value > 0 ? value : 0;

export function summarizeMarketplaceOperations(input: {
  interventions: MarketplaceIntervention[];
  history: MarketplaceHistory[];
  profiles: MarketplaceProfile[];
  quotes: MarketplaceQuote[];
  payments: MarketplacePayment[];
}, now = Date.now(), commissionPercent = 20) {
  if (!Number.isFinite(commissionPercent) || commissionPercent < 0 || commissionPercent > 100) throw new Error('Taux de commission invalide.');
  const profileById = new Map(input.profiles.map(profile => [profile.id, profile]));
  const interventionById = new Map(input.interventions.map(item => [item.id, item]));
  const quoteById = new Map(input.quotes.map(quote => [quote.id, quote]));
  const eventsByIntervention = new Map<string, MarketplaceHistory[]>();
  for (const event of input.history) {
    const list = eventsByIntervention.get(event.intervention_id) ?? [];
    list.push(event);
    eventsByIntervention.set(event.intervention_id, list);
  }
  const completionHoursById = new Map<string, number>();
  for (const [id, events] of eventsByIntervention) {
    const ordered = events.map(event => ({ status: event.status, time: validDate(event.created_at) })).filter((event): event is { status: string; time: number } => event.time !== null).sort((a, b) => a.time - b.time);
    const start = ordered.find(event => event.status === 'assigned');
    const finish = [...ordered].reverse().find(event => event.status === 'completed');
    const interventionCreated = validDate(input.interventions.find(item => item.id === id)?.created_at ?? '');
    const startTime = start?.time ?? interventionCreated;
    if (startTime !== null && startTime !== undefined && finish && finish.time >= startTime) completionHoursById.set(id, (finish.time - startTime) / 3_600_000);
  }

  const partners = new Map<string, { id: string; company: string; total: number; active: number; completed: number; declined: number; overdue: number; paidVolumeCents: number; paidCount: number; commissionCents: number; completionHours: number[] }>();
  for (const profile of input.profiles) partners.set(profile.id, { id: profile.id, company: profile.company, total: 0, active: 0, completed: 0, declined: 0, overdue: 0, paidVolumeCents: 0, paidCount: 0, commissionCents: 0, completionHours: [] });
  let overdueCount = 0;
  let activeCount = 0;
  for (const item of input.interventions) {
    const partner = partners.get(item.repairer_id);
    if (partner) {
      partner.total += 1;
      if (activeStatuses.has(item.status)) partner.active += 1;
      if (item.status === 'completed') partner.completed += 1;
      if (item.status === 'declined') partner.declined += 1;
      const duration = completionHoursById.get(item.id);
      if (duration !== undefined) partner.completionHours.push(duration);
    }
    if (activeStatuses.has(item.status)) {
      activeCount += 1;
      const statusEvents = (eventsByIntervention.get(item.id) ?? []).filter(event => event.status === item.status).map(event => validDate(event.created_at)).filter((time): time is number => time !== null);
      const since = statusEvents.length ? Math.max(...statusEvents) : item.status === 'assigned' ? validDate(item.created_at) : null;
      const threshold = thresholds[item.status];
      if (since !== null && since <= now && threshold && (now - since) / 3_600_000 >= threshold) {
        overdueCount += 1;
        if (partner) partner.overdue += 1;
      }
    }
  }
  const seenPaidQuotes = new Set<string>();
  for (const payment of input.payments) {
    if (payment.status !== 'paid' || seenPaidQuotes.has(payment.quote_id)) continue;
    const quote = quoteById.get(payment.quote_id);
    const intervention = quote ? interventionById.get(quote.intervention_id) : undefined;
    const partner = intervention ? partners.get(intervention.repairer_id) : undefined;
    if (!partner) continue;
    const amount = validAmount(payment.amount_cents);
    if (!amount) continue;
    seenPaidQuotes.add(payment.quote_id);
    partner.paidVolumeCents += amount;
    partner.paidCount += 1;
    partner.commissionCents += Math.round(amount * commissionPercent / 100);
  }
  const monthStart = new Date(now);
  monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const sixMonthsStart = new Date(monthStart.getFullYear(), monthStart.getMonth() - 5, 1);
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(sixMonthsStart.getFullYear(), sixMonthsStart.getMonth() + index, 1);
    return { key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`, label: new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(date), requests: 0, completed: 0 };
  });
  const monthByKey = new Map(monthly.map(item => [item.key, item]));
  for (const intervention of input.interventions) {
    const time = validDate(intervention.created_at);
    if (time === null) continue;
    const date = new Date(time);
    const item = monthByKey.get(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
    if (item) { item.requests += 1; if (intervention.status === 'completed') item.completed += 1; }
  }
  const partnerRows = [...partners.values()].map(partner => ({
    ...partner,
    completionRate: partner.total ? Math.round(partner.completed / partner.total * 100) : 0,
    averageCompletionHours: partner.completionHours.length ? Math.round(partner.completionHours.reduce((sum, value) => sum + value, 0) / partner.completionHours.length) : null,
  })).sort((a, b) => b.total - a.total || a.company.localeCompare(b.company, 'fr'));
  return {
    totalInterventions: input.interventions.length,
    activeCount,
    completedCount: input.interventions.filter(item => item.status === 'completed').length,
    declinedCount: input.interventions.filter(item => item.status === 'declined').length,
    overdueCount,
    paidVolumeCents: partnerRows.reduce((sum, item) => sum + item.paidVolumeCents, 0),
    estimatedCommissionCents: partnerRows.reduce((sum, item) => sum + item.commissionCents, 0),
    partners: partnerRows,
    monthly,
    completionHistoryCount: [...completionHoursById.keys()].length,
    commissionPercent,
  };
}
