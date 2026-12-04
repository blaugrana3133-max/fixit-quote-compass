import { describe, expect, it } from 'vitest';
import { filterAlerts, filterAudit, emptyAuditFilters, maskedCsv, maskedRowSchema, permissions, RETENTION_DAYS, retryFailures, resolutionSchema } from '@/lib/security-rules';
import { linkState, RESUME_TTL_HOURS } from '@/lib/quote-draft';
describe('security rules',()=>{
  for(const [role,expected] of [['admin',[true,true,true]],['security_operator',[true,true,false]],['security_reviewer',[true,false,false]],['none',[false,false,false]]] as const){
    for(const [action,capability,index] of [['view','read',0],['export','read',0],['download','read',0],['details','read',0],['batch','process',1],['assign','process',1],['delete','remove',2],['settings','remove',2]] as const){
      it(`${role} can only perform authorized ${action}`,()=>expect(permissions(role==='none'?[]:[role])[capability]).toBe(expected[index]));
    }
  }
  it('combines audit filters and keeps CSV limited to matching results',()=>{const rows=[{at:'2026-11-21T00:00:00Z',event:'alert_update',role:'admin' as const,result:'success' as const},{at:'2026-11-20T00:00:00Z',event:'denied',role:'security_reviewer' as const,result:'denied' as const}];const filtered=filterAudit(rows,{...emptyAuditFilters,role:'admin',action:'alert_update',result:'success',from:'2026-11-21T00:00:00Z',search:'alert'});expect(filtered).toEqual([rows[0]]);expect(maskedCsv(filtered)).not.toContain('security_reviewer');});
  it('requires a predefined non-sensitive resolution reason',()=>{expect(resolutionSchema.safeParse('').success).toBe(false);expect(resolutionSchema.safeParse('Contact jane@example.test').success).toBe(false);expect(resolutionSchema.safeParse('mitigated').success).toBe(true);});
  it('retains journal data for 90 days',()=>expect(RETENTION_DAYS).toBe(90));
  it('denies visitors and restricts processing by role',()=>{expect(permissions([]).read).toBe(false);expect(permissions(['security_reviewer'])).toEqual({read:true,process:false,remove:false});expect(permissions(['security_operator'])).toEqual({read:true,process:true,remove:false});expect(permissions(['admin']).remove).toBe(true);});
  it('filters severity, status and occurrence counts in priority order',()=>{const rows=[{at:'2026-11-20',event:'unauthorized',severity:'critical' as const,status:'open' as const,count:5},{at:'2026-11-20',event:'abnormal_resume',severity:'high' as const,status:'resolved' as const,count:2}];expect(filterAlerts(rows,'critical','open',5)).toEqual([rows[0]]);expect(filterAlerts(rows,'critical','open',6)).toEqual([]);});
  it('strips sensitive fields from details and CSV',()=>{const r={at:'2026-11-20T00:00:00Z',event:'resume_success',email:'private@example.test',token:'secret',detail:'Private name',actor_hash:'raw-user'};expect(Object.keys(maskedRowSchema.parse(r))).toEqual(['at','event']);const csv=maskedCsv([r]);expect(csv).toContain('resume_success');for(const secret of ['private@example.test','secret','Private name','raw-user'])expect(csv).not.toContain(secret);});
  it('neutralizes spreadsheet formula injection in exported cells',()=>{const csv=maskedCsv([{at:'=HYPERLINK(\"https://evil.test\")',event:'resume_success'}]);expect(csv.split('\n')[1]).toMatch(/^\"'=/);});
  it('retries only failures, never successes or changed alerts',()=>{const base={id:'a',version:1,status:'resolved' as const};expect(retryFailures([{...base,result:'success'},{...base,id:'b',result:'error'},{...base,id:'c',result:'conflict'}]).map(r=>r.id)).toEqual(['b']);});
  it('expires at exactly 72 hours and revocation overrides renewability',()=>{expect(RESUME_TTL_HOURS).toBe(72);const start=new Date('2026-11-20T00:00:00Z');const expiry=new Date(start.getTime()+72*3600000);const r={expires_at:expiry.toISOString(),used_at:null,failed_attempts:0};expect(linkState(r,new Date(expiry.getTime()-1))).toBe('usable');expect(linkState(r,expiry)).toBe('expired');expect(linkState({...r,revoked_at:start.toISOString()},start)).toBe('revoked');});
});
import { alertTimeline, canRetryDelivery } from '@/lib/security-rules';
describe('notification delivery and timeline', () => {
  it('retries only failed deliveries under 3 attempts', () => {
    expect(canRetryDelivery({ delivery: 'failed', attempts: 2 })).toBe(true);
    expect(canRetryDelivery({ delivery: 'failed', attempts: 3 })).toBe(false);
    expect(canRetryDelivery({ delivery: 'sent', attempts: 1 })).toBe(false);
  });
  it('puts resolution comments in the timeline with author, in time order', () => {
    const t = alertTimeline([{ at: '2026-01-02T00:00:00Z', status: 'resolved', actor: 'aaaaaaaaaaaa' }], [{ at: '2026-01-01T00:00:00Z', comment: 'verified', actor: 'bbbbbbbbbbbb' }]);
    expect(t.map(e => [e.kind, e.actor])).toEqual([['comment', 'bbbbbbbbbbbb'], ['status', 'aaaaaaaaaaaa']]);
  });
});
