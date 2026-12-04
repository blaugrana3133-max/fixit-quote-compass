import { z } from 'zod';

export const RETENTION_DAYS = 90;
export const escalationLevelSchema = z.object({ hours: z.number().int().min(1).max(2160), recipients: z.array(z.string().uuid()).min(1).max(20).refine(v => new Set(v).size === v.length) });
export const escalationLevelsSchema = z.array(escalationLevelSchema).max(5).refine(levels => levels.every((level, i) => i === 0 || level.hours > (levels[i - 1]?.hours ?? 0)));
export type EscalationLevel = z.infer<typeof escalationLevelSchema>;
export const statuses = ['open', 'investigating', 'resolved'] as const;
export const severities = ['critical', 'high', 'medium'] as const;
export const filters = ['', 'unauthorized', 'unusual_volume', 'abnormal_resume', ...statuses, ...severities, 'view', 'export', 'download', 'delete', 'retention_delete', 'denied', 'alert_update'] as const;
export const maskedRowSchema = z.object({
  at: z.string(), event: z.string().regex(/^[a-z_]+$/), count: z.number().optional(),
  id: z.string().uuid().optional(), status: z.enum(statuses).optional(),
  severity: z.enum(severities).optional(), version: z.number().int().optional(),
  actor: z.string().regex(/^[a-f0-9]{12}$|^system$/).optional(),
  role: z.enum(['admin','security_reviewer','security_operator','system','none']).optional(),
  result: z.enum(['success','conflict','error','denied']).optional(),
  assignee: z.string().regex(/^[a-f0-9]{12}$|^unassigned$/).optional(),
  overdue: z.boolean().optional(),
  notice: z.string().uuid().optional(), delivery: z.enum(['pending','sent','failed']).optional(), attempts: z.number().int().optional(),
});
export type MaskedRow = z.infer<typeof maskedRowSchema>;
export type BatchResult = { id: string; version: number; batchId?: string; status: typeof statuses[number]; result: 'success' | 'conflict' | 'error' };
export function permissions(roles: string[]) {
  return { read: roles.some(r => ['admin','security_reviewer','security_operator'].includes(r)), process: roles.some(r => ['admin','security_operator'].includes(r)), remove: roles.includes('admin') };
}
export function filterAlerts(rows: MaskedRow[], severity: string, status: string, min: number) {
  return rows.filter(r => (!severity || r.severity===severity) && (!status || r.status===status) && (r.count ?? 0)>=min)
    .sort((a,b) => severities.indexOf(a.severity ?? 'medium')-severities.indexOf(b.severity ?? 'medium'));
}
export function retryFailures(results: BatchResult[]) { return results.filter(r => r.result === 'error'); }
function csvCell(value: string | number) {
  const text = String(value);
  // Spreadsheet applications may execute cells beginning with formula markers.
  // Prefix an apostrophe even when whitespace/control characters precede the marker.
  const safe = /^[\s\u0000-\u001f\uFEFF]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function maskedCsv(rows: MaskedRow[]) {
  const safe = rows.map(r => maskedRowSchema.parse(r));
  return 'date,event,count,status,severity,actor,role,result,alert\n' + safe.map(r => [r.at,r.event,r.count ?? '',r.status ?? '',r.severity ?? '',r.actor ?? '',r.role ?? '',r.result ?? '',r.id ?? ''].map(csvCell).join(',')).join('\n');
}
export const auditFilterSchema=z.object({role:z.enum(['','admin','security_reviewer','security_operator','system','none']).default(''),action:z.enum(['','view','export','download','delete','retention_delete','denied','alert_update','role_grant','role_revoke']).default(''),result:z.enum(['','success','conflict','error','denied']).default(''),from:z.string().default(''),to:z.string().default(''),search:z.string().max(80).default('')});
export type AuditFilters=z.infer<typeof auditFilterSchema>;
export const emptyAuditFilters:AuditFilters={role:'',action:'',result:'',from:'',to:'',search:''};
export function filterAudit(rows:MaskedRow[],f:AuditFilters){return rows.filter(r=>(!f.role||r.role===f.role)&&(!f.action||r.event===f.action)&&(!f.result||r.result===f.result)&&(!f.from||new Date(r.at)>=new Date(f.from))&&(!f.to||new Date(r.at)<=new Date(f.to))&&(!f.search||[r.event,r.role,r.result,r.actor].some(v=>v?.includes(f.search.toLowerCase()))));}
export const resolutionSchema=z.enum(['verified','false_positive','mitigated']);
export const MAX_DELIVERY_ATTEMPTS=3;
export function canRetryDelivery(r:{delivery?:string|undefined;attempts?:number|undefined}){return r.delivery==='failed'&&(r.attempts??0)<MAX_DELIVERY_ATTEMPTS;}
export type TimelineItem={at:string;kind:'status'|'comment'|'assignment';label:string;actor:string};
export function alertTimeline(actions:{at:string;status:string;actor:string}[],notes:{at:string;comment?:string|null|undefined;assignee?:string|null|undefined;actor?:string|undefined}[]):TimelineItem[]{return [...actions.map(a=>({at:a.at,kind:'status' as const,label:a.status,actor:a.actor})),...notes.filter(n=>n.comment||n.assignee).map(n=>({at:n.at,kind:n.comment?'comment' as const:'assignment' as const,label:n.comment??n.assignee??'',actor:n.actor??'system'}))].sort((a,b)=>new Date(a.at).getTime()-new Date(b.at).getTime());}
