import { BellRing, FileText, Wrench, CheckCircle2 } from 'lucide-react';

type ClientQuote = {
  id: string;
  intervention_id: string;
  created_at: string;
  amount_cents: number;
};
type ClientIntervention = {
  id: string;
  status: string;
  created_at: string;
};
type ClientHistory = {
  id: string;
  intervention_id: string;
  status: string;
  created_at: string;
};
type Activity = {
  id: string;
  at: string;
  title: string;
  description: string;
  kind: 'quote' | 'progress' | 'complete';
};

const statusCopy: Record<string, string> = {
  assigned: 'Un réparateur a été affecté à votre demande.',
  accepted: 'Le réparateur a accepté la prise en charge.',
  declined: 'Le réparateur ne peut pas prendre en charge cette intervention.',
  in_progress: 'La réparation est maintenant en cours.',
  completed: 'Votre intervention est indiquée comme terminée.',
};

function buildActivities(quotes: ClientQuote[], interventions: ClientIntervention[], history: ClientHistory[]): Activity[] {
  const events: Activity[] = [];
  for (const quote of quotes) {
    events.push({
      id: `quote:${quote.id}`,
      at: quote.created_at,
      title: 'Nouveau devis reçu',
      description: `Un devis est disponible pour votre intervention (${(quote.amount_cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}).`,
      kind: 'quote',
    });
  }
  const interventionIds = new Set(interventions.map(item => item.id));
  for (const event of history) {
    if (!interventionIds.has(event.intervention_id)) continue;
    const description = statusCopy[event.status];
    if (!description) continue;
    events.push({
      id: `history:${event.id}`,
      at: event.created_at,
      title: event.status === 'completed' ? 'Intervention terminée' : 'Mise à jour de votre réparation',
      description,
      kind: event.status === 'completed' ? 'complete' : 'progress',
    });
  }
  return events
    .filter(event => Number.isFinite(new Date(event.at).getTime()))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 12);
}

export function ClientActivityNotifications({
  quotes,
  interventions,
  history,
}: {
  quotes: ClientQuote[];
  interventions: ClientIntervention[];
  history: ClientHistory[];
}) {
  const activities = buildActivities(quotes, interventions, history);
  return (
    <section className="space-y-3 rounded-xl border p-4" aria-labelledby="client-activity-title">
      <h2 id="client-activity-title" className="flex items-center gap-2 text-xl font-semibold">
        <BellRing className="text-primary" aria-hidden="true" />
        Actualités de vos réparations
        {activities.length > 0 && <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">{activities.length}</span>}
      </h2>
      {!activities.length ? (
        <p className="text-sm text-muted-foreground">Aucune nouvelle mise à jour pour le moment. Vos actualités apparaîtront ici.</p>
      ) : (
        <ol className="divide-y">
          {activities.map(activity => (
            <li key={activity.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
              <span className="mt-0.5 rounded-full bg-muted p-2" aria-hidden="true">
                {activity.kind === 'quote' ? <FileText className="size-4" /> : activity.kind === 'complete' ? <CheckCircle2 className="size-4" /> : <Wrench className="size-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{activity.title}</p>
                <p className="text-sm text-muted-foreground">{activity.description}</p>
                <time className="mt-1 block text-xs text-muted-foreground" dateTime={activity.at}>{new Date(activity.at).toLocaleString('fr-FR')}</time>
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="text-xs text-muted-foreground">Cette liste se met à jour lorsque votre espace client actualise les données. Elle ne remplace pas les e-mails, SMS ou notifications push.</p>
    </section>
  );
}
