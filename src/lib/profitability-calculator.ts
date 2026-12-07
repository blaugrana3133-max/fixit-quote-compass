export type ProfitabilitySettings = {
  monthlyFixedCostsCents: number;
  expectedMonthlyRepairs: number;
  targetMarginPercent: number;
};

export type ProfitabilityInput = {
  quoteAmountCents: number;
  partsCostCents: number;
  labourHours: number;
  hourlyRateCents: number;
  settings: ProfitabilitySettings;
};

export type ProfitabilityResult = {
  labourCostCents: number;
  directCostsCents: number;
  allocatedFixedCostsCents: number;
  estimatedContributionCents: number;
  estimatedMarginPercent: number;
  minimumRecommendedQuoteCents: number;
  belowTarget: boolean;
};

const validMoney = (value: number) => Number.isSafeInteger(value) && value >= 0;

export function calculateQuoteProfitability(input: ProfitabilityInput): ProfitabilityResult {
  const { quoteAmountCents, partsCostCents, labourHours, hourlyRateCents, settings } = input;
  if (!validMoney(quoteAmountCents) || !validMoney(partsCostCents) || !validMoney(hourlyRateCents)) {
    throw new Error('Les montants doivent être des centimes entiers positifs.');
  }
  if (!Number.isFinite(labourHours) || labourHours < 0 || labourHours > 10000) {
    throw new Error('Le nombre d’heures est invalide.');
  }
  if (!validMoney(settings.monthlyFixedCostsCents) || !Number.isSafeInteger(settings.expectedMonthlyRepairs) || settings.expectedMonthlyRepairs < 1 || settings.expectedMonthlyRepairs > 10000 || !Number.isFinite(settings.targetMarginPercent) || settings.targetMarginPercent < 0 || settings.targetMarginPercent >= 90) {
    throw new Error('Les paramètres de rentabilité sont invalides.');
  }
  const labourCostCents = Math.round(labourHours * hourlyRateCents);
  const directCostsCents = partsCostCents + labourCostCents;
  const allocatedFixedCostsCents = Math.ceil(settings.monthlyFixedCostsCents / settings.expectedMonthlyRepairs);
  const estimatedContributionCents = quoteAmountCents - directCostsCents - allocatedFixedCostsCents;
  const estimatedMarginPercent = quoteAmountCents > 0 ? (estimatedContributionCents / quoteAmountCents) * 100 : estimatedContributionCents < 0 ? -100 : 0;
  const targetFactor = 1 - settings.targetMarginPercent / 100;
  const minimumRecommendedQuoteCents = Math.ceil((directCostsCents + allocatedFixedCostsCents) / targetFactor);
  return {
    labourCostCents,
    directCostsCents,
    allocatedFixedCostsCents,
    estimatedContributionCents,
    estimatedMarginPercent,
    minimumRecommendedQuoteCents,
    belowTarget: quoteAmountCents < minimumRecommendedQuoteCents,
  };
}
