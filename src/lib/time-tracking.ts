export type TimeEntry = {
  id: string;
  interventionId: string;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  note: string;
};

export type ActiveTimeEntry = {
  interventionId: string;
  startedAt: string;
  note: string;
};

export function elapsedSeconds(startedAt: string, now = Date.now()): number {
  const start = Date.parse(startedAt);
  if (!Number.isFinite(start)) return 0;
  return Math.max(0, Math.floor((now - start) / 1000));
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const remaining = safe % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

export function buildTimeEntry(active: ActiveTimeEntry, endedAt = new Date().toISOString()): TimeEntry | null {
  const durationSeconds = elapsedSeconds(active.startedAt, Date.parse(endedAt));
  if (!active.interventionId || durationSeconds < 1) return null;
  return {
    id: `${active.startedAt}-${active.interventionId}`,
    interventionId: active.interventionId,
    startedAt: active.startedAt,
    endedAt,
    durationSeconds,
    note: active.note.trim().slice(0, 500),
  };
}

export function safeTimeEntries(value: unknown): TimeEntry[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is TimeEntry => {
    if (!item || typeof item !== 'object') return false;
    const entry = item as Partial<TimeEntry>;
    return typeof entry.id === 'string'
      && typeof entry.interventionId === 'string'
      && typeof entry.startedAt === 'string' && Number.isFinite(Date.parse(entry.startedAt))
      && typeof entry.endedAt === 'string' && Number.isFinite(Date.parse(entry.endedAt))
      && typeof entry.durationSeconds === 'number' && Number.isFinite(entry.durationSeconds) && entry.durationSeconds >= 0
      && typeof entry.note === 'string';
  }).slice(-500);
}

export function timeEntriesCsv(entries: TimeEntry[], labels: Map<string, string>): string {
  // Spreadsheet applications may execute cells beginning with formula markers.
  // Prefix a single quote after leading control/space characters before CSV quoting.
  const neutralizeFormula = (value: string) => /^[\u0000-\u0020]*[=+\-@]/.test(value) ? `'${value}` : value;
  const quote = (value: string) => `"${neutralizeFormula(value).replace(/"/g, '""')}"`;
  const rows = [
    ['Intervention', 'Début', 'Fin', 'Durée (secondes)', 'Note'],
    ...entries.map(entry => [labels.get(entry.interventionId) ?? entry.interventionId, entry.startedAt, entry.endedAt, String(entry.durationSeconds), entry.note]),
  ];
  return `\uFEFF${rows.map(row => row.map(quote).join(';')).join('\r\n')}`;
}
