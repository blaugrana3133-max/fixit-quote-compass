import { z } from 'zod';

export const RETENTION_DAYS = 90;
export const statuses = ['open', 'investigating', 'resolved'] as const;
export const severities = ['critical', 'high', 'medium'] as const;
export const filters = ['', 'unauthorized', 'unusual_volume', 'abnormal_resume', ...statuses, ...severities, 'view', 'export', 'download', 'delete', 'retention_delete', 'denied', 'alert_update'] as const;
export const maskedRowSchema = z.object({
  at: z.string(), event: z.string().regex(/^[a-z_]+$/), count: z.number().optional(),
  id: z.string().uuid().optional(), status: z.enum(statuses).optional(),
  severity: z.enum(severities).optional(), version: z.number().int().optional(),
  actor: z.string().regex(/^[a-f0-9]{12}$|^system$/).optional(),
});
export type MaskedRow = z.infer<typeof maskedRowSchema>;
export type BatchResult = { id: string; version: number; status: typeof statuses[number]; result: 'success' | 'conflict' | 'error' };
export function permissions(roles: string[]) {
  return { read: roles.some(r => ['admin','security_reviewer','security_operator'].includes(r)), process: roles.some(r => ['admin','security_operator'].includes(r)), remove: roles.includes('admin') };
}
export function filterAlerts(rows: MaskedRow[], severity: string, status: string, min: number) {
  return rows.filter(r => (!severity || r.severity===severity) && (!status || r.status===status) && (r.count ?? 0)>=min)
    .sort((a,b) => severities.indexOf(a.severity ?? 'medium')-severities.indexOf(b.severity ?? 'medium'));
}
export function retryFailures(results: BatchResult[]) { return results.filter(r => r.result === 'error'); }
export function maskedCsv(rows: MaskedRow[]) {
  const safe = rows.map(r => maskedRowSchema.parse(r));
  return 'date,event,count,status,severity,actor\n' + safe.map(r => [r.at,r.event,r.count ?? '',r.status ?? '',r.severity ?? '',r.actor ?? ''].map(v => `"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');
}