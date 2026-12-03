import { describe, it, expect } from 'vitest';
import { filterRequests, summarizeRequests, requestsCsv, csvCell, escalationResolution, wantsNotification } from '@/lib/operations-rules';
const rows = [{ id: 'a', at: '2026-11-01T10:00:00Z', status: 'nouvelle', brand: '', model: '', category: '', city: '' }, { id: 'b', at: '2026-11-20T10:00:00Z', status: 'completed', brand: '', model: '', category: '', city: '' }];
describe('requests dashboard', () => {
  it('exports only filtered requests and their matching indicators', () => {
    const selected = filterRequests(rows, 'completed', '', '');
    const csv = requestsCsv(selected, { status: s => s, period: { total: 'total', day: 'day', week: 'week', month: 'month' } }, new Date('2026-11-20T12:00:00Z').getTime());
    expect(csv).toContain('"total","1"');
    expect(csv).toContain('"completed","1"');
    expect(csv).toContain('"2026-11-20T10:00:00Z"');
    expect(csv).not.toContain('"2026-11-01T10:00:00Z"');
  });
  it('neutralises spreadsheet formulas and quotes CSV values', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvCell('Paris, centre')).toBe('"Paris, centre"');
  });
  it('filters by status', () => expect(filterRequests(rows, 'completed', '', '').map(r => r.id)).toEqual(['b']));
  it('filters by date range', () => expect(filterRequests(rows, '', '2026-11-10', '2026-11-30').map(r => r.id)).toEqual(['b']));
  it('counts recorded requests by status and rolling period', () => {
    const now = new Date('2026-11-20T12:00:00Z').getTime();
    const summary = summarizeRequests(rows, now);
    expect(summary.byStatus).toMatchObject({ nouvelle: 1, completed: 1, accepted: 0 });
    expect(summary.periods).toEqual({ total: 2, day: 1, week: 1, month: 2 });
  });
});
describe('escalation history', () => {
  it('reports resolution reason only once resolved', () => { expect(escalationResolution('resolved', 'mitigated')).toBe('mitigated'); expect(escalationResolution('open', 'mitigated')).toBe('pending'); });
});
describe('repairer notification preferences', () => {
  it('defaults to every alert type enabled', () => expect(wantsNotification(null, 'quote_response')).toBe(true));
  it('respects a disabled type', () => expect(wantsNotification({ new_intervention: false, quote_response: true, intervention_reminder: true }, 'new_intervention')).toBe(false));
});
