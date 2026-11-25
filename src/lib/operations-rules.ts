import { z } from 'zod';
export const notificationTypes = ['new_intervention','quote_response','intervention_reminder'] as const;
export const preferencesSchema = z.object({ new_intervention: z.boolean(), quote_response: z.boolean(), intervention_reminder: z.boolean() });
export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences: Preferences = { new_intervention: true, quote_response: true, intervention_reminder: true };
export function wantsNotification(p: Preferences | null | undefined, type: typeof notificationTypes[number]) { return (p ?? defaultPreferences)[type]; }
export const requestStatuses = ['nouvelle','assigned','accepted','declined','in_progress','completed'] as const;
export type DashboardRequest = { id: string; at: string; status: string; brand: string; model: string; category: string; city: string };
export function filterRequests(rows: DashboardRequest[], status: string, from: string, to: string) {
  const start = from ? new Date(from + 'T00:00:00').getTime() : -Infinity; const end = to ? new Date(to + 'T23:59:59.999').getTime() : Infinity;
  return rows.filter(r => (!status || r.status === status) && new Date(r.at).getTime() >= start && new Date(r.at).getTime() <= end);
}
export type EscalationEntry = { at: string; alert: string; level: number; delayHours: number; responsible: string; resolution: 'pending' | 'investigating' | 'verified' | 'false_positive' | 'mitigated' | 'resolved'; resolvedAt: string | null };
export function escalationResolution(status: string, comment: string | null | undefined): EscalationEntry['resolution'] {
  if (status !== 'resolved') return status === 'investigating' ? 'investigating' : 'pending';
  return comment === 'verified' || comment === 'false_positive' || comment === 'mitigated' ? comment : 'resolved';
}
