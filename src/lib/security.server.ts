import { createClient } from '@supabase/supabase-js';
import { getRequestHeader, setResponseHeader } from '@tanstack/react-start/server';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { permissions } from './security-rules';

export async function actorHash(value: string) {
  const secret = process.env['LOVABLE_CRON_SECRET'];
  if (!secret) throw new Error('Security configuration unavailable');
  const key = await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const digest = await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
}
export async function resumeGuard() {
  // Only the hosting edge's address header is trusted; never accept an identity from input.
  const actor = await actorHash('resume:'+(getRequestHeader('cf-connecting-ip') ?? 'unknown'));
  const {data,error} = await supabaseAdmin.rpc('quote_record_attempt',{p_actor:actor});
  if(error || !data) throw new Error('Trop de tentatives. Réessayez plus tard.');
}
export async function authorize(capability: 'read'|'process'|'remove' = 'read') {
  setResponseHeader('Cache-Control','no-store');
  const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if(!url || !key) throw new Error('Security configuration unavailable');
  const bearer = getRequestHeader('Authorization') ?? '';
  const client = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:bearer}}});
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
  const {data} = token ? await client.auth.getUser(token) : {data:{user:null}};
  const user = data.user;
  const actor = await actorHash(user ? 'user:'+user.id : 'denied:'+(getRequestHeader('cf-connecting-ip') ?? 'unknown'));
  const roles = user ? await client.from('user_roles').select('role').eq('user_id',user.id) : {data:[]};
  const access = permissions((roles.data ?? []).map(r=>r.role));
  const role=(roles.data??[]).some(r=>r.role==='admin')?'admin':(roles.data??[]).some(r=>r.role==='security_operator')?'security_operator':(roles.data??[]).some(r=>r.role==='security_reviewer')?'security_reviewer':'none';
  if(!user || !access[capability]) {
    const a = await supabaseAdmin.rpc('quote_denied',{p_actor:actor,p_role:role});
    if(a.error) throw new Error('Journal indisponible.');
    throw new Error('Accès non autorisé.');
  }
  return {actor,access,role,userId:user.id,db:supabaseAdmin};
}