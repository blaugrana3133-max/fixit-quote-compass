import { describe, it, expect } from 'vitest';
import { filterRequests, summarizeRequests, escalationResolution, wantsNotification, requestsCsv, clientRequestProgress } from '@/lib/operations-rules';
const rows = [{ id: 'a', at: '2026-11-01T10:00:00Z', status: 'nouvelle', brand: '', model: '', category: '', city: '' }, { id: 'b', at: '2026-11-20T10:00:00Z', status: 'completed', brand: '', model: '', category: '', city: '' }];
describe('requests dashboard', () => {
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


describe('export CSV', () => {
  it('neutralises formulas preceded by whitespace or control characters', () => {
    const csv = requestsCsv([
      { id: '12345678-aaaa-bbbb-cccc-123456789012', at: '2026-11-20T10:00:00Z', status: 'nouvelle', brand: ' \t=HYPERLINK("https://evil.test")', model: '\u0000+SUM(1,1)', category: 'normal', city: '-cmd' },
    ], { status: (status) => status, period: { total: 'total', day: 'jour', week: 'semaine', month: 'mois' } }, new Date('2026-11-20T12:00:00Z').getTime());

    expect(csv).toContain("' \t=HYPERLINK(" );
    expect(csv).toContain("'\u0000+SUM(1,1)");
    expect(csv).toContain("'-cmd");
  });
});


describe('client request progress', () => {
  const request = { status: 'nouvelle', created_at: '2026-11-20T09:00:00Z' };
  it('shows the request as new until an intervention is assigned', () => {
    expect(clientRequestProgress(request, [], []).status).toBe('nouvelle');
  });
  it('uses the latest intervention and its own chronological history', () => {
    const interventions = [
      { id: 'old', status: 'completed', created_at: '2026-11-20T10:00:00Z' },
      { id: 'new', status: 'in_progress', created_at: '2026-11-21T10:00:00Z' },
    ];
    const history = [
      { intervention_id: 'old', status: 'completed', created_at: '2026-11-20T11:00:00Z' },
      { intervention_id: 'new', status: 'accepted', created_at: '2026-11-21T11:00:00Z' },
      { intervention_id: 'new', status: 'in_progress', created_at: '2026-11-22T11:00:00Z' },
    ];
    const result = clientRequestProgress(request, interventions, history);
    expect(result.status).toBe('in_progress');
    expect(result.events.map(event => event.status)).toEqual(['nouvelle', 'assigned', 'accepted', 'in_progress']);
  });
});
