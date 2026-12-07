export type GrowthRequest = { id: string; created_at: string; status?: string | null };
export type GrowthIntervention = { id: string; request_id: string; status: string; created_at: string };
export type GrowthQuote = { id: string; intervention_id: string; status: string; created_at: string };
export type GrowthPayment = { quote_id: string; status: string; paid_at: string | null; created_at: string };

const validTime = (value: string | null | undefined) => {
  const time = Date.parse(value ?? '');
  return Number.isFinite(time) ? time : null;
};

export function summarizeGrowth(input: {
  requests: GrowthRequest[];
  interventions: GrowthIntervention[];
  quotes: GrowthQuote[];
  payments: GrowthPayment[];
}, now = Date.now()) {
  const since = now - 30 * 864e5;
  const recentRequests = input.requests.filter(request => {
    const time = validTime(request.created_at);
    return time !== null && time >= since && time <= now;
  });
  const requestIds = new Set(recentRequests.map(request => request.id));
  const interventions = input.interventions.filter(item => requestIds.has(item.request_id));
  const interventionIds = new Set(interventions.map(item => item.id));
  const quotes = input.quotes.filter(item => interventionIds.has(item.intervention_id));
  const paidQuoteIds = new Set(input.payments.filter(payment => payment.status === 'paid' && validTime(payment.paid_at ?? payment.created_at) !== null).map(payment => payment.quote_id));
  const acceptedQuotes = quotes.filter(quote => quote.status === 'accepted');
  const paidQuotes = acceptedQuotes.filter(quote => paidQuoteIds.has(quote.id));
  const assignedRequestIds = new Set(interventions.map(item => item.request_id));
  const quotedInterventionIds = new Set(quotes.map(item => item.intervention_id));
  const assigned = recentRequests.filter(request => assignedRequestIds.has(request.id)).length;
  const quoted = recentRequests.filter(request => interventions.some(item => item.request_id === request.id && quotedInterventionIds.has(item.id))).length;
  const accepted = recentRequests.filter(request => interventions.some(item => item.request_id === request.id && acceptedQuotes.some(quote => quote.intervention_id === item.id))).length;
  const paid = recentRequests.filter(request => interventions.some(item => item.request_id === request.id && paidQuotes.some(quote => quote.intervention_id === item.id))).length;
  const unassignedOver24h = recentRequests.filter(request => {
    if (assignedRequestIds.has(request.id)) return false;
    const time = validTime(request.created_at);
    return time !== null && now - time >= 864e5;
  }).length;
  const awaitingQuoteOver72h = interventions.filter(item => ['assigned', 'accepted', 'in_progress'].includes(item.status) && !quotedInterventionIds.has(item.id) && validTime(item.created_at) !== null && now - validTime(item.created_at)! >= 72 * 36e5).length;
  const acceptedUnpaid = acceptedQuotes.filter(quote => !paidQuoteIds.has(quote.id)).length;
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return { key, label: new Intl.DateTimeFormat('fr-FR', { weekday: 'short' }).format(date), requests: 0 };
  });
  const dayMap = new Map(days.map(day => [day.key, day]));
  for (const request of recentRequests) {
    const time = validTime(request.created_at);
    if (time === null) continue;
    const date = new Date(time);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const day = dayMap.get(key);
    if (day) day.requests += 1;
  }
  const rate = (value: number) => recentRequests.length ? Math.round(value / recentRequests.length * 100) : 0;
  return {
    periodRequests: recentRequests.length,
    assigned,
    quoted,
    accepted,
    paid,
    rates: { assigned: rate(assigned), quoted: rate(quoted), accepted: rate(accepted), paid: rate(paid) },
    unassignedOver24h,
    awaitingQuoteOver72h,
    acceptedUnpaid,
    days,
    sourceAttribution: 'not-collected' as const,
  };
}
