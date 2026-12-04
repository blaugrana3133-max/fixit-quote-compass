import { describe, expect, it } from 'vitest';
import { summarizeQuotePerformance } from '@/lib/professional-rules';

describe('professional quote performance', () => {
  it('calculates acceptance, pending and paid totals from scoped quote records', () => {
    const result = summarizeQuotePerformance([
      { id: 'q1', status: 'accepted', amount_cents: 12000 },
      { id: 'q2', status: 'sent', amount_cents: 5000 },
      { id: 'q3', status: 'declined', amount_cents: 8000 },
    ], [{ quote_id: 'q1', status: 'paid' }]);
    expect(result).toEqual({ sent: 3, accepted: 1, declined: 1, acceptanceRate: 33, paidRevenueCents: 12000, paidCount: 1, pendingCount: 1 });
  });
  it('handles an empty dashboard', () => {
    expect(summarizeQuotePerformance([], [])).toEqual({ sent: 0, accepted: 0, declined: 0, acceptanceRate: 0, paidRevenueCents: 0, paidCount: 0, pendingCount: 0 });
  });
});
