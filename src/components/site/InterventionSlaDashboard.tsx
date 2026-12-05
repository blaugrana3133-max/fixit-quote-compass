import { useMemo, useState } from 'react';
import { AlertTriangle, BellRing, Clock3, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildInterventionSlaDashboard, formatSlaDuration, type SlaEvent } from '@/lib/intervention-sla';
import { useVisibleInterval } from '@/hooks/use-visible-interval';
import { buildQuoteFollowUpQueue, quoteFollowUpBody, quoteFollowUpSubject, type FollowUpQuote } from '@/lib/automation-rules';

type Intervention = {
  id: string;
  status: string;
  created_at: string;
  events: SlaEvent[];
  clientName: string;
  clientEmail: string;
  device: string;
};
type Quote = FollowUpQuote & { amount_cents?: number };

const statusLabels: Record<string, string> = {
  assigned: 'Attribuée · en attente de prise en charge',
  accepted: 'Acceptée · en attente de démarrage',
  in_progress: 'Réparation en cours',
};

export function InterventionSlaDashboard({ interventions, quotes = [] }: { interventions: Intervention[]; quotes?: Quote[] }) {
  const [now, setNow] = useState(Date.now());
  useVisibleInterval(() => setNow(Date.now()), 60_000);

  const dashboard = useMemo(() => buildInterventionSlaDashboard(interventions, now), [interventions, now]);
  const detailsById = useMemo(() => new Map(interventions.map(item => [item.id, item])), [interventions]);
  const quoteQueue = useMemo(() => buildQuoteFollowUpQueue(quotes, now), [quotes, now]);

  function prepareReminder(item: typeof dashboard.attention[number]) {
    const details = detailsById.get(item.id);
    if (!details?.clientEmail) return;
    const subject = `Point sur votre réparation ${details.device || item.id.slice(0, 8)}`;
    const body = `Bonjour ${details.clientName || ''},\n\nNous revenons vers vous concernant votre appareil (${details.device || 'votre appareil'}). Votre dossier est toujours au statut : ${statusLabels[item.status]}.\n\nNous vous tiendrons informé(e) de la prochaine étape dès que possible.\n\nCordialement,\n${'Votre réparateur RepairNow'}`;
    window.location.href = `mailto:${encodeURIComponent(details.clientEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function prepareQuoteReminder(quote: Quote) {
    const details = detailsById.get(quote.intervention_id);
    if (!details?.clientEmail || quoteQueue.items.find(item => item.id === quote.id)?.kind !== 'expires_soon') return;
    const subject = quoteFollowUpSubject(details.device);
    const body = quoteFollowUpBody(details.clientName, details.device, quote.valid_until);
    window.location.href = `mailto:${encodeURIComponent(details.clientEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return <section className="space-y-4 rounded-xl border p-5" aria-labelledby="intervention-sla-title">
    <div className="flex items-center gap-2"><Clock3 className="size-5 text-primary"/><div><h2 id="intervention-sla-title" className="font-semibold">Délais et relances des interventions</h2><p className="text-xs text-muted-foreground">Suivi calculé à partir de l’historique des statuts du compte</p></div></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Interventions actives</p><p className="mt-1 text-2xl font-semibold tabular-nums">{dashboard.activeCount}</p></div>
      <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">À relancer</p><p className="mt-1 text-2xl font-semibold tabular-nums">{dashboard.overdueCount}</p></div>
      <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Durée moyenne jusqu’à clôture</p><p className="mt-1 text-lg font-semibold tabular-nums">{dashboard.averageCompletionHours === null ? '—' : formatSlaDuration(dashboard.averageCompletionHours)}</p></div>
      <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Dossiers clôturés mesurés</p><p className="mt-1 text-2xl font-semibold tabular-nums">{dashboard.completedSampleCount}</p></div>
    </div>
    <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
      Seuils internes d’attention : 24 h après attribution, 48 h après acceptation et 72 h après démarrage. Ce sont des repères de suivi, pas des délais contractuels ou des promesses faites au client. Les durées de clôture sont calculées uniquement lorsque les dates nécessaires existent dans l’historique.
    </div>
    {dashboard.attention.length === 0 ? <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Aucune intervention active à surveiller.</p> : <div className="space-y-2">
      <h3 className="flex items-center gap-2 text-sm font-semibold"><BellRing className="size-4"/>Dossiers à surveiller</h3>
      {dashboard.attention.map(item => {
        const details = detailsById.get(item.id);
        return <article key={item.id} className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">{item.overdue && <AlertTriangle className="size-4 text-destructive"/>}<span className="font-medium">{details?.device || `Intervention ${item.id.slice(0, 8)}`}</span><span className={`rounded-full px-2 py-1 text-xs ${item.overdue ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'}`}>{item.overdue ? 'Relance conseillée' : 'Dans le seuil'}</span></div>
            <p className="text-sm text-muted-foreground">{statusLabels[item.status]} · {formatSlaDuration(item.elapsedHours)} dans ce statut (repère : {item.attentionAfterHours} h)</p>
            <p className="text-xs text-muted-foreground">Depuis le {new Date(item.since).toLocaleString('fr-FR')} · Réf. {item.id.slice(0, 8)}</p>
          </div>
          {details?.clientEmail && <Button type="button" size="sm" variant="outline" onClick={() => prepareReminder(item)}><Mail className="mr-2 size-4"/>Préparer une relance</Button>}
        </article>;
      })}
    </div>}
    <div className="space-y-3 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><h3 className="font-semibold">Relances de devis assistées</h3><p className="text-xs text-muted-foreground">Détection des devis envoyés arrivant à expiration sous 48 h ou déjà expirés.</p></div>
        <div className="flex gap-2 text-xs"><span className="rounded-full bg-amber-500/10 px-2 py-1">{quoteQueue.expiringSoonCount} bientôt expirés</span><span className="rounded-full bg-muted px-2 py-1">{quoteQueue.expiredCount} expirés</span></div>
      </div>
      {quoteQueue.items.length === 0 ? <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">Aucun devis envoyé ne nécessite actuellement de suivi.</p> : <div className="space-y-2">
        {quoteQueue.items.map(item => {
          const quote = quotes.find(candidate => candidate.id === item.id);
          const details = detailsById.get(item.interventionId);
          return <article key={item.id} className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1"><p className="text-sm font-medium">{details?.device || `Devis ${item.id.slice(0, 8)}`}</p><p className="text-xs text-muted-foreground">{item.kind === 'expired' ? 'Devis expiré · renouvellement à examiner' : `Expiration dans ${formatSlaDuration(item.hoursRemaining)}`} · échéance {new Date(item.validUntil).toLocaleString('fr-FR')}</p></div>
            {item.kind === 'expires_soon' && quote && details?.clientEmail && <Button type="button" size="sm" variant="outline" onClick={() => prepareQuoteReminder(quote)}> <Mail className="mr-2 size-4"/>Préparer la relance</Button>}
          </article>;
        })}
      </div>}
      {quoteQueue.invalidDates > 0 && <p role="status" className="text-xs text-amber-700">{quoteQueue.invalidDates} devis ignoré(s) : date d’expiration invalide.</p>}
    </div>
    {dashboard.invalidDates > 0 && <p role="status" className="text-xs text-amber-700">{dashboard.invalidDates} intervention(s) active(s) ignorée(s) : date de début absente, invalide ou située dans le futur.</p>}
    <p className="text-xs text-muted-foreground">Les relances ouvrent votre application e-mail avec un brouillon non envoyé. Vérifiez le destinataire et le contenu avant envoi. Les devis expirés ne sont jamais relancés automatiquement et aucun statut ni paiement n’est modifié.</p>
  </section>;
}
