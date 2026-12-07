import { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Clock3, MessageSquareWarning, ShieldCheck } from 'lucide-react';
import { CUSTOMER_FEEDBACK_STORAGE_KEY, parseCustomerFeedback } from '@/lib/customer-loyalty';
import { summarizePartnerPerformance } from '@/lib/partner-performance';

type Props = {
  profiles: { id: string; company: string }[];
  interventions: { id: string; repairer_id: string; status: string; created_at: string }[];
  history: { intervention_id: string; status: string; created_at: string }[];
};

export function PartnerPerformanceMonitor({ profiles, interventions, history }: Props) {
  const [reviews, setReviews] = useState<ReturnType<typeof parseCustomerFeedback>>([]);
  useEffect(() => {
    try { setReviews(parseCustomerFeedback(window.localStorage.getItem(CUSTOMER_FEEDBACK_STORAGE_KEY))); }
    catch { setReviews([]); }
  }, []);
  const summary = useMemo(() => summarizePartnerPerformance({ profiles, interventions, history, reviews }), [profiles, interventions, history, reviews]);
  return <section className="space-y-5 rounded-xl border p-4 md:p-6" aria-labelledby="partner-performance-title">
    <div className="flex items-center gap-3"><Activity className="h-6 w-6"/><div><h2 id="partner-performance-title" className="text-xl font-semibold">Surveillance continue des partenaires</h2><p className="text-sm text-muted-foreground">Indicateurs opérationnels sur les 90 derniers jours</p></div></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <div className="rounded-lg border p-3"><p className="text-sm text-muted-foreground">Interventions attribuées</p><p className="text-2xl font-bold">{summary.totals.assigned}</p></div>
      <div className="rounded-lg border p-3"><p className="text-sm text-muted-foreground">Terminées</p><p className="text-2xl font-bold">{summary.totals.completed}</p></div>
      <div className="rounded-lg border p-3"><p className="text-sm text-muted-foreground">Refusées</p><p className="text-2xl font-bold">{summary.totals.declined}</p></div>
      <div className="rounded-lg border p-3"><p className="text-sm text-muted-foreground">Partenaires à examiner</p><p className="text-2xl font-bold">{summary.totals.alerts}</p></div>
    </div>
    <p className="flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0"/>Les alertes sont des signaux de pilotage, pas des sanctions ni une preuve de mauvaise qualité. Les taux ne sont signalés qu'à partir d'un échantillon minimal.</p>
    <div className="space-y-3">{summary.partners.map(row => <article key={row.partnerId} className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold">{row.company}</h3><p className="text-xs text-muted-foreground">{row.assigned} intervention(s) attribuée(s) sur 90 jours</p></div><span className={`rounded-full border px-3 py-1 text-xs font-medium ${row.level === 'attention' ? 'border-amber-600 text-amber-700' : 'border-emerald-600 text-emerald-700'}`}>{row.level === 'attention' ? 'À examiner' : 'Aucun signal détecté'}</span></div>
      <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4"><p><span className="block text-muted-foreground">Clôture positive</span><strong>{row.completionRate === null ? 'Données insuffisantes' : `${row.completionRate} %`}</strong></p><p><span className="block text-muted-foreground">Taux de refus</span><strong>{row.declineRate === null ? '—' : `${row.declineRate} %`}</strong></p><p><span className="block text-muted-foreground">Délai moyen documenté</span><strong>{row.averageCompletionHours === null ? 'Non calculable' : `${row.averageCompletionHours} h`}</strong></p><p><span className="block text-muted-foreground">Avis importés</span><strong>{row.averageRating === null ? 'Aucun' : `${row.averageRating}/5 (${row.reviews})`}</strong></p></div>
      {row.alerts.length > 0 && <ul className="space-y-1 text-sm">{row.alerts.map(alert => <li key={alert} className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-600"/>{alert}</li>)}</ul>}
      {row.alerts.length === 0 && <p className="flex items-center gap-2 text-xs text-muted-foreground"><CheckCircle2 className="h-4 w-4"/>Aucun seuil d'alerte atteint avec les données disponibles.</p>}
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock3 className="h-3.5 w-3.5"/>{row.active} en cours</span><span className="flex items-center gap-1"><MessageSquareWarning className="h-3.5 w-3.5"/>{row.negativeReviews} avis négatif(s) importé(s)</span><span>{row.timedCompletions} délai(s) calculable(s)</span></p>
    </article>)}</div>
    <p className="text-xs text-muted-foreground">Limites : seuls les statuts et historiques disponibles dans RepairNow sont analysés. Les avis proviennent du stockage local de cet administrateur et ne sont pas synchronisés. Une absence d'alerte ne garantit pas la qualité d'un partenaire.</p>
  </section>;
}
