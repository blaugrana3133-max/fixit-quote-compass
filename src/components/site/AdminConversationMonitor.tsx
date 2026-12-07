import { useMemo } from 'react';
import { AlertCircle, AlertTriangle, Clock3, Eye } from 'lucide-react';
import { buildConversationAlerts } from '@/lib/admin-conversation-monitor';
import { Button } from '@/components/ui/button';

type Props = {
  conversations: Parameters<typeof buildConversationAlerts>[0];
  onOpen: (interventionId: string) => void;
};

const levelText = { warning: 'À surveiller', urgent: 'Urgent', critical: 'Critique' } as const;
const levelClass = {
  warning: 'border-amber-500/30 bg-amber-500/5',
  urgent: 'border-orange-500/40 bg-orange-500/5',
  critical: 'border-destructive/40 bg-destructive/5',
} as const;

export function AdminConversationMonitor({ conversations, onOpen }: Props) {
  const alerts = useMemo(() => buildConversationAlerts(conversations), [conversations]);
  const counts = useMemo(() => ({
    warning: alerts.filter(item => item.level === 'warning').length,
    urgent: alerts.filter(item => item.level === 'urgent').length,
    critical: alerts.filter(item => item.level === 'critical').length,
  }), [alerts]);

  return (
    <section className="space-y-3 rounded-xl border p-4" aria-labelledby="conversation-monitor-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 id="conversation-monitor-title" className="flex items-center gap-2 font-semibold"><Eye className="size-5 text-primary"/> Surveillance des conversations</h3>
          <p className="mt-1 text-xs text-muted-foreground">Détection des dossiers actifs sans nouveau message depuis au moins 24 heures.</p>
        </div>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{alerts.length} dossier(s) à surveiller</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg border border-amber-500/30 p-2"><p className="flex items-center gap-1 text-xs text-muted-foreground"><Clock3 className="size-3"/> 24–47 h</p><p className="mt-1 text-xl font-semibold tabular-nums">{counts.warning}</p></div>
        <div className="rounded-lg border border-orange-500/30 p-2"><p className="flex items-center gap-1 text-xs text-muted-foreground"><AlertTriangle className="size-3"/> 48–71 h</p><p className="mt-1 text-xl font-semibold tabular-nums">{counts.urgent}</p></div>
        <div className="rounded-lg border border-destructive/30 p-2"><p className="flex items-center gap-1 text-xs text-muted-foreground"><AlertCircle className="size-3"/> 72 h +</p><p className="mt-1 text-xl font-semibold tabular-nums">{counts.critical}</p></div>
      </div>
      {!alerts.length ? <p className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">Aucun dossier actif ne dépasse actuellement le seuil de 24 heures sans message.</p> : (
        <ul className="max-h-80 space-y-2 overflow-y-auto">
          {alerts.slice(0, 20).map(alert => (
            <li key={alert.interventionId} className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 ${levelClass[alert.level]}`}>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{levelText[alert.level]} · {alert.ageHours} h sans message</p>
                <p className="text-xs text-muted-foreground">Réponse attendue : {alert.waitingFor} · dossier #{alert.interventionId.slice(0, 8)}</p>
                <p className="text-[11px] text-muted-foreground">Dernière activité : {new Date(alert.lastActivityAt).toLocaleString('fr-FR')}</p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => onOpen(alert.interventionId)}>Ouvrir le dossier</Button>
            </li>
          ))}
        </ul>
      )}
      {alerts.length > 20 && <p className="text-xs text-muted-foreground">Les 20 dossiers les plus anciens sont affichés ({alerts.length} au total).</p>}
      <p className="text-[11px] text-muted-foreground">Indicateurs calculés à partir des messages existants. Ils signalent une absence d’activité, pas une preuve qu’un participant n’a pas répondu ailleurs. Aucune relance n’est envoyée et aucun statut n’est modifié.</p>
    </section>
  );
}
