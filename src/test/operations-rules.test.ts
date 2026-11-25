import { describe, it, expect } from 'vitest';
import { filterRequests, escalationResolution, wantsNotification } from '@/lib/operations-rules';
const rows = [{ id: 'a', at: '2026-11-01T10:00:00Z', status: 'nouvelle', brand: '', model: '', category: '', city: '' }, { id: 'b', at: '2026-11-20T10:00:00Z', status: 'completed', brand: '', model: '', category: '', city: '' }];
describe('requests dashboard', () => {
  it('filters by status', () => expect(filterRequests(rows, 'completed', '', '').map(r => r.id)).toEqual(['b']));
  it('filters by date range', () => expect(filterRequests(rows, '', '2026-11-10', '2026-11-30').map(r => r.id)).toEqual(['b']));
});
describe('escalation history', () => {
  it('reports resolution reason only once resolved', () => { expect(escalationResolution('resolved', 'mitigated')).toBe('mitigated'); expect(escalationResolution('open', 'mitigated')).toBe('pending'); });
});
describe('repairer notification preferences', () => {
  it('defaults to every alert type enabled', () => expect(wantsNotification(null, 'quote_response')).toBe(true));
  it('respects a disabled type', () => expect(wantsNotification({ new_intervention: false, quote_response: true, intervention_reminder: true }, 'new_intervention')).toBe(false));
});
