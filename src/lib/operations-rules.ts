import { z } from 'zod';
export const notificationTypes = ['new_intervention','quote_response','intervention_reminder'] as const;
export const preferencesSchema = z.object({ new_intervention: z.boolean(), quote_response: z.boolean(), intervention_reminder: z.boolean() });
export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences: Preferences = { new_intervention: true, quote_response: true, intervention_reminder: true };
export function wantsNotification(p: Preferences | null | undefined, type: typeof notificationTypes[number]) { return (p ?? defaultPreferences)[type]; }
export const requestStatuses = ['nouvelle','assigned','accepted','declined','in_progress','completed'] as const;
export type DashboardRequest = { id: string; at: string; status: string; brand: string; model: string; category: string; city: string; recommendations?: import('./professional-rules').RepairerRecommendation[]; intervention?: import('./follow-up-rules').FollowUpRequest['intervention'] };
export type DashboardCompletedAssignment = { request_id: string; repairer_id: string; status: 'completed' };
export type DashboardPartnerProfile = { id: string; company: string };
export const repairerNotificationSchema = z.object({ id: z.string().uuid(), intervention_id: z.string().uuid(), quote_id: z.string().uuid().nullable(), type: z.enum(['new_intervention','quote_accepted','quote_declined','intervention_reminder']), created_at: z.string(), read_at: z.string().nullable() });
export type RepairerNotification = z.infer<typeof repairerNotificationSchema>;

/**
 * Collapse only near-identical deliveries for the same event. Repeated reminders
 * or later status changes remain visible; an unread copy wins over a read copy.
 */
export function dedupeRepairerNotifications(
  notifications: RepairerNotification[],
  windowMs = 60_000,
): RepairerNotification[] {
  const ordered = [...notifications].sort((a, b) => {
    const atA = Date.parse(a.created_at);
    const atB = Date.parse(b.created_at);
    if (!Number.isFinite(atA) || !Number.isFinite(atB)) return 0;
    return atB - atA;
  });
  const kept: RepairerNotification[] = [];
  const timestamps = new Map<string, number[]>();

  for (const notification of ordered) {
    const at = Date.parse(notification.created_at);
    if (!Number.isFinite(at)) {
      kept.push(notification);
      continue;
    }
    const identity = `${notification.type}:${notification.intervention_id}:${notification.quote_id ?? 'no-quote'}`;
    const prior = timestamps.get(identity) ?? [];
    const duplicateIndex = prior.findIndex(value => Math.abs(value - at) <= windowMs);
    if (duplicateIndex === -1) {
      prior.push(at);
      timestamps.set(identity, prior);
      kept.push(notification);
      continue;
    }

    const existingIndex = kept.findIndex(item => {
      if (item.type !== notification.type || item.intervention_id !== notification.intervention_id || item.quote_id !== notification.quote_id) return false;
      const existingAt = Date.parse(item.created_at);
      return Number.isFinite(existingAt) && Math.abs(existingAt - at) <= windowMs;
    });
    if (existingIndex !== -1 && kept[existingIndex].read_at && !notification.read_at) {
      kept[existingIndex] = notification;
    }
  }
  return kept.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}
export function summarizeRequests(rows: DashboardRequest[], now = Date.now()) {
  const byStatus = Object.fromEntries(requestStatuses.map(status => [status, 0])) as Record<typeof requestStatuses[number], number>;
  const periods = { total: rows.length, day: 0, week: 0, month: 0 };
  for (const row of rows) {
    if ((requestStatuses as readonly string[]).includes(row.status)) byStatus[row.status as typeof requestStatuses[number]] += 1;
    const at = new Date(row.at).getTime();
    if (at <= now && at >= now - 86400000) periods.day += 1;
    if (at <= now && at >= now - 7 * 86400000) periods.week += 1;
    if (at <= now && at >= now - 30 * 86400000) periods.month += 1;
  }
  return { byStatus, periods };
}
export function filterRequests(rows: DashboardRequest[], status: string, from: string, to: string) {
  const start = from ? new Date(from + 'T00:00:00').getTime() : -Infinity; const end = to ? new Date(to + 'T23:59:59.999').getTime() : Infinity;
  return rows.filter(r => (!status || r.status === status) && new Date(r.at).getTime() >= start && new Date(r.at).getTime() <= end);
}

export type ClientProgressEvent = { at: string; status: string };
export function clientRequestProgress(
  request: { status: string; created_at: string },
  interventions: { id: string; status: string; created_at: string }[],
  history: { intervention_id: string; status: string; created_at: string }[],
) {
  // A request can have more than one assigned professional; display the most
  // recently created intervention and only its own recorded history.
  // A single pass avoids allocating and sorting a copy of the full list.
  const latest = interventions.reduce<(typeof interventions)[number] | undefined>((current, candidate) => {
    if (!current) return candidate;
    return new Date(candidate.created_at).getTime() > new Date(current.created_at).getTime()
      ? candidate
      : current;
  }, undefined);
  if (!latest) return { status: request.status, events: [{ at: request.created_at, status: request.status }] as ClientProgressEvent[] };
  const events: ClientProgressEvent[] = [
    { at: request.created_at, status: request.status },
    { at: latest.created_at, status: 'assigned' },
    ...history
      .filter((event) => event.intervention_id === latest.id)
      .map((event) => ({ at: event.created_at, status: event.status })),
  ];
  const unique = new Map<string, ClientProgressEvent>();
  for (const event of events) unique.set(`${event.at}:${event.status}`, event);
  return {
    status: latest.status,
    events: [...unique.values()].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()),
  };
}

export type EscalationEntry = { at: string; alert: string; level: number; delayHours: number; responsible: string; resolution: 'pending' | 'investigating' | 'verified' | 'false_positive' | 'mitigated' | 'resolved'; resolvedAt: string | null };
export function escalationResolution(status: string, comment: string | null | undefined): EscalationEntry['resolution'] {
  if (status !== 'resolved') return status === 'investigating' ? 'investigating' : 'pending';
  return comment === 'verified' || comment === 'false_positive' || comment === 'mitigated' ? comment : 'resolved';
}
// CSV cells are quoted and neutralised against spreadsheet formula injection.
export function csvCell(value: string | number) {
  const text = String(value);
  // Excel and compatible spreadsheet apps may ignore leading whitespace/control
  // characters before interpreting a formula. Neutralise the first meaningful char.
  const safe = /^[\s\u0000-\u001f\uFEFF]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}
export function requestsCsv(rows: DashboardRequest[], labels: { status: (s: string) => string; period: Record<'total'|'day'|'week'|'month', string> }, now = Date.now()) {
  const summary = summarizeRequests(rows, now);
  const lines = [['Indicateur', 'Valeur'].map(csvCell).join(',')];
  for (const key of ['total', 'day', 'week', 'month'] as const) lines.push([labels.period[key], summary.periods[key]].map(csvCell).join(','));
  for (const status of requestStatuses) lines.push([labels.status(status), summary.byStatus[status]].map(csvCell).join(','));
  lines.push('', ['Date', 'Statut', 'Catégorie', 'Marque', 'Modèle', 'Ville', 'Référence'].map(csvCell).join(','));
  for (const r of rows) lines.push([r.at, labels.status(r.status), r.category, r.brand, r.model, r.city, r.id.slice(0, 8)].map(csvCell).join(','));
  return '\ufeff' + lines.join('\r\n');
}
