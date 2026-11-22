import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { escalationLevelsSchema, auditFilterSchema, emptyAuditFilters, filterAudit, filterAlerts, maskedRowSchema, resolutionSchema, statuses, type BatchResult, type MaskedRow } from './security-rules';
const querySchema=z.object({action:z.enum(['view','export','download','delete','batch_export']),batchId:z.string().uuid().optional(),surface:z.enum(['events','audit','alerts']).default('events'),filter:z.string().max(80).default(''),before:z.string().datetime().optional(),exportId:z.string().uuid().optional(),audit:auditFilterSchema.default(emptyAuditFilters),severity:z.string().default(''),status:z.string().default(''),minimum:z.number().min(0).default(0)});
export const journalAction=createServerFn({method:'POST'}).inputValidator((d:unknown)=>querySchema.parse(d)).handler(async({data})=>{
 const {authorize}=await import('./security.server');const {db,actor,access,role,userId}=await authorize(data.action==='delete'?'remove':'read');
 const action=data.action==='batch_export'?'export':data.action;
 const gate=await db.rpc('quote_journal',{p_action:action==='export'?'view':action,p_actor:actor,p_surface:data.surface,p_filter:'',...(data.before?{p_before:data.before}:{}),...(data.exportId?{p_export:data.exportId}:{})});
 if(gate.error)throw new Error('Journal indisponible.');
 const parsed=z.object({limited:z.boolean().optional(),expired:z.boolean().optional(),rows:z.array(maskedRowSchema).optional(),count:z.number().optional()}).parse(gate.data);
 if(parsed.limited)throw new Error('Volume inhabituel : consultation temporairement limitée.');if(parsed.expired)throw new Error('Export expiré ou révoqué.');
 let rows:MaskedRow[]=parsed.rows??[];
 if(data.action==='view'||data.action==='export'){
  if(data.surface==='audit'){
   let q=db.from('quote_audit').select('created_at,action,row_count,actor_hash,role,result').gt('created_at',new Date(Date.now()-90*86400000).toISOString()).order('created_at',{ascending:false}).limit(100);
   if(data.audit.role)q=q.eq('role',data.audit.role);if(data.audit.action)q=q.eq('action',data.audit.action);if(data.audit.result)q=q.eq('result',data.audit.result);
   if(data.audit.from)q=q.gte('created_at',new Date(data.audit.from).toISOString());if(data.audit.to)q=q.lte('created_at',new Date(data.audit.to).toISOString());
   const r=await q;if(r.error)throw new Error('Audit indisponible.');
   rows=z.array(maskedRowSchema).parse((r.data??[]).map(r=>({at:r.created_at,event:r.action,count:r.row_count,actor:r.actor_hash==='system'?'system':r.actor_hash.slice(0,12),role:r.role,result:r.result})));rows=filterAudit(rows,data.audit);
  }else if(data.surface==='alerts'){
   const r=await db.from('quote_security_alerts').select('id,created_at,kind,occurrences,status,severity,version,assignee').gt('created_at',new Date(Date.now()-90*86400000).toISOString()).order('created_at',{ascending:false}).limit(100);if(r.error)throw new Error('Alertes indisponibles.');
   const {actorHash}=await import('./security.server');const setting=await db.from('quote_security_settings').select('reminder_hours').eq('id',1).maybeSingle();
   rows=z.array(maskedRowSchema).parse(await Promise.all((r.data??[]).map(async r=>({id:r.id,at:r.created_at,event:r.kind,count:r.occurrences,status:r.status,severity:r.severity,version:r.version,assignee:r.assignee?(await actorHash('user:'+r.assignee)).slice(0,12):'unassigned',overdue:r.status!=='resolved'&&Date.now()-new Date(r.created_at).getTime()>(setting.data?.reminder_hours??24)*3600000}))));rows=filterAlerts(rows,data.severity,data.status,data.minimum);
  }
 }
 if(data.action==='batch_export'){if(!data.batchId)throw new Error('Bilan manquant.');const r=await db.from('quote_batch_results').select('created_at,alert_id,status,result').eq('actor_hash',actor).eq('batch_id',data.batchId).gt('created_at',new Date(Date.now()-90*86400000).toISOString()).limit(100);if(r.error)throw new Error('Bilan indisponible.');rows=z.array(maskedRowSchema).parse((r.data??[]).map(r=>({at:r.created_at,event:'batch_result',id:r.alert_id,status:r.status,result:r.result})));}
 let exportId:string|null=null;
 if(action==='export'){
  const ex=await db.rpc('quote_filtered_export',{p_actor:actor,p_surface:data.surface,p_rows:rows});if(ex.error)throw new Error('Export indisponible.');exportId=z.object({exportId:z.string().uuid()}).parse(ex.data).exportId;
 }
 const audit=await db.from('quote_audit').insert({action,actor_hash:actor,role,result:'success',row_count:rows.length});if(audit.error)throw new Error('Audit indisponible.');
 const notices=await db.rpc('quote_admin_notifications',{p_user:userId});const notifications=z.array(maskedRowSchema).parse(notices.data??[]);return {rows,access,exportId,count:parsed.count,notifications};
});
export const alertDetail=createServerFn({method:'POST'}).inputValidator((d:unknown)=>z.object({id:z.string().uuid()}).parse(d)).handler(async({data})=>{
 const {authorize}=await import('./security.server');const {db,actor,role}=await authorize();
 const gate=await db.rpc('quote_journal',{p_action:'view',p_actor:actor,p_surface:'alerts'});if(gate.error||z.object({limited:z.boolean().optional()}).parse(gate.data).limited)throw new Error('Consultation limitée.');
 const parent=await db.from('quote_security_alerts').select('id').eq('id',data.id).gt('created_at',new Date(Date.now()-90*86400000).toISOString()).maybeSingle();if(!parent.data)return null;
 const result=await db.rpc('quote_alert_detail',{p_id:data.id});if(result.error)throw new Error('Détail indisponible.');
 const details=z.object({occurrences:z.array(z.object({id:z.string().uuid(),at:z.string()})),actions:z.array(z.object({at:z.string(),status:z.enum(statuses),actor:z.string().regex(/^[a-f0-9]{12}$/)}))}).nullable().parse(result.data);
 const history=await db.from('quote_alert_actions').select('created_at,comment_code,assignee_hash,actor_hash').eq('alert_id',data.id).gt('created_at',new Date(Date.now()-90*86400000).toISOString());
 const links=await db.from('quote_alert_audit_links').select('audit_id').eq('alert_id',data.id).limit(100);
 let triggers:MaskedRow[]=[];if(links.data?.length){const q=await db.from('quote_audit').select('created_at,action,role,result').in('id',links.data.map(r=>r.audit_id)).gt('created_at',new Date(Date.now()-90*86400000).toISOString());triggers=z.array(maskedRowSchema).parse((q.data??[]).map(r=>({at:r.created_at,event:r.action,role:r.role,result:r.result})));}
 const log=await db.from('quote_audit').insert({action:'view',actor_hash:actor,role,result:'success',row_count:1});if(log.error)throw new Error('Audit indisponible.');
 return details?{...details,triggers,notes:(history.data??[]).map(r=>({at:r.created_at,comment:r.comment_code,assignee:r.assignee_hash?.slice(0,12),actor:r.actor_hash.slice(0,12)}))}:null;
});
export const applyAlert=createServerFn({method:'POST'}).inputValidator((d:unknown)=>z.object({id:z.string().uuid(),status:z.enum(statuses),version:z.number().int().min(0),batchId:z.string().uuid(),comment:resolutionSchema.optional()}).refine(d=>d.status!=='resolved'||!!d.comment).parse(d)).handler(async({data}):Promise<BatchResult>=>{
 const {authorize}=await import('./security.server');const {db,actor,role}=await authorize('process');
 const r=await db.rpc('quote_alert_resolve',{p_id:data.id,p_status:data.status,p_actor:actor,p_version:data.version,p_comment:data.comment??'',p_role:role});const result=r.error?'error':r.data==='success'?'success':'conflict';
 const saved=await db.from('quote_batch_results').insert({actor_hash:actor,alert_id:data.id,status:data.status,result,batch_id:data.batchId});if(saved.error)throw new Error('Bilan indisponible.');
 return {...data,result};
});
export const securitySettings=createServerFn({method:'POST'}).inputValidator((d:unknown)=>z.object({denied:z.number().int().min(1).max(100),minutes:z.number().int().min(1).max(1440),hours:z.number().int().min(1).max(720),levels:escalationLevelsSchema}).optional().parse(d)).handler(async({data})=>{
  const {authorize}=await import('./security.server');const {db,actor,access,userId}=await authorize(data?'remove':'read');
  if(data){const r=await db.rpc('quote_save_security_settings',{p_denied:data.denied,p_minutes:data.minutes,p_hours:data.hours,p_levels:data.levels,p_actor:actor});if(r.error)throw new Error('Vérifiez les délais et les destinataires autorisés.');}
  const r=await db.from('quote_security_settings').select('denied_threshold,window_minutes,reminder_hours,escalation_levels').eq('id',1).maybeSingle();if(r.error)throw new Error('Paramètres indisponibles.');
  const admins=access.remove?await db.from('user_roles').select('user_id').eq('role','admin'):{data:[]};const {actorHash}=await import('./security.server');
  return {denied_threshold:r.data?.denied_threshold??3,window_minutes:r.data?.window_minutes??15,reminder_hours:r.data?.reminder_hours??24,levels:access.remove?escalationLevelsSchema.parse(r.data?.escalation_levels??[]):[],recipients:await Promise.all((admins.data??[]).map(async a=>({id:a.user_id,label:a.user_id===userId?'self':(await actorHash('user:'+a.user_id)).slice(0,12)})))};
});
export const assignAlert=createServerFn({method:'POST'}).inputValidator((d:unknown)=>z.object({id:z.string().uuid(),version:z.number().int().min(0),self:z.boolean()}).parse(d)).handler(async({data})=>{
 const {authorize}=await import('./security.server');const {db,actor,userId,role}=await authorize('process');const r=await db.rpc('quote_alert_assign',{p_id:data.id,p_version:data.version,p_actor:actor,p_role:role,...(data.self?{p_assignee:userId}:{})});if(r.error)throw new Error('Assignation indisponible.');return r.data;
});
export const notificationDelivery=createServerFn({method:'POST'}).inputValidator((d:unknown)=>z.object({retry:z.string().uuid().optional()}).parse(d)).handler(async({data})=>{
 const {authorize}=await import('./security.server');const {db,actor,role}=await authorize(data.retry?'process':'read');
 if(data.retry){const r=await db.rpc('quote_deliver_notifications',{p_only:data.retry});if(r.error)throw new Error('Relance indisponible.');await db.from('quote_audit').insert({action:'alert_update',actor_hash:actor,role,result:r.data?'success':'conflict',row_count:Number(r.data)||0});}
 const r=await db.rpc('quote_notification_status');if(r.error)throw new Error('Notifications indisponibles.');return z.array(maskedRowSchema).parse(r.data??[]);
});
