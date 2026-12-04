import { useEffect, useMemo, useState } from 'react';
import { Clock3, Download, Play, Square, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { buildTimeEntry, elapsedSeconds, formatDuration, safeTimeEntries, timeEntriesCsv, type ActiveTimeEntry, type TimeEntry } from '@/lib/time-tracking';

const STORAGE_KEY = 'repairnow.time-tracking.v1';
type InterventionOption = { id: string; label: string };

export function InterventionTimeTracker({ interventions }: { interventions: InterventionOption[] }) {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [active, setActive] = useState<ActiveTimeEntry | null>(null);
  const [selectedId, setSelectedId] = useState(interventions[0]?.id ?? '');
  const [note, setNote] = useState('');
  const [now, setNow] = useState(Date.now());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { entries?: unknown; active?: unknown };
        setEntries(safeTimeEntries(parsed.entries));
        if (parsed.active && typeof parsed.active === 'object') {
          const candidate = parsed.active as Partial<ActiveTimeEntry>;
          if (typeof candidate.interventionId === 'string' && typeof candidate.startedAt === 'string' && Number.isFinite(Date.parse(candidate.startedAt)) && typeof candidate.note === 'string') {
            setActive({ interventionId: candidate.interventionId, startedAt: candidate.startedAt, note: candidate.note.slice(0, 500) });
          }
        }
      }
    } catch { /* Corrupt browser-local data is ignored; the professional workspace remains usable. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ entries, active })); } catch { /* Storage may be disabled or full. */ }
  }, [active, entries, ready]);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  const labels = useMemo(() => new Map(interventions.map(item => [item.id, item.label])), [interventions]);
  const totalSeconds = entries.reduce((sum, entry) => sum + entry.durationSeconds, 0);
  const activeSeconds = active ? elapsedSeconds(active.startedAt, now) : 0;

  function start() {
    if (!selectedId || active) return;
    setActive({ interventionId: selectedId, startedAt: new Date().toISOString(), note: note.trim().slice(0, 500) });
    setNow(Date.now());
  }
  function stop() {
    if (!active) return;
    const entry = buildTimeEntry(active);
    if (entry) setEntries(current => [...current, entry].slice(-500));
    setActive(null);
    setNote('');
  }
  function exportCsv() {
    const blob = new Blob([timeEntriesCsv(entries, labels)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `repairnow-temps-interventions-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
  function clearEntries() {
    if (window.confirm('Supprimer tous les relevés de temps enregistrés sur cet appareil ?')) setEntries([]);
  }

  return <section className="space-y-4 rounded-xl border p-5" aria-labelledby="time-tracker-title">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2"><Clock3 className="size-5 text-primary"/><div><h2 id="time-tracker-title" className="font-semibold">Chronomètre des interventions</h2><p className="text-xs text-muted-foreground">Relevé local sur cet appareil · non synchronisé avec le serveur</p></div></div>
      <Button type="button" variant="outline" size="sm" onClick={exportCsv} disabled={!entries.length}><Download className="mr-2 size-4"/>Exporter CSV</Button>
    </div>
    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
      <label className="space-y-1 text-sm">Intervention
        <Select value={selectedId} onValueChange={setSelectedId} disabled={Boolean(active) || !interventions.length}>
          <SelectTrigger><SelectValue placeholder="Choisir une intervention"/></SelectTrigger>
          <SelectContent>{interventions.map(item => <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>)}</SelectContent>
        </Select>
      </label>
      <label className="space-y-1 text-sm">Note (facultative)<Input value={active?.note ?? note} onChange={event => active ? setActive({ ...active, note: event.target.value.slice(0, 500) }) : setNote(event.target.value)} maxLength={500} placeholder="Ex. diagnostic, démontage, tests…" disabled={Boolean(active)}/></label>
      <div className="flex items-end">{active ? <Button type="button" variant="destructive" onClick={stop}><Square className="mr-2 size-4"/>Arrêter</Button> : <Button type="button" onClick={start} disabled={!selectedId || !interventions.length}><Play className="mr-2 size-4"/>Démarrer</Button>}</div>
    </div>
    {active && <div className="rounded-lg bg-primary/5 p-4" role="timer" aria-live="off"><p className="text-xs text-muted-foreground">Chronométrage en cours · {labels.get(active.interventionId) ?? 'Intervention'}</p><p className="font-mono text-3xl font-semibold tabular-nums">{formatDuration(activeSeconds)}</p><p className="text-xs text-muted-foreground">Début : {new Date(active.startedAt).toLocaleString('fr-FR')}</p></div>}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm"><p><strong>{entries.length}</strong> session(s) enregistrée(s) · <strong>{formatDuration(totalSeconds)}</strong> cumulées</p><Button type="button" size="sm" variant="ghost" onClick={clearEntries} disabled={!entries.length}><Trash2 className="mr-2 size-4"/>Effacer les relevés</Button></div>
    {entries.length > 0 && <div className="max-h-56 space-y-2 overflow-auto">{[...entries].reverse().slice(0, 20).map(entry => <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm"><div><p className="font-medium">{labels.get(entry.interventionId) ?? 'Intervention archivée'}</p><p className="text-xs text-muted-foreground">{new Date(entry.startedAt).toLocaleString('fr-FR')} · {entry.note || 'Sans note'}</p></div><strong className="font-mono tabular-nums">{formatDuration(entry.durationSeconds)}</strong></div>)}</div>}
    <p className="text-xs text-muted-foreground">Ces relevés sont stockés uniquement dans le stockage local du navigateur. N’inscrivez aucune donnée personnelle de client dans les notes. Ces relevés ne constituent pas une feuille de temps officielle, ne sont pas partagés entre appareils et ne sont pas inclus dans les factures. Exportez-les avant de changer de navigateur ou d’appareil.</p>
  </section>;
}
