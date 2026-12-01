import { z } from 'zod';
export const notificationTypes = ['new_intervention','quote_response','intervention_reminder'] as const;
export const preferencesSchema = z.object({ new_intervention: z.boolean(), quote_response: z.boolean(), intervention_reminder: z.boolean() });
export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences: Preferences = { new_intervention: true, quote_response: true, intervention_reminder: true };
export function wantsNotification(p: Preferences | null | undefined, type: typeof notificationTypes[number]) { return (p ?? defaultPreferences)[type]; }
export const requestStatuses = ['nouvelle','assigned','accepted','declined','in_progress','completed'] as const;
export type DashboardRequest = { id: string; at: string; status: string; brand: string; model: string; category: string; city: string };
export const repairerNotificationSchema = z.object({ id: z.string().uuid(), intervention_id: z.string().uuid(), quote_id: z.string().uuid().nullable(), type: z.enum(['new_intervention','quote_accepted','quote_declined','intervention_reminder']), created_at: z.string(), read_at: z.string().nullable() });
export type RepairerNotification = z.infer<typeof repairerNotificationSchema>;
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
export type EscalationEntry = { at: string; alert: string; level: number; delayHours: number; responsible: string; resolution: 'pending' | 'investigating' | 'verified' | 'false_positive' | 'mitigated' | 'resolved'; resolvedAt: string | null };
export function escalationResolution(status: string, comment: string | null | undefined): EscalationEntry['resolution'] {
  if (status !== 'resolved') return status === 'investigating' ? 'investigating' : 'pending';
  return comment === 'verified' || comment === 'false_positive' || comment === 'mitigated' ? comment : 'resolved';
}
