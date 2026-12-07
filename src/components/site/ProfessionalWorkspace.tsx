import { Component, lazy, Suspense, useDeferredValue, useId, useMemo, useState, type ErrorInfo, type ReactNode } from 'react';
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
import { NotificationCenter } from './NotificationCenter';
import { nextInterventionStatuses, canRespondToQuote, clientQuoteState, summarizeClientQuotes, summarizeProfessionalPerformance, summarizeQuotePerformance, summarizeOperationalInsights } from '@/lib/professional-rules';
import { clientRequestProgress } from '@/lib/operations-rules';
import { ClientFeedback } from './ClientFeedback';
import { InterventionTimeTracker } from './InterventionTimeTracker';
import { PartnerQualitySubmission } from './PartnerQualitySubmission';
import { ClientAppointmentBooking } from './ClientAppointmentBooking';
import { ClientActivityNotifications } from './ClientActivityNotifications';
import { ClientProgressGuide } from './ClientProgressGuide';
import { activityRowsCsv } from '@/lib/professional-export';
import { reportLovableError } from '@/lib/lovable-error-reporting';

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
const PartsInventory = lazy(() => import('./PartsInventory').then(module => ({ default: module.PartsInventory })));
const ProfessionalBusinessTools = lazy(() => import('./ProfessionalBusinessTools').then(module => ({ default: module.ProfessionalBusinessTools })));
const InterventionSlaDashboard = lazy(() => import('./InterventionSlaDashboard').then(module => ({ default: module.InterventionSlaDashboard })));
const AppointmentPlanner = lazy(() => import('./AppointmentPlanner').then(module => ({ default: module.AppointmentPlanner })));

type LazyModuleBoundaryProps = { moduleName: string; children: ReactNode };

class LazyModuleBoundary extends Component<LazyModuleBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    reportLovableError(error, {
      boundary: 'professional_lazy_module',
      module: this.props.moduleName,
      componentStack: info.componentStack,
    });
  }

  override render() {
    if (this.state.failed) {
      return <div role="alert" className="rounded-lg border border-destructive/30 p-4 text-sm">
        <p className="font-medium">Le module « {this.props.moduleName} » n’a pas pu être chargé.</p>
        <p className="mt-1 text-muted-foreground">Vérifie ta connexion puis recharge la page pour réessayer.</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-3 inline-flex items-center rounded-md border border-input px-3 py-2 font-medium hover:bg-accent">Recharger la page</button>
      </div>;
    }
    return this.props.children;
  }
}

