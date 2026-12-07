export type PartnerPerformanceInput = {
  profiles: { id: string; company: string }[];
  interventions: { id: string; repairer_id: string; status: string; created_at: string }[];
  history: { intervention_id: string; status: string; created_at: string }[];
  reviews?: { repairerId?: string; rating: number; createdAt: string; requestId: string }[];
};

const DAY = 86_400_000;

/**
 * Operational quality indicators over a rolling 90-day window.
 * Rates are descriptive, not proof of fault; a minimum sample is required
 * before issuing performance alerts.
 */
export function summarizePartnerPerformance(input: PartnerPerformanceInput, now = Date.now()) {
  const cutoff = now - 90 * DAY;
  const recent = input.interventions.filter(row => {
    const created = Date.parse(row.created_at);
    return Number.isFinite(created) && created >= cutoff && created <= now;
  });
  const profileById = new Map(input.profiles.map(profile => [profile.id, profile]));
  const historyByIntervention = new Map<string, typeof input.history>();
  for (const event of input.history) {
    const rows = historyByIntervention.get(event.intervention_id) ?? [];
    rows.push(event);
    historyByIntervention.set(event.intervention_id, rows);
  }
  const rows = input.profiles.map(profile => {
    const assigned = recent.filter(item => item.repairer_id === profile.id);
    const completed = assigned.filter(item => item.status === 'completed');
    const declined = assigned.filter(item => item.status === 'declined');
    const active = assigned.filter(item => ['accepted', 'in_progress'].includes(item.status));
    const closed = completed.length + declined.length;
    const completionRate = closed ? Math.round(completed.length / closed * 100) : null;
    const declineRate = assigned.length ? Math.round(declined.length / assigned.length * 100) : null;
    const durations: number[] = [];
    for (const intervention of completed) {
      const created = Date.parse(intervention.created_at);
      const completionEvents = (historyByIntervention.get(intervention.id) ?? [])
        .filter(event => event.status === 'completed')
        .map(event => Date.parse(event.created_at))
        .filter(at => Number.isFinite(at) && at >= created && at <= now)
        .sort((a, b) => a - b);
      if (completionEvents.length && Number.isFinite(created)) durations.push((completionEvents[0] - created) / 3_600_000);
    }
    const averageCompletionHours = durations.length ? Math.round(durations.reduce((sum, value) => sum + value, 0) / durations.length * 10) / 10 : null;
    const reviews = (input.reviews ?? []).filter(review => review.repairerId === profile.id && Date.parse(review.createdAt) >= cutoff && Date.parse(review.createdAt) <= now);
    const averageRating = reviews.length ? Math.round(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length * 10) / 10 : null;
    const negativeReviews = reviews.filter(review => review.rating <= 2).length;
    const alerts: string[] = [];
    if (assigned.length >= 3 && declineRate !== null && declineRate >= 35) alerts.push('Taux de refus élevé');
    if (closed >= 3 && completionRate !== null && completionRate < 60) alerts.push('Taux de clôture positive faible');
    if (durations.length >= 3 && averageCompletionHours !== null && averageCompletionHours > 120) alerts.push('Délais moyens de clôture élevés');
    if (reviews.length >= 3 && averageRating !== null && averageRating < 3.2) alerts.push('Satisfaction client faible');
    if (negativeReviews >= 2) alerts.push('Plusieurs avis négatifs');
    return {
      partnerId: profile.id, company: profile.company, assigned: assigned.length,
      completed: completed.length, declined: declined.length, active: active.length,
      closed, completionRate, declineRate, averageCompletionHours,
      timedCompletions: durations.length, reviews: reviews.length, averageRating,
      negativeReviews, alerts,
      level: alerts.length ? 'attention' as const : 'normal' as const,
    };
  });
  const total = rows.reduce((sum, row) => sum + row.assigned, 0);
  return {
    periodDays: 90,
    totals: {
      partners: rows.length, assigned: total,
      completed: rows.reduce((sum, row) => sum + row.completed, 0),
      declined: rows.reduce((sum, row) => sum + row.declined, 0),
      active: rows.reduce((sum, row) => sum + row.active, 0),
      alerts: rows.filter(row => row.level === 'attention').length,
    },
    partners: rows.sort((a, b) => b.alerts.length - a.alerts.length || b.assigned - a.assigned || a.company.localeCompare(b.company, 'fr')),
  };
}
