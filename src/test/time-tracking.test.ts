import { describe, expect, it } from 'vitest';
import { buildTimeEntry, elapsedSeconds, formatDuration, safeTimeEntries, timeEntriesCsv } from '@/lib/time-tracking';

describe('time tracking helpers', () => {
  it('calculates elapsed time safely', () => {
    expect(elapsedSeconds('2026-01-01T00:00:00.000Z', Date.parse('2026-01-01T01:01:02.000Z'))).toBe(3662);
    expect(elapsedSeconds('invalid', Date.now())).toBe(0);
  });
  it('formats durations beyond one day', () => {
    expect(formatDuration(90061)).toBe('25:01:01');
    expect(formatDuration(-1)).toBe('00:00:00');
  });
  it('creates a completed entry and ignores zero-length sessions', () => {
    const active = { interventionId: 'job-1', startedAt: '2026-01-01T00:00:00.000Z', note: '  Diagnostic  ' };
    expect(buildTimeEntry(active, '2026-01-01T00:00:10.000Z')).toMatchObject({ durationSeconds: 10, note: 'Diagnostic' });
    expect(buildTimeEntry(active, active.startedAt)).toBeNull();
  });
  it('filters malformed imported entries', () => {
    const valid = buildTimeEntry({ interventionId: 'job-1', startedAt: '2026-01-01T00:00:00.000Z', note: '' }, '2026-01-01T00:00:02.000Z')!;
    expect(safeTimeEntries([valid, null, { id: 'bad' }])).toEqual([valid]);
  });
  it('exports correctly escaped semicolon CSV', () => {
    const entry = buildTimeEntry({ interventionId: 'job-1', startedAt: '2026-01-01T00:00:00.000Z', note: 'Écran; "test"' }, '2026-01-01T00:00:02.000Z')!;
    const csv = timeEntriesCsv([entry], new Map([['job-1', 'Téléphone'] ]));
    expect(csv).toContain('"Téléphone"');
    expect(csv).toContain('"Écran; ""test"""');
  });

  it('neutralizes spreadsheet formulas in exported labels and notes', () => {
    const entry = buildTimeEntry({
      interventionId: 'job-1',
      startedAt: '2026-01-01T00:00:00.000Z',
      note: ' =HYPERLINK("https://example.invalid")',
    }, '2026-01-01T00:00:02.000Z')!;
    const csv = timeEntriesCsv([entry], new Map([['job-1', '+SUM(1,2)']]));
    expect(csv).toContain("\"'+SUM(1,2)\"");
    expect(csv).toContain("\"' =HYPERLINK(\"\"https://example.invalid\"\")\"");
  });
});

