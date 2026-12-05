export type SlaStatus = 'assigned' | 'accepted' | 'in_progress' | 'completed' | 'declined' | string;
export type SlaEvent = { status: string; created_at: string };
export type SlaIntervention = {
  id: string;
  status: SlaStatus;
  created_at: string;
  events?: SlaEvent[];
};

export const INTERVENTION_ATTENTION_HOURS = {
  assigned: 24,
  accepted: 48,
  in_progress: 72,
} as const;

function timestamp(value: string): number | null {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function currentStatusSince(item: SlaIntervention): number | null {
  const events = (item.events ?? [])
    .map(event => ({ status: event.status, at: timestamp(event.created_at) }))
    .filter((event): event is { status: string; at: number } => event.at !== null)
    .sort((a, b) => a.at - b.at);
  const latest = [...events].reverse().find(event => event.status === item.status);
  return latest?.at ?? timestamp(item.created_at);
}

export type InterventionAttentionItem = {
  id: string;
  status: 'assigned' | 'accepted' | 'in_progress';
  since: string;
  elapsedHours: number;
  attentionAfterHours: number;
  overdue: boolean;
};

export function buildInterventionSlaDashboard(items: SlaIntervention[], now = Date.now()) {
  const attention: InterventionAttentionItem[] = [];
  const completedDurations: number[] = [];
  let invalidDates = 0;

  for (const item of items) {
    if (item.status === 'completed') {
      const created = timestamp(item.created_at);
      const completedEvent = [...(item.events ?? [])]
        .filter(event => event.status === 'completed')
        .map(event => timestamp(event.created_at))
        .filter((value): value is number => value !== null)
        .sort((a, b) => a - b)
        .at(-1);
      if (created !== null && completedEvent !== undefined && completedEvent >= created && completedEvent <= now) {
        completedDurations.push(completedEvent - created);
      }
      continue;
    }

    if (item.status !== 'assigned' && item.status !== 'accepted' && item.status !== 'in_progress') continue;
    const since = currentStatusSince(item);
    if (since === null || since > now) {
      invalidDates += 1;
      continue;
    }
    const threshold = INTERVENTION_ATTENTION_HOURS[item.status];
    const elapsedHours = (now - since) / 3_600_000;
    attention.push({
      id: item.id,
      status: item.status,
      since: new Date(since).toISOString(),
      elapsedHours,
      attentionAfterHours: threshold,
      overdue: elapsedHours >= threshold,
    });
  }

  attention.sort((a, b) => Number(b.overdue) - Number(a.overdue) || b.elapsedHours - a.elapsedHours);
  const averageCompletionHours = completedDurations.length
    ? completedDurations.reduce((sum, duration) => sum + duration, 0) / completedDurations.length / 3_600_000
    : null;

  return {
    activeCount: attention.length,
    overdueCount: attention.filter(item => item.overdue).length,
    attention,
    invalidDates,
    completedSampleCount: completedDurations.length,
    averageCompletionHours,
  };
}

export function formatSlaDuration(hours: number): string {
  if (!Number.isFinite(hours) || hours < 0) return 'Durée indisponible';
  const totalMinutes = Math.floor(hours * 60);
  const days = Math.floor(totalMinutes / 1440);
  const remainingHours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days) return `${days} j ${remainingHours} h${minutes ? ` ${minutes} min` : ''}`;
  if (remainingHours) return `${remainingHours} h${minutes ? ` ${minutes} min` : ''}`;
  return `${minutes} min`;
}
