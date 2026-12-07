import { describe, expect, it } from 'vitest';
import { calculateQuoteProfitability } from '@/lib/profitability-calculator';

const settings = { monthlyFixedCostsCents: 120000, expectedMonthlyRepairs: 20, targetMarginPercent: 30 };

describe('calculateQuoteProfitability', () => {
  it('allocates monthly overhead and computes contribution after direct costs', () => {
    const result = calculateQuoteProfitability({ quoteAmountCents: 15000, partsCostCents: 4000, labourHours: 1, hourlyRateCents: 3500, settings });
    expect(result.labourCostCents).toBe(3500);
    expect(result.directCostsCents).toBe(7500);
    expect(result.allocatedFixedCostsCents).toBe(6000);
    expect(result.estimatedContributionCents).toBe(1500);
    expect(result.estimatedMarginPercent).toBe(10);
  });

  it('calculates the minimum quote for the target margin', () => {
    const result = calculateQuoteProfitability({ quoteAmountCents: 15000, partsCostCents: 4000, labourHours: 1, hourlyRateCents: 3500, settings });
    expect(result.minimumRecommendedQuoteCents).toBe(19286);
    expect(result.belowTarget).toBe(true);
  });

  it('does not warn when the quote reaches the target contribution margin', () => {
    const result = calculateQuoteProfitability({ quoteAmountCents: 25000, partsCostCents: 4000, labourHours: 1, hourlyRateCents: 3500, settings });
    expect(result.belowTarget).toBe(false);
  });

  it('rejects invalid costs, hours and settings', () => {
    expect(() => calculateQuoteProfitability({ quoteAmountCents: 10000, partsCostCents: 1000, labourHours: -1, hourlyRateCents: 3000, settings })).toThrow();
    expect(() => calculateQuoteProfitability({ quoteAmountCents: 10000, partsCostCents: -1, labourHours: 1, hourlyRateCents: 3000, settings })).toThrow();
    expect(() => calculateQuoteProfitability({ quoteAmountCents: 10000, partsCostCents: 1000, labourHours: 1, hourlyRateCents: 3000, settings: { ...settings, targetMarginPercent: 90 } })).toThrow();
  });
});
