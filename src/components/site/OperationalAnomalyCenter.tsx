import { useMemo, useState } from 'react';
import { Activity, Clock3, Filter, ShieldCheck, ArrowRightCircle, ClipboardList, Copy, Check } from 'lucide-react';
import { detectOperationalAnomalies } from '@/lib/operational-anomalies';
import { buildOperationalReport } from '@/lib/operational-report';

type Props = {
  interventions: { id: string; repairer_id: string; status: string; created_at: string }[];
  history: { intervention_id: string; status: string; created_at: string }[];
  profiles: { id: string; company: string; verified?: boolean }[];
};

export function OperationalAnomalyCenter({ interventions, history, profiles }: Props) {
  const [filter, setFilter] = useState<'all' | 'high' | 'medium'>('all');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const anomalies = useMemo(() => detectOperationalAnomalies({ interventions, history, profiles }), [interventions, history, profiles]);
  const visible = anomalies.filter(item => filter === 'all' || item.severity === filter);
  const high = anomalies.filter(item => item.severity === 'high').length;
  const partners = new Set(anomalies.map(item => item.partnerId)).size;
  const report = () => buildOperationalReport(visible);
  const copyReport = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(report());
      } else {
        const field = document.createElement('textarea');
        field.value = report();
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('Copie indisponible');
      }
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
  };
  const recommendation = (code: typeof anomalies[number]['code']) => {
    switch (code) {
      case 'stale_assigned': return 'Contacter le partenaire pour confirmer la prise en charge ou réattribuer le dossier si nécessaire.';
      case 'stale_accepted': return 'Demander une date de démarrage et vérifier que les prochaines étapes sont planifiées.';
      case 'stale_progress': return 'Demander un point d’avancement, identifier le blocage et convenir d’une prochaine échéance.';
      case 'status_churn': return 'Relire l’historique avec le partenaire et clarifier le statut réel communiqué au client.';
      case 'partner_backlog': return 'Examiner la capacité du partenaire et répartir les dossiers après vérification humaine.';
    }
  };
  return <section className="space-y-4 rounded-xl border p-4 md:p-6" aria-labelledby="operational-anomaly-title">
    <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-start gap-3"><Activity className="mt-1 size-5 text-primary"/><div><h2 id="operational-anomaly-title" className="text-xl font-semibold">Centre d’alertes opérationnelles</h2><p className="text-sm text-muted-foreground">Détection déterministe des retards, blocages et historiques atypiques à partir des données existantes.</p></div></div><label className="flex items-center gap-2 text-sm"><Filter className="size-4"/><span className="sr-only">Filtrer les alertes</span><select className="h-9 rounded-md border bg-background px-2" value={filter} onChange={event => setFilter(event.target.value as typeof filter)}><option value="all">Toutes</option><option value="high">Priorité élevée</option><option value="medium">À surveiller</option></select></label></div>
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-3"><div className="mb-2 flex items-center gap-2 font-semibold"><ClipboardList className="size-4"/>Plan d’action recommandé</div><p className="text-sm text-muted-foreground">Traiter d’abord les alertes de priorité élevée, puis vérifier les signaux à surveiller. Chaque alerte propose une prochaine étape ; aucune action n’est exécutée automatiquement.</p><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs"><span>{high} action(s) prioritaire(s)</span><span>{anomalies.length - high} vérification(s) complémentaire(s)</span></div></div>
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"><div><p className="text-sm font-medium">Rapport des alertes</p><p className="text-xs text-muted-foreground">Copier un compte rendu des alertes actuellement affichées, avec leurs prochaines étapes.</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => void copyReport()} className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium hover:bg-muted"><Copy className="size-4"/>{copyState === 'copied' ? 'Rapport copié' : 'Copier le rapport'}</button>{copyState === 'copied' && <Check className="size-4 text-primary" aria-hidden="true"/>}</div>{copyState !== 'idle' && <p className="w-full text-xs" role="status">{copyState === 'copied' ? 'Le rapport est prêt à être collé dans votre compte rendu.' : 'La copie a échoué. Vérifiez les autorisations du navigateur puis réessayez.'}</p>}</div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Alertes ouvertes calculées</p><p className="text-2xl font-bold tabular-nums">{anomalies.length}</p></div><div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Priorité élevée</p><p className="text-2xl font-bold tabular-nums">{high}</p></div><div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Partenaires concernés</p><p className="text-2xl font-bold tabular-nums">{partners}</p></div><div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Interventions actives</p><p className="text-2xl font-bold tabular-nums">{interventions.filter(row => ['assigned','accepted','in_progress'].includes(row.status)).length}</p></div></div>
    {visible.length ? <div className="space-y-2">{visible.map(item => <article key={item.id} className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${item.severity === 'high' ? 'border-destructive/50 text-destructive' : 'border-amber-600/50 text-amber-700'}`}>{item.severity === 'high' ? 'Priorité élevée' : 'À surveiller'}</span><h3 className="font-semibold">{item.title}</h3></div><p className="mt-1 text-sm">{item.partner}</p><p className="text-sm text-muted-foreground">{item.detail}</p><p className="mt-2 flex items-start gap-2 rounded-md bg-muted/60 p-2 text-sm"><ArrowRightCircle className="mt-0.5 size-4 shrink-0 text-primary"/><span><strong>Prochaine étape :</strong> {recommendation(item.code)}</span></p></div><div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground"><Clock3 className="size-4"/>#{item.interventionId.slice(0,8)}</div></article>)}</div> : <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">{anomalies.length ? 'Aucune alerte dans ce filtre.' : 'Aucun signal ne dépasse actuellement les seuils de surveillance.'}</p>}
    <p className="flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0"/>Seuils internes indicatifs : affectation 24 h, acceptation 48 h, intervention en cours 72 h ; portefeuille partenaire à partir de 3 dossiers actifs dont le plus ancien dépasse 7 jours ; 6 changements de statut en 14 jours. Ces signaux ne constituent ni une sanction ni une preuve de faute. Ils ne remplacent pas la vérification humaine.</p>
  </section>;
}
