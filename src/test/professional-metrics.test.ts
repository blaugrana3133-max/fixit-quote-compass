import { describe, expect, it } from 'vitest';
import { summarizeQuotePerformance } from '@/lib/professional-rules';

describe('professional quote performance', () => {
  it('calculates acceptance, pending and paid totals from scoped quote records', () => {
    const result = summarizeQuotePerformance([
      { id: 'q1', status: 'accepted', amount_cents: 12000 },
      { id: 'q2', status: 'sent', amount_cents: 5000 },
      { id: 'q3', status: 'declined', amount_cents: 8000 },
    ], [{ quote_id: 'q1', status: 'paid' }]);
    expect(result).toEqual({ sent: 3, accepted: 1, declined: 1, acceptanceRate: 33, paidRevenueCents: 12000, paidCount: 1, pendingCount: 1, totalQuotedCents: 25000, acceptedAmountCents: 12000, averageQuoteCents: 8333 });
  });
  it('handles an empty dashboard', () => {
    expect(summarizeQuotePerformance([], [])).toEqual({ sent: 0, accepted: 0, declined: 0, acceptanceRate: 0, paidRevenueCents: 0, paidCount: 0, pendingCount: 0, totalQuotedCents: 0, acceptedAmountCents: 0, averageQuoteCents: 0 });
  });
});


describe('quote financial indicators', () => {
  it('uses integer cents and ignores invalid or negative quote amounts', () => {
    const result = summarizeQuotePerformance([
      { id: 'a', status: 'accepted', amount_cents: 12550 },
      { id: 'b', status: 'sent', amount_cents: -400 },
      { id: 'c', status: 'declined', amount_cents: Number.NaN },
    ], []);
    expect(result.totalQuotedCents).toBe(12550);
    expect(result.acceptedAmountCents).toBe(12550);
    expect(result.averageQuoteCents).toBe(4183);
  });

  it('does not count a payment as paid revenue unless its quote is in the scoped quote set', () => {
    const result = summarizeQuotePerformance(
      [{ id: 'owned', status: 'accepted', amount_cents: 9900 }],
      [{ quote_id: 'owned', status: 'paid' }, { quote_id: 'other-user-quote', status: 'paid' }],
    );
    expect(result.paidRevenueCents).toBe(9900);
    expect(result.paidCount).toBe(1);
  });
});
