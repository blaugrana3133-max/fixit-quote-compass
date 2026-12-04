import { describe, expect, it } from 'vitest';
import { parseCustomerFeedback, saveCustomerFeedback, summarizeCustomerLoyalty, type CustomerFeedback } from '@/lib/customer-loyalty';

const feedback: CustomerFeedback = { requestId: 'request-1', device: 'Téléphone', rating: 5, comment: 'Très bien', createdAt: '2026-01-01T10:00:00.000Z' };

describe('customer loyalty', () => {
  it('ignores malformed persisted values', () => {
    expect(parseCustomerFeedback('{bad json')).toEqual([]);
    expect(parseCustomerFeedback(JSON.stringify([{ ...feedback, rating: 8 }]))).toEqual([]);
  });
  it('keeps only one review per repair request', () => {
    const updated = saveCustomerFeedback([feedback], { ...feedback, rating: 4 });
    expect(updated).toHaveLength(1);
    expect(updated[0]?.rating).toBe(4);
  });
  it('calculates points and average rating', () => {
    expect(summarizeCustomerLoyalty([feedback, { ...feedback, requestId: 'request-2', rating: 3 }])).toEqual({ reviews: 2, points: 20, averageRating: 4 });
  });
});
