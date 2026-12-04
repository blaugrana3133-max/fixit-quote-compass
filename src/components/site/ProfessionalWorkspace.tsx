import { lazy, Suspense, useDeferredValue, useMemo, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useSuspenseQuery, useQueryClient, queryOptions } from '@tanstack/react-query';
import { BriefcaseBusiness, Send, Save, CheckCircle2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/lib/i18n';
import { professionalWorkspace, saveProfessionalProfile, updateIntervention, createRepairQuote, respondRepairQuote } from '@/lib/professional.functions';
import { NotificationPreferences } from './NotificationPreferences';
import { ClientExplanation } from './ClientExplanation';
import { ClientReply } from './ClientReply';
import { InterventionReport } from './InterventionReport';
import { PartsInventory } from './PartsInventory';
import { ProfessionalBusinessTools } from './ProfessionalBusinessTools';
import { SuppliersProfitability } from './SuppliersProfitability';
import { NotificationCenter } from './NotificationCenter';
import { nextInterventionStatuses, canRespondToQuote, summarizeProfessionalPerformance, summarizeQuotePerformance } from '@/lib/professional-rules';
import { clientRequestProgress } from '@/lib/operations-rules';
import { ClientFeedback } from './ClientFeedback';
import { InterventionTimeTracker } from './InterventionTimeTracker';
import { activityRowsCsv } from '@/lib/professional-export';

// Load heavier interactive tools only when a verified intervention or a payable
// quote actually needs them. This keeps the initial portal chunk smaller.
const DiagnosticAssistant = lazy(() =>
  import('./DiagnosticAssistant').then(module => ({ default: module.DiagnosticAssistant })),
);
const InterventionCommunication = lazy(() =>
  import('./InterventionCommunication').then(module => ({ default: module.InterventionCommunication })),
);
const QuotePaymentButton = lazy(() =>
  import('./InterventionCommunication').then(module => ({ default: module.QuotePaymentButton })),
);
const RepairKnowledgeBase = lazy(() =>
  import('./RepairKnowledgeBase').then(module => ({ default: module.RepairKnowledgeBase })),
);
// Refresh the client and repairer portals periodically while they are visible.
// TanStack Query pauses interval refetches in the background by default, then
// refreshes immediately when the user returns or reconnects.
export const workspaceQuery = queryOptions({
  queryKey: ['professional-workspace'],
  queryFn: () => professionalWorkspace(),
  refetchInterval: 45_000,
  refetchOnWindowFocus: true,
  refetchOnReconnect: true,
});
export function ProfessionalWorkspace({client=false}:{client?:boolean}){
  const {data}=useSuspenseQuery(workspaceQuery);const cache=useQueryClient();const {t,locale}=useI18n();
  const save=useServerFn(saveProfessionalProfile);const update=useServerFn(updateIntervention);const send=useServerFn(createRepairQuote);const respond=useServerFn(respondRepairQuote);
  const [error,setError]=useState('');const [saved,setSaved]=useState(false);const [busy,setBusy]=useState(false);
  const [profile,setProfile]=useState({company:data.profile?.company??'',city:data.profile?.city??'',postal_code:data.profile?.postal_code??'',phone:data.profile?.phone??'',email:data.profile?.email??'',description:data.profile?.description??'',specialties:(data.profile?.specialties??[]).join(', ')});
  const [quoteFor,setQuoteFor]=useState('');const [interventionSearch,setInterventionSearch]=useState('');const deferredInterventionSearch=useDeferredValue(interventionSearch);
  async function act(fn:()=>Promise<unknown>){setBusy(true);setError('');setSaved(false);try{await fn();await cache.invalidateQueries({queryKey:workspaceQuery.queryKey});setSaved(true);}catch(e){setError(e instanceof Error?e.message:t('work.error'));}finally{setBusy(false);}}
  const money=(cents:number)=>new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'}).format(cents/100);
  const statusLabel=(status:string)=>status==='nouvelle'?t('req.nouvelle'):t(`work.${status as 'assigned'|'accepted'|'declined'|'in_progress'|'completed'}`);
  const interventionIds = useMemo(() => new Set(data.interventions.map(intervention => intervention.id)), [data.interventions]);
  const quotes = useMemo(() => client ? data.clientQuotes : data.quotes.filter(quote => interventionIds.has(quote.intervention_id)), [client, data.clientQuotes, data.quotes, interventionIds]);
  // Index related records once per query result instead of repeatedly scanning
  // complete arrays while rendering every intervention, request and quote.
  const requestsById = useMemo(() => new Map(data.requests.map(request => [request.id, request])), [data.requests]);
  const historyByIntervention = useMemo(() => {
    const grouped = new Map<string, typeof data.history>();
    for (const event of data.history) {
      const entries = grouped.get(event.intervention_id);
      if (entries) entries.push(event);
      else grouped.set(event.intervention_id, [event]);
    }
    return grouped;
  }, [data.history]);
  const clientInterventionsByRequest = useMemo(() => {
    const grouped = new Map<string, typeof data.clientInterventions>();
    for (const intervention of data.clientInterventions) {
      const entries = grouped.get(intervention.request_id);
      if (entries) entries.push(intervention);
      else grouped.set(intervention.request_id, [intervention]);
    }
    return grouped;
  }, [data.clientInterventions]);
  const clientHistoryByRequest = useMemo(() => {
    const grouped = new Map<string, typeof data.history>();
    for (const intervention of data.clientInterventions) {
      const events = historyByIntervention.get(intervention.id);
      if (!events?.length) continue;
      const entries = grouped.get(intervention.request_id);
      if (entries) entries.push(...events);
      else grouped.set(intervention.request_id, [...events]);
    }
    return grouped;
  }, [data.clientInterventions, historyByIntervention]);
  const filteredInterventions = useMemo(() => {
    const query = deferredInterventionSearch.trim().toLocaleLowerCase(locale);
    if (!query) return data.interventions;
    return data.interventions.filter(intervention => {
      const request = requestsById.get(intervention.request_id);
      const searchable = [intervention.id, intervention.status, request?.full_name, request?.brand, request?.model, request?.issue, request?.city, request?.email].filter(Boolean).join(' ').toLocaleLowerCase(locale);
      return searchable.includes(query);
    });
  }, [data.interventions, deferredInterventionSearch, locale, requestsById]);
  const paymentsByQuote = useMemo(() => new Map(data.payments.map(payment => [payment.quote_id, payment])), [data.payments]);
  const performance = useMemo(() => summarizeProfessionalPerformance(data.interventions), [data.interventions]);
  const quoteIds = useMemo(() => new Set(quotes.map(quote => quote.id)), [quotes]);
  const clientRequestIds = useMemo(() => data.clientRequests.map(request => request.id), [data.clientRequests]);
  const quotePerformance = useMemo(() => summarizeQuotePerformance(quotes, data.payments.filter(payment => quoteIds.has(payment.quote_id))), [quotes, data.payments, quoteIds]);
  function exportActivity() {
    const quoteByIntervention = new Map(quotes.map(quote => [quote.intervention_id, quote]));
    const paymentByQuote = new Map(data.payments.map(payment => [payment.quote_id, payment]));
    const rows = data.interventions.map(intervention => {
      const request = requestsById.get(intervention.request_id);
      const quote = quoteByIntervention.get(intervention.id);
      const payment = quote ? paymentByQuote.get(quote.id) : undefined;
      return { reference: intervention.id, createdAt: intervention.created_at, status: intervention.status, device: request ? `${request.brand} ${request.model}` : 'Appareil non renseigné', quoteAmountCents: quote?.amount_cents ?? null, quoteStatus: quote?.status ?? '', paymentStatus: payment?.status ?? '' };
    });
    const blob = new Blob([activityRowsCsv(rows)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `repairnow-activite-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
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
      {data.profile?.verified&&<Suspense fallback={<span className="sr-only" role="status">Chargement du centre de connaissances…</span>}><RepairKnowledgeBase locale={locale==='fr'?'fr':'en'}/></Suspense>}
      {data.profile?.verified&&<PartsInventory owner={data.profile.email || data.profile.company} locale={locale==='fr'?'fr':'en'}/> }
      {data.profile?.verified&&<SuppliersProfitability owner={data.profile.email || data.profile.company} quotes={data.quotes.filter(quote=>interventionIds.has(quote.intervention_id))} interventions={data.interventions} requests={data.requests} locale={locale==='fr'?'fr':'en'}/> }
      {data.profile?.verified&&<ProfessionalBusinessTools owner={data.profile.email || data.profile.company} requests={data.requests} interventions={data.interventions} quotes={data.quotes.filter(quote=>interventionIds.has(quote.intervention_id))} locale={locale==='fr'?'fr':'en'}/>}
      {data.profile?.verified&&<InterventionTimeTracker interventions={data.interventions.filter(i=>['accepted','in_progress'].includes(i.status)).map(i=>{const request=requestsById.get(i.request_id);return {id:i.id,label:request?`${request.brand} ${request.model} · ${i.id.slice(0,8)}`:`Intervention ${i.id.slice(0,8)}`};})}/>}
      {data.profile?.verified&&<section aria-labelledby="professional-performance-title" className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-3"><h2 id="professional-performance-title" className="text-xl font-semibold">{t('work.performance')}</h2><Button type="button" variant="outline" size="sm" onClick={exportActivity}><Download className="mr-2 size-4"/>Exporter l’activité CSV</Button></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"><Metric label={t('work.metricTotal')} value={performance.total}/><Metric label={t('work.metricActive')} value={performance.active}/><Metric label={t('work.metricCompleted')} value={performance.completed}/><Metric label={t('work.metricDeclined')} value={performance.declined}/><Metric label={t('work.metricMonth')} value={performance.thisMonth}/></div><p className="text-sm text-muted-foreground">{t('work.completionRate')}: {performance.completionRate}%</p><h3 className="pt-2 font-semibold">Indicateurs des devis et paiements</h3><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"><Metric label="Devis envoyés" value={quotePerformance.sent}/><Metric label="Acceptation des devis" value={`${quotePerformance.acceptanceRate}%`}/><Metric label="Devis refusés" value={quotePerformance.declined}/><Metric label="Montant payé confirmé" value={money(quotePerformance.paidRevenueCents)}/><Metric label="Devis en attente" value={quotePerformance.pendingCount}/></div><p className="text-xs text-muted-foreground">Les montants correspondent uniquement aux paiements marqués comme confirmés dans les données du compte.</p></section>}
      <div><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-semibold">{t('work.interventions')}</h2><p className="text-xs text-muted-foreground">{filteredInterventions.length} / {data.interventions.length} intervention(s)</p></div><label className="w-full max-w-sm text-sm">Recherche instantanée<Input type="search" value={interventionSearch} onChange={event=>setInterventionSearch(event.target.value)} placeholder="Client, appareil, panne, ville, référence…" aria-label="Rechercher une intervention"/></label></div>{!data.interventions.length&&<p className="text-muted-foreground">{t('work.empty')}</p>}{data.interventions.length>0&&!filteredInterventions.length&&<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Aucune intervention ne correspond à cette recherche.</p>}
        {filteredInterventions.map(i=>{const request=requestsById.get(i.request_id);return <article id={`intervention-${i.id}`} key={i.id} className="scroll-mt-24 border-b py-6 space-y-3">
          <div className="flex flex-wrap justify-between gap-3"><h3 className="font-semibold">{request?`${request.brand} ${request.model}`:i.request_id.slice(0,8)}</h3><span className="text-primary">{t(`work.${i.status as 'assigned'|'accepted'|'declined'|'in_progress'|'completed'}`)}</span></div>
          {request&&<><p>{request.issue} · {request.city}</p><p className="text-muted-foreground">{request.description}</p><p>{request.full_name} · <a className="text-primary" href={`mailto:${request.email}`}>{request.email}</a> · {request.phone}</p></>}
          {data.profile?.verified&&['assigned','accepted','in_progress'].includes(i.status)&&<><Suspense fallback={null}><DiagnosticAssistant interventionId={i.id}/></Suspense><ClientExplanation interventionId={i.id} email={request?.email}/><ClientReply interventionId={i.id} email={request?.email}/><Suspense fallback={null}><InterventionCommunication interventionId={i.id}/></Suspense></>}
          {data.profile?.verified&&<InterventionReport company={data.profile.company} clientName={request?.full_name??''} clientEmail={request?.email??''} device={request?`${request.brand} ${request.model}`:''} issue={request?.issue??''} requestDescription={request?.description??''} interventionStatus={statusLabel(i.status)} createdAt={new Date(i.created_at).toLocaleString(locale)} events={(historyByIntervention.get(i.id)??[]).map(event=>({status:statusLabel(event.status),created_at:new Date(event.created_at).toLocaleString(locale)}))} locale={locale==='fr'?'fr':'en'}/>}
          <div className="flex flex-wrap gap-2">{nextInterventionStatuses(i.status).map(status=><Button disabled={busy} variant="outline" key={status} onClick={()=>act(()=>update({data:{id:i.id,version:i.version,status}}))}><CheckCircle2/>{t(`work.${status}`)}</Button>)}{['accepted','in_progress'].includes(i.status)&&<Button disabled={busy} onClick={()=>setQuoteFor(quoteFor===i.id?'':i.id)}><Send/>{t('work.send')}</Button>}</div>
          {quoteFor===i.id&&<form className="grid gap-4 md:grid-cols-2 border-l-2 border-primary pl-4" onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);const amount=Number(form.get('amount'));const until=String(form.get('until'));void act(async()=>{await send({data:{interventionId:i.id,amountCents:Math.round(amount*100),description:String(form.get('description')),validUntil:new Date(until).toISOString()}});setQuoteFor('');});}}>
            <label>{t('work.amount')}<Input name="amount" type="number" step="0.01" min="0.01" max="1000000" required/></label><label>{t('work.validity')}<Input name="until" type="datetime-local" required/></label><label className="md:col-span-2">{t('work.details')}<Textarea name="description" minLength={10} maxLength={2000} required/></label><Button disabled={busy} type="submit"><Send/>{t('work.send')}</Button>
          </form>}
          <details><summary className="text-sm">{t('work.history')}</summary><ol className="space-y-2 mt-2">{(historyByIntervention.get(i.id) ?? []).map(h=><li key={h.id} className="text-sm">{new Date(h.created_at).toLocaleString(locale)} · {t(`work.${h.status as 'assigned'|'accepted'|'declined'|'in_progress'|'completed'}`)}</li>)}</ol></details>
        </article>;})}
      </div>
    </>}
    {client&&<section className="space-y-5">
      <div><h2 className="mb-3 text-xl font-semibold">Mes demandes de réparation</h2>{!data.clientRequests.length?<p className="text-muted-foreground">Aucune demande liée à votre compte pour le moment. Utilisez la même adresse e-mail vérifiée que celle de votre demande.</p>:<div className="grid gap-3 sm:grid-cols-2">{data.clientRequests.map(r=>{const progress=clientRequestProgress(r,clientInterventionsByRequest.get(r.id) ?? [],clientHistoryByRequest.get(r.id) ?? []);return <article key={r.id} className="rounded-xl border p-4 space-y-3"><div className="flex flex-wrap items-start justify-between gap-2"><h3 className="font-semibold">{r.brand} {r.model}</h3><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{statusLabel(progress.status)}</span></div><p className="text-sm text-muted-foreground">{r.category} · {r.issue}</p><p className="text-sm">{r.description}</p><p className="text-xs text-muted-foreground">{r.city} · {new Date(r.created_at).toLocaleDateString(locale)} · Réf. {r.id.slice(0,8)}</p><div className="border-t pt-3"><h4 className="mb-2 text-sm font-semibold">Progression de la réparation</h4>{progress.status==='declined'?<p className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">La prise en charge proposée a été refusée. Vous pouvez consulter l’historique ci-dessous.</p>:<ProgressSteps status={progress.status} statusLabel={statusLabel}/>}<h4 className="mb-2 mt-4 text-sm font-semibold">Historique des mises à jour</h4><ol className="space-y-2">{progress.events.map((event,index)=><li key={`${event.at}-${event.status}-${index}`} className="flex gap-2 text-sm"><span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"/><span><span className="font-medium">{statusLabel(event.status)}</span><span className="block text-xs text-muted-foreground">{new Date(event.at).toLocaleString(locale)}</span></span></li>)}</ol><p className="mt-2 text-xs text-muted-foreground">Dernière mise à jour : {progress.events.length ? new Date(progress.events[progress.events.length-1]!.at).toLocaleString(locale) : '—'}. Le suivi se rafraîchit automatiquement lorsque les données du compte sont actualisées.</p></div>{progress.status==='completed'&&<ClientFeedback requestId={r.id} device={`${r.brand} ${r.model}`} eligibleRequestIds={clientRequestIds}/>}</article>})}</div>}</div>
      <div><h2 className="mb-3 text-xl font-semibold">Mes échanges avec les réparateurs</h2>{!data.clientInterventions.length?<p className="text-muted-foreground">Aucun réparateur n’a encore été affecté à vos demandes.</p>:data.clientInterventions.map(i=><article key={i.id} className="space-y-3 rounded-xl border p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">Intervention {i.id.slice(0,8)}</h3><span className="text-sm text-primary">{t(`work.${i.status as 'assigned'|'accepted'|'declined'|'in_progress'|'completed'}`)}</span></div>{['assigned','accepted','in_progress'].includes(i.status)?<InterventionCommunication interventionId={i.id}/>:<p className="text-sm text-muted-foreground">Cette intervention est clôturée. La messagerie et la visioconférence ne sont plus disponibles.</p>}</article>)}</div>
    </section>}
    <div><h2 className="text-xl font-semibold mb-4">{t('work.quotes')}</h2>{!quotes.length&&<p className="text-muted-foreground">{t('work.quoteEmpty')}</p>}{quotes.map(q=><article key={q.id} className="border-b py-5 space-y-3"><div className="flex justify-between flex-wrap gap-3"><h3 className="font-semibold">{q.id.slice(0,8)} · {money(q.amount_cents)}</h3><span>{q.status==='sent'&&!canRespondToQuote(q.status,q.valid_until)?t('work.expired'):t(`work.${q.status as 'sent'|'accepted'|'declined'}`)}</span></div><p>{q.description}</p><p className="text-sm text-muted-foreground">{t('work.validity')} {new Date(q.valid_until).toLocaleString(locale)}</p>{client&&paymentsByQuote.get(q.id)?.status==='paid'&&<p className="text-sm font-semibold text-primary">Paiement confirmé · {paymentsByQuote.get(q.id)?.paid_at?new Date(paymentsByQuote.get(q.id)!.paid_at!).toLocaleString(locale):''}</p>}{client&&paymentsByQuote.get(q.id)?.status==='pending'&&<p className="text-sm text-muted-foreground">Paiement en attente de confirmation.</p>}{client&&canRespondToQuote(q.status,q.valid_until)&&<div className="flex gap-3"><Button disabled={busy} onClick={()=>act(()=>respond({data:{id:q.id,version:q.version,status:'accepted'}}))}>{t('work.accept')}</Button><Button disabled={busy} variant="outline" onClick={()=>act(()=>respond({data:{id:q.id,version:q.version,status:'declined'}}))}>{t('work.decline')}</Button></div>}{client&&q.status==='accepted'&&paymentsByQuote.get(q.id)?.status!=='paid'&&<Suspense fallback={null}><QuotePaymentButton quoteId={q.id}/></Suspense>}</article>)}</div>
  </section>;
}
function Metric({label,value}:{label:string;value:number|string}){return <div className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p></div>}

function ProgressSteps({ status, statusLabel }: { status: string; statusLabel: (status: string) => string }) {
  const steps = ['nouvelle', 'assigned', 'accepted', 'in_progress', 'completed'];
  const current = Math.max(0, steps.indexOf(status));
  return <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Étapes de la réparation">
    {steps.map((step, index) => <li key={step} aria-current={index === current ? 'step' : undefined} className={`rounded-lg border p-2 text-xs ${index <= current ? 'border-primary/40 bg-primary/5 text-foreground' : 'text-muted-foreground'}`}>
      <span className="mb-1 block font-semibold">{index < current ? '✓' : index + 1}</span>
      <span>{statusLabel(step)}</span>
    </li>)}
  </ol>;
}
