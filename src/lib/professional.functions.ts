import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { profileSchema, quoteSchema, interventionStatuses } from './professional-rules';
import { repairerNotificationSchema } from './operations-rules';
import { isValidPaidQuoteCheckoutSession } from './stripe-checkout-rules';

export const directory = createServerFn({method:'GET'}).handler(async()=>{
  const { createClient }=await import('@supabase/supabase-js');
  const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];if(!url||!key)throw new Error('Annuaire indisponible.');
  const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
  const r=await client.from('repairer_profiles').select('id,company,city,postal_code,phone,email,specialties,description').eq('verified',true).order('company');if(r.error)throw new Error('Annuaire indisponible.');return r.data as {id:string;company:string;city:string;postal_code:string;phone:string;email:string;specialties:string[];description:string}[];
});
export const professionalWorkspace=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const rpcDb=supabaseAdmin as unknown as {rpc:(name:string,args:Record<string,unknown>)=>Promise<{data:unknown,error:{message:string}|null}>};
  // Link guest repair requests only when the signed-in account has a verified matching email.
  const linked=await rpcDb.rpc('repairnow_link_own_requests',{p_user:context.userId});
  if(linked.error) console.error('customer request linking unavailable');
  const p=await context.supabase.from('repairer_profiles').select('*').eq('user_id',context.userId).maybeSingle();if(p.error)throw new Error('Espace indisponible.');
  const interventions=await context.supabase.from('repair_interventions').select('*').order('created_at',{ascending:false});if(interventions.error)throw new Error('Interventions indisponibles.');
  const quotes=await context.supabase.from('repair_quotes').select('*').order('created_at',{ascending:false});if(quotes.error)throw new Error('Devis indisponibles.');
  const history=await context.supabase.from('repair_intervention_history').select('id,created_at,intervention_id,status').order('created_at');
  const notifications=p.data?await context.supabase.from('repairer_notifications').select('id,intervention_id,quote_id,type,created_at,read_at').order('created_at',{ascending:false}).limit(100):{data:[],error:null};
  if(notifications.error)throw new Error('Notifications indisponibles.');
  const own=(interventions.data??[]).filter(i=>i.repairer_id===p.data?.id);
  const clientInterventions=(interventions.data??[]).filter(i=>i.client_id===context.userId);
  const requests=p.data?.verified&&own.length?await supabaseAdmin.from('repair_requests').select('id,category,brand,model,issue,description,city,full_name,email,phone').in('id',own.map(i=>i.request_id)):{data:[]};
  const clientRequests=await context.supabase.from('repair_requests').select('id,created_at,status,category,brand,model,issue,description,city').eq('user_id',context.userId).order('created_at',{ascending:false});
  if(clientRequests.error)throw new Error('Demandes client indisponibles.');
  const pendingResult=await rpcDb.rpc('repairnow_pending_checkout_sessions',{p_user:context.userId});
  const pending=z.array(z.object({quote_id:z.string().uuid(),session_id:z.string()})).parse(pendingResult.data??[]);
  const stripeSecret=process.env['STRIPE_SECRET_KEY'];
  if(stripeSecret&&pending.length){
    const pendingQuotes=await context.supabase.from('repair_quotes')
      .select('id,amount_cents,status,intervention_id').in('id',pending.map(payment=>payment.quote_id));
    const quoteById=new Map((pendingQuotes.data??[]).map(quote=>[quote.id,quote]));
    const clientInterventionIds=new Set(clientInterventions.map(intervention=>intervention.id));
    await Promise.all(pending.map(async payment=>{
      try{
        const quote=quoteById.get(payment.quote_id);
        if(!quote||quote.status!=='accepted'||!clientInterventionIds.has(quote.intervention_id))return;
        const response=await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(payment.session_id)}`,{headers:{Authorization:`Bearer ${stripeSecret}`}});
        if(!response.ok)return;
        const session=await response.json() as {id?:string;payment_status?:string;amount_total?:number|null;currency?:string|null;client_reference_id?:string|null;metadata?:{user_id?:string;quote_id?:string}};
        if(isValidPaidQuoteCheckoutSession(session,{sessionId:payment.session_id,userId:context.userId,quoteId:payment.quote_id,amountCents:quote.amount_cents})){
          await rpcDb.rpc('repairnow_mark_checkout_paid',{p_user:context.userId,p_quote:payment.quote_id,p_session:payment.session_id});
        }
      }catch{ /* A temporary Stripe outage must not block access to the customer portal. */ }
    }));
  }
  const paymentResult=await rpcDb.rpc('repairnow_client_payment_status',{p_user:context.userId});
  const payments=z.array(z.object({quote_id:z.string().uuid(),status:z.enum(['pending','paid','expired']),paid_at:z.string().nullable()})).parse(paymentResult.data??[]);
  return {profile:p.data,interventions:own,clientInterventions,clientRequests:clientRequests.data??[],payments,quotes:quotes.data??[],history:history.data??[],requests:requests.data??[],notifications:z.array(repairerNotificationSchema).parse(notifications.data??[]),clientQuotes:(quotes.data??[]).filter(q=>(interventions.data??[]).some(i=>i.id===q.intervention_id&&i.client_id===context.userId))};
});
export const saveProfessionalProfile=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>profileSchema.parse(d)).handler(async({data,context})=>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const r=await supabaseAdmin.from('repairer_profiles').upsert({...data,user_id:context.userId,verified:false},{onConflict:'user_id'});if(r.error)throw new Error('Enregistrement indisponible.');return true;
});
export const updateIntervention=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>z.object({id:z.string().uuid(),version:z.number().int().min(0),status:z.enum(interventionStatuses)}).parse(d)).handler(async({data,context})=>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const r=await supabaseAdmin.rpc('change_intervention',{p_id:data.id,p_user:context.userId,p_version:data.version,p_status:data.status});if(r.error||!r.data)throw new Error('Action refusée ou intervention modifiée. Actualisez.');return true;
});
export const createRepairQuote=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>quoteSchema.parse(d)).handler(async({data,context})=>{
  if(new Date(data.validUntil).getTime()<=Date.now())throw new Error('La date de validité doit être future.');
  const p=await context.supabase.from('repairer_profiles').select('id').eq('user_id',context.userId).eq('verified',true).maybeSingle();
  const i=await context.supabase.from('repair_interventions').select('id,status,repairer_id').eq('id',data.interventionId).maybeSingle();
  if(!p.data||!i.data||i.data.repairer_id!==p.data.id||!['accepted','in_progress'].includes(i.data.status))throw new Error('Intervention non autorisée.');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const r=await supabaseAdmin.from('repair_quotes').insert({intervention_id:i.data.id,amount_cents:data.amountCents,description:data.description,valid_until:data.validUntil});if(r.error)throw new Error('Devis indisponible.');return true;
});
export const respondRepairQuote=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>z.object({id:z.string().uuid(),version:z.number().int().min(0),status:z.enum(['accepted','declined'])}).parse(d)).handler(async({data,context})=>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const r=await supabaseAdmin.rpc('respond_repair_quote',{p_id:data.id,p_user:context.userId,p_version:data.version,p_status:data.status});if(r.error||!r.data)throw new Error('Devis expiré, modifié ou non autorisé.');return true;
});
export const activateInitialAdmin=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const {data}=await context.supabase.auth.getUser();if(!data.user?.email||!data.user.email_confirmed_at)throw new Error('Une adresse vérifiée est requise.');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const r=await supabaseAdmin.rpc('claim_initial_admin',{p_user:context.userId,p_email:data.user.email});if(r.error||!r.data)throw new Error('Activation non autorisée ou déjà effectuée.');return true;
});
export const professionalAdministration=createServerFn({method:'GET'}).handler(async()=>{
  const {authorize}=await import('./security.server');const {db}=await authorize('remove');
  const profiles=await db.from('repairer_profiles').select('id,company,city,postal_code,phone,email,specialties,description,verified').order('company');
  const requests=await db.from('repair_requests').select('id,created_at,brand,model,city,user_id').order('created_at',{ascending:false}).limit(5000);
  const quotes=await db.from('repair_quotes').select('id,intervention_id,amount_cents,description,status,created_at').order('created_at',{ascending:false}).limit(2000);
  const interventions=await db.from('repair_interventions').select('id,request_id,repairer_id,status,created_at').order('created_at',{ascending:false}).limit(5000);
  const payments=await db.from('repair_payments').select('id,quote_id,amount_cents,status,paid_at,created_at').eq('status','paid').order('paid_at',{ascending:false}).limit(5000);
  const history=await db.from('repair_intervention_history').select('intervention_id,status,created_at').order('created_at',{ascending:true}).limit(20000);
  if(profiles.error||requests.error||quotes.error||interventions.error||payments.error||history.error)throw new Error('Administration indisponible.');
  return {profiles:profiles.data??[],requests:requests.data??[],quotes:quotes.data??[],interventions:interventions.data??[],payments:payments.data??[],history:history.data??[]};
});
export const manageProfessional=createServerFn({method:'POST'}).inputValidator((d:unknown)=>z.object({id:z.string().uuid(),verified:z.boolean()}).parse(d)).handler(async({data})=>{
  const {authorize}=await import('./security.server');const {db,actor,role}=await authorize('remove');
  const r=await db.from('repairer_profiles').update({verified:data.verified}).eq('id',data.id).select('id').maybeSingle();
  if(r.error||!r.data)throw new Error('Vérification indisponible ou professionnel introuvable.');
  const audit=await db.from('quote_audit').insert({action:'alert_update',actor_hash:actor,role,result:'success',row_count:1});
  if(audit.error){
    console.error('professional verification audit failed',audit.error.message);
    throw new Error('Modification enregistrée, mais journalisation indisponible. Actualisez avant toute nouvelle action.');
  }
  return true;
});
export const assignIntervention=createServerFn({method:'POST'}).inputValidator((d:unknown)=>z.object({requestId:z.string().uuid(),repairerId:z.string().uuid()}).parse(d)).handler(async({data})=>{
  const {authorize}=await import('./security.server');const {db}=await authorize('remove');const p=await db.from('repairer_profiles').select('id').eq('id',data.repairerId).eq('verified',true).maybeSingle();const r=await db.from('repair_requests').select('id,user_id').eq('id',data.requestId).maybeSingle();if(!p.data||!r.data)throw new Error('Affectation non autorisée.');const saved=await db.from('repair_interventions').insert({request_id:r.data.id,repairer_id:p.data.id,client_id:r.data.user_id});if(saved.error)throw new Error('Intervention déjà affectée ou indisponible.');return true;
});