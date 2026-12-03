import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useSuspenseQuery, useQueryClient, queryOptions } from '@tanstack/react-query';
import { BriefcaseBusiness, Send, Save, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/lib/i18n';
import { professionalWorkspace, saveProfessionalProfile, updateIntervention, createRepairQuote, respondRepairQuote } from '@/lib/professional.functions';
import { NotificationPreferences } from './NotificationPreferences';
import { DiagnosticAssistant } from './DiagnosticAssistant';
import { DiagnosticHistory } from './DiagnosticHistory';
import { ClientExplanation } from './ClientExplanation';
import { ClientReply } from './ClientReply';
import { NotificationCenter } from './NotificationCenter';
import { RepairerActivity } from './RepairerActivity';
import { nextInterventionStatuses, canRespondToQuote } from '@/lib/professional-rules';
export const workspaceQuery=queryOptions({queryKey:['professional-workspace'],queryFn:()=>professionalWorkspace()});
export function ProfessionalWorkspace({client=false}:{client?:boolean}){
  const {data}=useSuspenseQuery(workspaceQuery);const cache=useQueryClient();const {t,locale}=useI18n();
  const save=useServerFn(saveProfessionalProfile);const update=useServerFn(updateIntervention);const send=useServerFn(createRepairQuote);const respond=useServerFn(respondRepairQuote);
  const [error,setError]=useState('');const [saved,setSaved]=useState(false);const [busy,setBusy]=useState(false);
  const [profile,setProfile]=useState({company:data.profile?.company??'',city:data.profile?.city??'',postal_code:data.profile?.postal_code??'',phone:data.profile?.phone??'',email:data.profile?.email??'',description:data.profile?.description??'',specialties:(data.profile?.specialties??[]).join(', ')});
  const [quoteFor,setQuoteFor]=useState('');
  async function act(fn:()=>Promise<unknown>){setBusy(true);setError('');setSaved(false);try{await fn();await cache.invalidateQueries({queryKey:workspaceQuery.queryKey});setSaved(true);}catch(e){setError(e instanceof Error?e.message:t('work.error'));}finally{setBusy(false);}}
  const money=(cents:number)=>new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'}).format(cents/100);
  const quotes=client?data.clientQuotes:data.quotes.filter(q=>data.interventions.some(i=>i.id===q.intervention_id));
  return <section className="mx-auto max-w-6xl px-4 py-10 space-y-8">
    <h1 className="text-3xl font-bold flex items-center gap-3"><BriefcaseBusiness className="text-primary"/>{t(client?'work.client':'work.title')}</h1>
    {error&&<p role="alert" className="text-destructive">{error}</p>}{saved&&<p role="status" className="text-primary">{t('work.saved')}</p>}
    {!client&&<>
      <details open={!data.profile} className="border-b pb-6"><summary className="font-semibold">{t('work.profile')} · {t(data.profile?.verified?'work.verified':'work.pending')}</summary>
        <form className="grid gap-4 md:grid-cols-2 mt-6" onSubmit={e=>{e.preventDefault();void act(()=>save({data:{...profile,specialties:profile.specialties.split(',').map(s=>s.trim()).filter(Boolean)}}));}}>
          {(['company','city','postal_code','phone','email','specialties'] as const).map(key=><label key={key} className="space-y-2">{t(key==='postal_code'?'work.postal':`work.${key}`)}<Input required type={key==='email'?'email':'text'} value={profile[key]} onChange={e=>setProfile(p=>({...p,[key]:e.target.value}))} maxLength={key==='company'?120:key==='specialties'?500:255}/></label>)}
          <label className="md:col-span-2 space-y-2">{t('work.description')}<Textarea value={profile.description} maxLength={1500} onChange={e=>setProfile(p=>({...p,description:e.target.value}))}/></label>
          <p className="md:col-span-2 text-sm text-muted-foreground">{t('work.profileNotice')}</p><Button disabled={busy} type="submit"><Save/>{t('work.save')}</Button>
        </form>
      </details>
      {data.profile&&<><NotificationCenter notifications={data.notifications}/><NotificationPreferences/></>}
      {data.profile?.verified&&<RepairerActivity requests={data.interventions.flatMap(i=>{const r=data.requests.find(request=>request.id===i.request_id);return r?[{id:r.id,at:i.created_at,status:i.status,brand:r.brand,model:r.model,category:r.category,city:r.city}]:[];})}/>}
      <div><h2 className="text-xl font-semibold mb-4">{t('work.interventions')}</h2>{!data.interventions.length&&<p className="text-muted-foreground">{t('work.empty')}</p>}
        {data.interventions.map(i=>{const request=data.requests.find(r=>r.id===i.request_id);return <article id={`intervention-${i.id}`} key={i.id} className="scroll-mt-24 border-b py-6 space-y-3">
          <div className="flex flex-wrap justify-between gap-3"><h3 className="font-semibold">{request?`${request.brand} ${request.model}`:i.request_id.slice(0,8)}</h3><span className="text-primary">{t(`work.${i.status as 'assigned'|'accepted'|'declined'|'in_progress'|'completed'}`)}</span></div>
          {request&&<><p>{request.issue} · {request.city}</p><p className="text-muted-foreground">{request.description}</p><p>{request.full_name} · <a className="text-primary" href={`mailto:${request.email}`}>{request.email}</a> · {request.phone}</p></>}
          {data.profile?.verified&&['assigned','accepted','in_progress'].includes(i.status)&&<><DiagnosticAssistant interventionId={i.id}/><ClientExplanation interventionId={i.id} email={request?.email}/><ClientReply interventionId={i.id} email={request?.email}/></>}
          <DiagnosticHistory interventionId={i.id}/>
          <div className="flex flex-wrap gap-2">{nextInterventionStatuses(i.status).map(status=><Button disabled={busy} variant="outline" key={status} onClick={()=>act(()=>update({data:{id:i.id,version:i.version,status}}))}><CheckCircle2/>{t(`work.${status}`)}</Button>)}{['accepted','in_progress'].includes(i.status)&&<Button disabled={busy} onClick={()=>setQuoteFor(quoteFor===i.id?'':i.id)}><Send/>{t('work.send')}</Button>}</div>
          {quoteFor===i.id&&<form className="grid gap-4 md:grid-cols-2 border-l-2 border-primary pl-4" onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);const amount=Number(form.get('amount'));const until=String(form.get('until'));void act(async()=>{await send({data:{interventionId:i.id,amountCents:Math.round(amount*100),description:String(form.get('description')),validUntil:new Date(until).toISOString()}});setQuoteFor('');});}}>
            <label>{t('work.amount')}<Input name="amount" type="number" step="0.01" min="0.01" max="1000000" required/></label><label>{t('work.validity')}<Input name="until" type="datetime-local" required/></label><label className="md:col-span-2">{t('work.details')}<Textarea name="description" minLength={10} maxLength={2000} required/></label><Button disabled={busy} type="submit"><Send/>{t('work.send')}</Button>
          </form>}
          <details><summary className="text-sm">{t('work.history')}</summary><ol className="space-y-2 mt-2">{data.history.filter(h=>h.intervention_id===i.id).map(h=><li key={h.id} className="text-sm">{new Date(h.created_at).toLocaleString(locale)} · {t(`work.${h.status as 'assigned'|'accepted'|'declined'|'in_progress'|'completed'}`)}</li>)}</ol></details>
        </article>;})}
      </div>
    </>}
    <div><h2 className="text-xl font-semibold mb-4">{t('work.quotes')}</h2>{!quotes.length&&<p className="text-muted-foreground">{t('work.quoteEmpty')}</p>}{quotes.map(q=><article key={q.id} className="border-b py-5 space-y-3"><div className="flex justify-between flex-wrap gap-3"><h3 className="font-semibold">{q.id.slice(0,8)} · {money(q.amount_cents)}</h3><span>{q.status==='sent'&&!canRespondToQuote(q.status,q.valid_until)?t('work.expired'):t(`work.${q.status as 'sent'|'accepted'|'declined'}`)}</span></div><p>{q.description}</p><p className="text-sm text-muted-foreground">{t('work.validity')} {new Date(q.valid_until).toLocaleString(locale)}</p>{client&&canRespondToQuote(q.status,q.valid_until)&&<div className="flex gap-3"><Button disabled={busy} onClick={()=>act(()=>respond({data:{id:q.id,version:q.version,status:'accepted'}}))}>{t('work.accept')}</Button><Button disabled={busy} variant="outline" onClick={()=>act(()=>respond({data:{id:q.id,version:q.version,status:'declined'}}))}>{t('work.decline')}</Button></div>}</article>)}</div>
  </section>;
}