import { useEffect, useMemo, useState } from 'react';
import { BellRing, CheckCircle2, ClipboardCopy, Clock3, RotateCcw } from 'lucide-react';
import { buildFollowUpQueue, followUpMessage } from '@/lib/follow-up-rules';
import type { DashboardRequest } from '@/lib/operations-rules';

const STORAGE_KEY = 'repairnow.admin.followups.v145';
type FollowUpLog = Record<string, { at: string; action: string }>;

function readLog(): FollowUpLog {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, value]) => {
      if (!value || typeof value !== 'object') return false;
      const entry = value as Record<string, unknown>;
      return typeof entry.at === 'string' && Number.isFinite(Date.parse(entry.at)) && typeof entry.action === 'string';
    })) as FollowUpLog;
  } catch { return {}; }
}

export function AdminFollowUpQueue({ requests, locale }: { requests: DashboardRequest[]; locale: 'fr' | 'en' }) {
  const fr = locale === 'fr';
  const [log, setLog] = useState<FollowUpLog>({});
  const [message, setMessage] = useState('');
  const queue = useMemo(() => buildFollowUpQueue(requests), [requests]);
  useEffect(() => { setLog(readLog()); }, []);

  function markDone(requestId: string, action: string) {
    const next = { ...log, [requestId]: { at: new Date().toISOString(), action } };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setLog(next);
      setMessage(fr ? 'Relance enregistrée sur cet appareil.' : 'Follow-up recorded on this device.');
    } catch {
      setMessage(fr ? 'Stockage local indisponible : relance non enregistrée.' : 'Local storage unavailable: follow-up not saved.');
    }
  }

  async function copyMessage(item: (typeof queue)[number]) {
    try {
      await navigator.clipboard.writeText(followUpMessage(item));
      setMessage(fr ? 'Message copié. Tu peux le transmettre manuellement.' : 'Message copied. You can send it manually.');
    } catch {
      setMessage(fr ? 'Copie impossible dans ce navigateur.' : 'Clipboard unavailable in this browser.');
    }
  }

  function clearLog() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setLog({});
      setMessage(fr ? 'Historique local des relances effacé.' : 'Local follow-up log cleared.');
    } catch { setMessage(fr ? 'Impossible de modifier le stockage local.' : 'Could not update local storage.'); }
  }

  const overdue = queue.filter(item => !log[item.requestId] || Date.now() - Date.parse(log[item.requestId].at) > 24 * 3_600_000);
  return (
    <section className="space-y-4 rounded-xl border p-4" aria-labelledby="admin-follow-up-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="admin-follow-up-title" className="flex items-center gap-2 text-xl font-semibold"><BellRing className="text-primary" aria-hidden="true"/>{fr ? 'Dossiers à suivre et relances' : 'Follow-up queue'}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{fr ? `${queue.length} dossier(s) nécessitent une action · ${overdue.length} relance(s) encore à effectuer` : `${queue.length} case(s) need attention · ${overdue.length} follow-up(s) still due`}</p>
        </div>
        {Object.keys(log).length > 0 && <button type="button" onClick={clearLog} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm"><RotateCcw className="size-4"/>{fr ? 'Effacer les traces locales' : 'Clear local log'}</button>}
      </div>
      <p className="text-xs text-muted-foreground">{fr ? 'Seuils indicatifs : attribution 24 h, confirmation 24 h, prise en charge 48 h, progression 72 h. Les traces de relance restent dans ce navigateur. Aucun message n’est envoyé automatiquement.' : 'Indicative thresholds: assignment 24 h, acceptance 24 h, handling 48 h, progress 72 h. Follow-up records stay in this browser. No message is sent automatically.'}</p>
      {message && <p role="status" className="text-sm text-primary">{message}</p>}
      {!queue.length ? <p className="rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">{fr ? 'Aucun dossier ne dépasse actuellement les seuils de suivi.' : 'No case currently exceeds the follow-up thresholds.'}</p> : (
        <div className="space-y-3">
          {queue.map(item => {
            const recorded = log[item.requestId];
            const recentlyDone = recorded && Date.now() - Date.parse(recorded.at) <= 24 * 3_600_000;
            const priorityLabel = item.priority === 'urgent' ? (fr ? 'Urgent' : 'Urgent') : item.priority === 'high' ? (fr ? 'À traiter' : 'High') : (fr ? 'À suivre' : 'Normal');
            return <article key={item.requestId} className="rounded-lg border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{item.device} · {item.city} <span className="font-mono text-xs text-muted-foreground">#{item.requestId.slice(0, 8)}</span></p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.reason}{item.partnerName ? ` · ${item.partnerName}` : ''}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Clock3 className="size-3"/>{fr ? `${Math.floor(item.elapsedHours)} h dans cette étape` : `${Math.floor(item.elapsedHours)} h in this stage`}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${item.priority === 'urgent' ? 'bg-destructive/10 text-destructive' : item.priority === 'high' ? 'bg-amber-500/10 text-amber-700' : 'bg-muted text-muted-foreground'}`}>{priorityLabel}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => void copyMessage(item)} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm"><ClipboardCopy className="size-4"/>{fr ? 'Copier le message' : 'Copy message'}</button>
                <button type="button" onClick={() => markDone(item.requestId, item.action)} className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"><CheckCircle2 className="size-4"/>{fr ? 'Marquer relance effectuée' : 'Mark follow-up done'}</button>
              </div>
              {recorded && <p className="mt-2 text-xs text-muted-foreground">{recentlyDone ? (fr ? 'Relance notée' : 'Follow-up recorded') : (fr ? 'Dernière relance notée' : 'Last follow-up recorded')}: {new Date(recorded.at).toLocaleString(fr ? 'fr-FR' : 'en-GB')}</p>}
            </article>;
          })}
        </div>
      )}
    </section>
  );
}
