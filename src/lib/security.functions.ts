import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { filters, maskedRowSchema, statuses, type BatchResult } from './security-rules';

const querySchema = z.object({action:z.enum(['view','export','download','delete']),surface:z.enum(['events','audit','alerts']).default('events'),filter:z.enum(filters).default(''),before:z.string().datetime().optional(),exportId:z.string().uuid().optional()});
export const journalAction = createServerFn({method:'POST'}).inputValidator((d:unknown)=>querySchema.parse(d)).handler(async({data})=>{
  const {authorize}=await import('./security.server');
  const {db,actor,access}=await authorize(data.action==='delete'?'remove':'read');
  const {data:result,error}=await db.rpc('quote_journal',{p_action:data.action,p_actor:actor,p_surface:data.surface,p_filter:data.filter,...(data.before?{p_before:data.before}:{}),...(data.exportId?{p_export:data.exportId}:{})});
  if(error) throw new Error('Journal indisponible.');
  const parsed=z.object({limited:z.boolean().optional(),expired:z.boolean().optional(),rows:z.array(maskedRowSchema).optional(),exportId:z.string().uuid().nullable().optional(),expiresAt:z.string().nullable().optional(),count:z.number().optional()}).parse(result);
  if(parsed.limited) throw new Error('Volume inhabituel : consultation temporairement limitée.');
  if(parsed.expired) throw new Error('Export expiré ou révoqué.');
  if(data.surface==='alerts' && data.action==='view') {
    const list=await db.rpc('quote_alert_list');
    if(list.error) throw new Error('Alertes indisponibles.');
    parsed.rows=z.array(maskedRowSchema).parse(list.data);
  }
  return {...parsed,access};
});
export const alertDetail = createServerFn({method:'POST'}).inputValidator((d:unknown)=>z.object({id:z.string().uuid()}).parse(d)).handler(async({data})=>{
  const {authorize}=await import('./security.server'); const {db,actor}=await authorize();
  const log=await db.from('quote_audit').insert({action:'view',actor_hash:actor,row_count:1});
  if(log.error) throw new Error('Audit indisponible.');
  const result=await db.rpc('quote_alert_detail',{p_id:data.id});
  if(result.error) throw new Error('Détail indisponible.');
  return z.object({occurrences:z.array(z.object({id:z.string().uuid(),at:z.string()})),actions:z.array(z.object({at:z.string(),status:z.enum(statuses),actor:z.string().regex(/^[a-f0-9]{12}$/)}))}).nullable().parse(result.data);
});
export const applyAlert = createServerFn({method:'POST'}).inputValidator((d:unknown)=>z.object({id:z.string().uuid(),status:z.enum(statuses),version:z.number().int().min(0)}).parse(d)).handler(async({data}):Promise<BatchResult>=>{
  const {authorize}=await import('./security.server'); const {db,actor}=await authorize('process');
  const r=await db.rpc('quote_alert_apply',{p_id:data.id,p_status:data.status,p_actor:actor,p_version:data.version});
  return {...data,result:r.error?'error':r.data==='success'?'success':'conflict'};
});