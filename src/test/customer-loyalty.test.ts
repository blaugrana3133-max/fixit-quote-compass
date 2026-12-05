import { describe, expect, it } from 'vitest';
import {
  feedbackPrivacyWarnings,
  parseCustomerFeedback,
  saveCustomerFeedback,
  summarizeCustomerFeedbackQuality,
  summarizeCustomerLoyalty,
  type CustomerFeedback,
} from '@/lib/customer-loyalty';

const feedback: CustomerFeedback = { requestId: 'request-1', device: 'Téléphone', rating: 5, comment: 'Très bien', createdAt: '2026-01-01T10:00:00.000Z' };

describe('customer loyalty and feedback quality', () => {
  it('ignores malformed persisted values and invalid timestamps', () => {
    expect(parseCustomerFeedback('{bad json')).toEqual([]);
    expect(parseCustomerFeedback(JSON.stringify([{ ...feedback, rating: 8 }, { ...feedback, createdAt: 'date invalide' }]))).toEqual([]);
  });
  it('keeps only the latest valid review per repair request', () => {
    const older = { ...feedback, rating: 3, createdAt: '2026-01-01T09:00:00.000Z' };
    const updated = parseCustomerFeedback(JSON.stringify([feedback, older]));
    expect(updated).toHaveLength(1);
    expect(updated[0]?.rating).toBe(5);
  });
  it('keeps only one review per repair request when saving', () => {
    const updated = saveCustomerFeedback([feedback], { ...feedback, rating: 4, createdAt: '2026-01-02T10:00:00.000Z' });
    expect(updated).toHaveLength(1);
    expect(updated[0]?.rating).toBe(4);
  });
  it('calculates loyalty points and average rating from valid rows only', () => {
    expect(summarizeCustomerLoyalty([feedback, { ...feedback, requestId: 'request-2', rating: 3 }])).toEqual({ reviews: 2, points: 20, averageRating: 4 });
  });
  it('detects contact details before a comment can be submitted', () => {
    expect(feedbackPrivacyWarnings('Appelez-moi au 06 12 34 56 78 ou test@example.fr')).toEqual(['adresse e-mail', 'numéro de téléphone']);
    expect(feedbackPrivacyWarnings('Très bonne réparation')).toEqual([]);
  });
  it('does not present keyword themes as recurring with fewer than three reviews', () => {
    const rows = [feedback, { ...feedback, requestId: 'request-2', comment: 'Beaucoup de retard', rating: 2 }];
    expect(summarizeCustomerFeedbackQuality(rows).recurringThemes).toEqual([]);
    expect(summarizeCustomerFeedbackQuality(rows).sampleSufficientForThemes).toBe(false);
  });
  it('surfaces recurring keyword themes only with a sufficient local sample', () => {
    const rows = [
      { ...feedback, comment: 'Réparation rapide et parfaite' },
      { ...feedback, requestId: 'request-2', comment: 'Réparation très bien faite' },
      { ...feedback, requestId: 'request-3', comment: 'Accueil professionnel' },
    ];
    const summary = summarizeCustomerFeedbackQuality(rows);
    expect(summary.sampleSufficientForThemes).toBe(true);
    expect(summary.recurringThemes).toContainEqual({ id: 'repair', label: 'Qualité de la réparation', mentions: 2 });
  });
});