function DeferredWorkspacePanel({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return <section className="rounded-xl border bg-card p-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-semibold">{title}</h2>
      <Button type="button" variant="outline" size="sm" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(value => !value)}>{open ? 'Masquer' : 'Ouvrir'}</Button>
    </div>
    <div id={panelId} role="region" aria-label={title} hidden={!open}>
      {open && <div className="mt-4 border-t pt-4"><LazyModuleBoundary moduleName={title}><Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Chargement du module…</p>}>{children}</Suspense></LazyModuleBoundary></div>}
    </div>
  </section>;
}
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
  const [quoteFor,setQuoteFor]=useState('');const [interventionSearch,setInterventionSearch]=useState('');const deferredInterventionSearch=useDeferredValue(interventionSearch);const [clientRequestSearch,setClientRequestSearch]=useState('');const deferredClientRequestSearch=useDeferredValue(clientRequestSearch);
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
  const clientRequestViews = useMemo(() => data.clientRequests.map(request => ({
    request,
    progress: clientRequestProgress(request, clientInterventionsByRequest.get(request.id) ?? [], clientHistoryByRequest.get(request.id) ?? []),
  })).sort((a, b) => {
    const aAt = Date.parse(a.request.created_at); const bAt = Date.parse(b.request.created_at);
    return (Number.isFinite(bAt) ? bAt : 0) - (Number.isFinite(aAt) ? aAt : 0);
  }), [data.clientRequests, clientInterventionsByRequest, clientHistoryByRequest]);
  const filteredClientRequestViews = useMemo(() => {
    const query = deferredClientRequestSearch.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase(locale);
    if (!query) return clientRequestViews;
    return clientRequestViews.filter(({ request }) => [request.id, request.brand, request.model, request.category, request.issue, request.city]
      .filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase(locale).includes(query));
  }, [clientRequestViews, deferredClientRequestSearch, locale]);
  const clientRequestSummary = useMemo(() => ({
    total: clientRequestViews.length,
    active: clientRequestViews.filter(({ progress }) => !['completed', 'declined'].includes(progress.status)).length,
    completed: clientRequestViews.filter(({ progress }) => progress.status === 'completed').length,
  }), [clientRequestViews]);
  const clientActiveInterventions = useMemo(() => data.clientInterventions.filter(intervention => ['assigned', 'accepted', 'in_progress'].includes(intervention.status)).length, [data.clientInterventions]);
  const clientQuoteSummary = useMemo(() => summarizeClientQuotes(quotes, data.payments.filter(payment => quoteIds.has(payment.quote_id))), [quotes, data.payments, quoteIds]);
  const clientDashboardAction = clientQuoteSummary.paymentDue > 0
    ? { title: 'Un paiement est à finaliser', detail: `${clientQuoteSummary.paymentDue} devis accepté(s) attend(ent) le paiement.`, href: '#client-quotes', label: 'Voir les paiements' }
    : clientQuoteSummary.awaitingResponse > 0
      ? { title: 'Un devis attend votre réponse', detail: `${clientQuoteSummary.awaitingResponse} devis à examiner avant leur expiration.`, href: '#client-quotes', label: 'Examiner mes devis' }
      : clientActiveInterventions > 0
        ? { title: 'Votre réparation avance', detail: `${clientActiveInterventions} intervention(s) active(s). Retrouvez vos échanges avec les réparateurs.`, href: '#client-interventions', label: 'Voir mes échanges' }
        : clientRequestSummary.active > 0
          ? { title: 'Consultez le suivi de vos demandes', detail: 'Retrouvez la dernière étape enregistrée et les prochaines indications.', href: '#client-requests', label: 'Voir mes demandes' }
          : { title: 'Tout est à jour', detail: 'Aucune action prioritaire ne ressort de vos demandes et devis actuels.', href: '#client-requests', label: 'Consulter mon activité' };
  const quotePerformance = useMemo(() => summarizeQuotePerformance(quotes, data.payments.filter(payment => quoteIds.has(payment.quote_id))), [quotes, data.payments, quoteIds]);
  const operationalInsights = useMemo(() => summarizeOperationalInsights(data.interventions.map(intervention => {
    const request = requestsById.get(intervention.request_id);
    return { status: intervention.status, created_at: intervention.created_at, category: request?.category, brand: request?.brand, model: request?.model };
  })), [data.interventions, requestsById]);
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
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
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
      {data.profile?.verified&&<DeferredWorkspacePanel title="Centre de connaissances"><RepairKnowledgeBase locale={locale==='fr'?'fr':'en'}/></DeferredWorkspacePanel>}
      {data.profile?.verified&&<DeferredWorkspacePanel title="Stock et réservations de pièces"><PartsInventory owner={data.profile.email || data.profile.company} locale={locale==='fr'?'fr':'en'}/></DeferredWorkspacePanel>}
      {data.profile?.verified&&<DeferredWorkspacePanel title="Outils commerciaux et planning"><ProfessionalBusinessTools owner={data.profile.email || data.profile.company} requests={data.requests} interventions={data.interventions} quotes={data.quotes.filter(quote=>interventionIds.has(quote.intervention_id))} locale={locale==='fr'?'fr':'en'}/></DeferredWorkspacePanel>}
      {data.profile?.verified&&<InterventionTimeTracker interventions={data.interventions.filter(i=>['accepted','in_progress'].includes(i.status)).map(i=>{const request=requestsById.get(i.request_id);return {id:i.id,label:request?`${request.brand} ${request.model} · ${i.id.slice(0,8)}`:`Intervention ${i.id.slice(0,8)}`};})}/>}
      {data.profile?.verified&&<DeferredWorkspacePanel title="Planification des rendez-vous"><AppointmentPlanner interventionIds={data.interventions.filter(i=>['assigned','accepted','in_progress'].includes(i.status)).map(i=>i.id)}/></DeferredWorkspacePanel>}
      {data.profile?.verified&&<DeferredWorkspacePanel title="Suivi des délais et SLA"><InterventionSlaDashboard interventions={data.interventions.map(i=>{const request=requestsById.get(i.request_id);return {id:i.id,status:i.status,created_at:i.created_at,events:(historyByIntervention.get(i.id)??[]).map(event=>({status:event.status,created_at:event.created_at})),clientName:request?.full_name??'',clientEmail:request?.email??'',device:request?`${request.brand} ${request.model}`:''};})} quotes={quotes}/></DeferredWorkspacePanel>}
      {data.profile?.verified&&<section aria-labelledby="professional-performance-title" className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-3"><h2 id="professional-performance-title" className="text-xl font-semibold">{t('work.performance')}</h2><Button type="button" variant="outline" size="sm" onClick={exportActivity}><Download className="mr-2 size-4"/>Exporter l’activité CSV</Button></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"><Metric label={t('work.metricTotal')} value={performance.total}/><Metric label={t('work.metricActive')} value={performance.active}/><Metric label={t('work.metricCompleted')} value={performance.completed}/><Metric label={t('work.metricDeclined')} value={performance.declined}/><Metric label={t('work.metricMonth')} value={performance.thisMonth}/></div><p className="text-sm text-muted-foreground">{t('work.completionRate')}: {performance.completionRate}%</p><h3 className="pt-2 font-semibold">Indicateurs des devis et paiements</h3><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"><Metric label="Devis envoyés" value={quotePerformance.sent}/><Metric label="Acceptation des devis" value={`${quotePerformance.acceptanceRate}%`}/><Metric label="Devis refusés" value={quotePerformance.declined}/><Metric label="Montant payé confirmé" value={money(quotePerformance.paidRevenueCents)}/><Metric label="Devis en attente" value={quotePerformance.pendingCount}/></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><Metric label="Montant total proposé" value={money(quotePerformance.totalQuotedCents)}/><Metric label="Montant des devis acceptés" value={money(quotePerformance.acceptedAmountCents)}/><Metric label="Valeur moyenne d’un devis" value={money(quotePerformance.averageQuoteCents)}/></div><p className="text-xs text-muted-foreground">Les indicateurs sont calculés uniquement sur les devis des interventions de cet espace. Le montant payé confirmé ne compte que les paiements explicitement confirmés.</p><h3 className="pt-3 font-semibold">Tendances opérationnelles</h3><div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><Metric label="Interventions terminées" value={operationalInsights.completed}/><Metric label="Interventions actives" value={operationalInsights.active}/><Metric label="Catégories suivies" value={operationalInsights.categoriesCount}/></div><div className="grid gap-4 md:grid-cols-2"><div className="rounded-xl border p-4"><h4 className="mb-3 font-medium">Demandes par catégorie</h4>{operationalInsights.categories.length? <ol className="space-y-2">{operationalInsights.categories.map(item=><li key={item.label} className="flex items-center justify-between gap-3 text-sm"><span className="truncate">{item.label}</span><span className="font-semibold tabular-nums">{item.count}</span></li>)}</ol>:<p className="text-sm text-muted-foreground">Pas encore assez de données catégorisées.</p>}</div><div className="rounded-xl border p-4"><h4 className="mb-3 font-medium">Appareils les plus fréquents</h4>{operationalInsights.devices.length?<ol className="space-y-2">{operationalInsights.devices.map(item=><li key={item.label} className="flex items-center justify-between gap-3 text-sm"><span className="truncate">{item.label}</span><span className="font-semibold tabular-nums">{item.count}</span></li>)}</ol>:<p className="text-sm text-muted-foreground">Pas encore assez de données sur les appareils.</p>}</div></div><div className="rounded-xl border p-4"><h4 className="mb-3 font-medium">Volume des nouvelles interventions · 6 derniers mois</h4><div className="grid grid-cols-6 gap-2">{operationalInsights.monthly.map(month=><div key={month.key} className="min-w-0 text-center"><div className="flex h-20 items-end justify-center rounded-md bg-muted"><div role="img" aria-label={`${month.count} intervention(s)`} className="w-full rounded-t-sm bg-primary" style={{height:`${month.count?Math.max(8,month.count/Math.max(1,...operationalInsights.monthly.map(item=>item.count))*100):0}%`}}/></div><p className="mt-2 truncate text-[11px] text-muted-foreground">{month.label}</p><p className="text-xs font-semibold tabular-nums">{month.count}</p></div>)}</div></div><p className="text-xs text-muted-foreground">Ces tendances sont calculées à partir des interventions et demandes associées à cet espace professionnel. Elles décrivent l’activité observée et ne prédisent pas les pannes futures.</p></section>}
      <div><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-semibold">{t('work.interventions')}</h2><p className="text-xs text-muted-foreground">{filteredInterventions.length} / {data.interventions.length} intervention(s)</p></div><label className="w-full max-w-sm text-sm">Recherche instantanée<Input type="search" value={interventionSearch} onChange={event=>setInterventionSearch(event.target.value)} placeholder="Client, appareil, panne, ville, référence…" aria-label="Rechercher une intervention"/></label></div>{!data.interventions.length&&<p className="text-muted-foreground">{t('work.empty')}</p>}{data.interventions.length>0&&!filteredInterventions.length&&<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Aucune intervention ne correspond à cette recherche.</p>}
        {filteredInterventions.map(i=>{const request=requestsById.get(i.request_id);return <article id={`intervention-${i.id}`} key={i.id} className="scroll-mt-24 border-b py-6 space-y-3">
          <div className="flex flex-wrap justify-between gap-3"><h3 className="font-semibold">{request?`${request.brand} ${request.model}`:i.request_id.slice(0,8)}</h3><span className="text-primary">{t(`work.${i.status as 'assigned'|'accepted'|'declined'|'in_progress'|'completed'}`)}</span></div>
          {request&&<><p>{request.issue} · {request.city}</p><p className="text-muted-foreground">{request.description}</p><p>{request.full_name} · <a className="text-primary" href={`mailto:${request.email}`}>{request.email}</a> · {request.phone}</p></>}
          {data.profile?.verified&&['assigned','accepted','in_progress'].includes(i.status)&&<><LazyModuleBoundary moduleName="Assistant de diagnostic"><Suspense fallback={null}><DiagnosticAssistant interventionId={i.id}/></Suspense></LazyModuleBoundary><ClientExplanation interventionId={i.id} email={request?.email}/><ClientReply interventionId={i.id} email={request?.email}/><PartnerQualitySubmission interventionId={i.id} requestId={i.request_id} partnerId={data.profile.id} partnerName={data.profile.company} device={[request?.brand,request?.model,request?.city].filter(Boolean).join(' · ')}/><LazyModuleBoundary moduleName="Messagerie d’intervention"><Suspense fallback={null}><InterventionCommunication interventionId={i.id}/></Suspense></LazyModuleBoundary></>}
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
      <ClientActivityNotifications quotes={data.clientQuotes} interventions={data.clientInterventions} history={data.history}/>
      <section aria-labelledby="client-dashboard-title" className="rounded-xl border bg-card p-4 sm:p-5 space-y-4">
        <div><h2 id="client-dashboard-title" className="text-xl font-semibold">Mon tableau de bord</h2><p className="mt-1 text-sm text-muted-foreground">Une vue d’ensemble de vos demandes, réparations, devis et paiements.</p></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Metric label="Demandes" value={clientRequestSummary.total}/><Metric label="Réparations actives" value={clientActiveInterventions}/><Metric label="Devis à examiner" value={clientQuoteSummary.awaitingResponse}/><Metric label="Paiements confirmés" value={clientQuoteSummary.paid}/></div>
        <div className="rounded-lg border border-primary/25 bg-primary/[0.04] p-4"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Votre prochaine action</p><h3 className="mt-1 font-semibold">{clientDashboardAction.title}</h3><p className="mt-1 text-sm text-muted-foreground">{clientDashboardAction.detail}</p><a className="mt-3 inline-flex min-h-10 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90" href={clientDashboardAction.href}>{clientDashboardAction.label}</a></div>
        <nav aria-label="Accès rapide à mon espace client" className="flex flex-wrap gap-2"><a className="rounded-md border px-3 py-2 text-sm hover:bg-accent" href="#client-requests">Mes demandes</a><a className="rounded-md border px-3 py-2 text-sm hover:bg-accent" href="#client-interventions">Mes interventions</a><a className="rounded-md border px-3 py-2 text-sm hover:bg-accent" href="#client-quotes">Mes devis et paiements</a></nav>
      </section>
      <div id="client-requests" className="scroll-mt-24"><h2 className="mb-3 text-xl font-semibold">Mes demandes de réparation</h2>{!data.clientRequests.length?<p className="text-muted-foreground">Aucune demande liée à votre compte pour le moment. Utilisez la même adresse e-mail vérifiée que celle de votre demande.</p>:<><div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3"><Metric label="Demandes" value={clientRequestSummary.total}/><Metric label="En cours" value={clientRequestSummary.active}/><Metric label="Terminées" value={clientRequestSummary.completed}/></div><label className="mb-4 block space-y-2"><span className="text-sm font-medium">Rechercher dans mes demandes</span><Input type="search" value={clientRequestSearch} onChange={event=>setClientRequestSearch(event.target.value)} placeholder="Appareil, catégorie, problème ou référence…" aria-label="Rechercher dans mes demandes de réparation"/></label>{filteredClientRequestViews.length===0?<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Aucune demande ne correspond à « {clientRequestSearch} ». Essaie un autre appareil ou une autre référence.</p>:<p className="mb-3 text-xs text-muted-foreground">{filteredClientRequestViews.length} demande(s) affichée(s), triées de la plus récente à la plus ancienne.</p>}<div className="grid gap-3 sm:grid-cols-2">{filteredClientRequestViews.map(({request:r,progress})=><article key={r.id} className="rounded-xl border p-4 space-y-3"><div className="flex flex-wrap items-start justify-between gap-2"><h3 className="font-semibold">{r.brand} {r.model}</h3><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{statusLabel(progress.status)}</span></div><p className="text-sm text-muted-foreground">{r.category} · {r.issue}</p><p className="text-sm">{r.description}</p><p className="text-xs text-muted-foreground">{r.city} · {new Date(r.created_at).toLocaleDateString(locale)} · Réf. {r.id.slice(0,8)}</p><div className="border-t pt-3"><h4 className="mb-2 text-sm font-semibold">Progression de la réparation</h4>{progress.status==='declined'?<p className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">La prise en charge proposée a été refusée. Vous pouvez consulter l’historique ci-dessous.</p>:<ProgressSteps status={progress.status} statusLabel={statusLabel}/>}<ClientProgressGuide status={progress.status}/><h4 className="mb-2 mt-4 text-sm font-semibold">Historique des mises à jour</h4><ol className="space-y-2">{progress.events.map((event,index)=><li key={`${event.at}-${event.status}-${index}`} className="flex gap-2 text-sm"><span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"/><span><span className="font-medium">{statusLabel(event.status)}</span><span className="block text-xs text-muted-foreground">{new Date(event.at).toLocaleString(locale)}</span></span></li>)}</ol><p className="mt-2 text-xs text-muted-foreground">Dernière mise à jour : {progress.events.length ? new Date(progress.events[progress.events.length-1]!.at).toLocaleString(locale) : '—'}. Le suivi se rafraîchit automatiquement lorsque les données du compte sont actualisées.</p></div>{progress.status==='completed'&&<ClientFeedback requestId={r.id} device={`${r.brand} ${r.model}`} eligibleRequestIds={clientRequestIds} repairerId={clientInterventionsByRequest.get(r.id)?.find(intervention=>intervention.status==='completed')?.repairer_id}/>}</article>)}</div></>}</div>
      <div id="client-interventions" className="scroll-mt-24"><h2 className="mb-3 text-xl font-semibold">Mes échanges avec les réparateurs</h2>{!data.clientInterventions.length?<p className="text-muted-foreground">Aucun réparateur n’a encore été affecté à vos demandes.</p>:data.clientInterventions.map(i=><article key={i.id} className="space-y-3 rounded-xl border p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">Intervention {i.id.slice(0,8)}</h3><span className="text-sm text-primary">{t(`work.${i.status as 'assigned'|'accepted'|'declined'|'in_progress'|'completed'}`)}</span></div>{['assigned','accepted','in_progress'].includes(i.status)?<><InterventionCommunication interventionId={i.id}/><ClientAppointmentBooking interventionId={i.id}/></>:<p className="text-sm text-muted-foreground">Cette intervention est clôturée. La messagerie, les rendez-vous et la visioconférence ne sont plus disponibles.</p>}</article>)}</div>
    </section>}
    <div id={client ? 'client-quotes' : undefined} className={client ? 'scroll-mt-24' : undefined}><h2 className="text-xl font-semibold mb-4">{t('work.quotes')}</h2>{client&&quotes.length>0&&<div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5"><Metric label="À examiner" value={clientQuoteSummary.awaitingResponse}/><Metric label="Expirés" value={clientQuoteSummary.expired}/><Metric label="Paiement à effectuer" value={clientQuoteSummary.paymentDue}/><Metric label="Payés" value={clientQuoteSummary.paid}/><Metric label="Refusés" value={clientQuoteSummary.declined}/></div>}{!quotes.length&&<p className="text-muted-foreground">{t('work.quoteEmpty')}</p>}{quotes.map(q=>{const payment=paymentsByQuote.get(q.id);const state=clientQuoteState(q,payment);const stateLabel=state==='awaiting_response'?'À examiner':state==='expired'?t('work.expired'):state==='declined'?t('work.declined'):state==='accepted_payment_due'?'Accepté · paiement à effectuer':state==='paid'?'Paiement confirmé':t(`work.${q.status as 'sent'|'accepted'|'declined'}`);const validDate=new Date(q.valid_until);return <article key={q.id} className="border-b py-5 space-y-3"><div className="flex justify-between flex-wrap gap-3"><h3 className="font-semibold">{q.id.slice(0,8)} · {money(q.amount_cents)}</h3><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium">{client?stateLabel:(q.status==='sent'&&!canRespondToQuote(q.status,q.valid_until)?t('work.expired'):t(`work.${q.status as 'sent'|'accepted'|'declined'}`))}</span></div><p>{q.description}</p><p className="text-sm text-muted-foreground">{t('work.validity')} {Number.isFinite(validDate.getTime())?validDate.toLocaleString(locale):'Date indisponible'}</p>{client&&payment?.status==='paid'&&<p className="text-sm font-semibold text-primary">Paiement confirmé · {payment.paid_at?new Date(payment.paid_at).toLocaleString(locale):''}</p>}{client&&payment?.status==='pending'&&<p className="text-sm text-muted-foreground">Paiement en attente de confirmation.</p>}{client&&state==='awaiting_response'&&canRespondToQuote(q.status,q.valid_until)&&<div className="flex gap-3"><Button disabled={busy} onClick={()=>act(()=>respond({data:{id:q.id,version:q.version,status:'accepted'}}))}>{t('work.accept')}</Button><Button disabled={busy} variant="outline" onClick={()=>act(()=>respond({data:{id:q.id,version:q.version,status:'declined'}}))}>{t('work.decline')}</Button></div>}{client&&state==='accepted_payment_due'&&<LazyModuleBoundary moduleName="Paiement du devis"><Suspense fallback={null}><QuotePaymentButton quoteId={q.id}/></Suspense></LazyModuleBoundary>}</article>})}</div>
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
