export type PlatformEconomicsSettings = {
  commissionPercent: number;
  processorFeePercent: number;
  processorFixedFeeCents: number;
  variableCostPerCaseCents: number;
  monthlyFixedCostsCents: number;
  expectedMonthlyPaidCases: number;
};

export type PlatformCaseAdjustment = {
  refundCents: number;
  partnerPayoutCents: number | null;
};

export type PlatformCaseInput = {
  amountCents: number;
  refundCents?: number;
  partnerPayoutCents?: number | null;
  settings: PlatformEconomicsSettings;
};

export type PlatformCaseResult = {
  collectedNetCents: number;
  commissionRevenueCents: number;
  platformRevenueAfterPartnerPayoutCents: number;
  estimatedPartnerPayoutCents: number;
  partnerPayoutCents: number;
  processorFeeCents: number;
  variableCostCents: number;
  allocatedFixedCostsCents: number;
  estimatedContributionCents: number;
};

const validCents = (value: number) => Number.isSafeInteger(value) && value >= 0;

export function calculatePlatformCase(input: PlatformCaseInput): PlatformCaseResult {
  const { amountCents, settings } = input;
  const refundCents = input.refundCents ?? 0;
  if (!validCents(amountCents) || !validCents(refundCents) || refundCents > amountCents) {
    throw new Error('Le montant encaissé ou remboursé est invalide.');
  }
  if (!Number.isFinite(settings.commissionPercent) || settings.commissionPercent < 0 || settings.commissionPercent > 100 ||
      !Number.isFinite(settings.processorFeePercent) || settings.processorFeePercent < 0 || settings.processorFeePercent > 100 ||
      !validCents(settings.processorFixedFeeCents) || !validCents(settings.variableCostPerCaseCents) ||
      !validCents(settings.monthlyFixedCostsCents) || !Number.isSafeInteger(settings.expectedMonthlyPaidCases) ||
      settings.expectedMonthlyPaidCases < 1 || settings.expectedMonthlyPaidCases > 100000) {
    throw new Error('Les paramètres économiques de la plateforme sont invalides.');
  }
  const collectedNetCents = amountCents - refundCents;
  const commissionRevenueCents = Math.round(collectedNetCents * settings.commissionPercent / 100);
  const estimatedPartnerPayoutCents = collectedNetCents - commissionRevenueCents;
  const partnerPayoutCents = input.partnerPayoutCents == null ? estimatedPartnerPayoutCents : input.partnerPayoutCents;
  if (!validCents(partnerPayoutCents) || partnerPayoutCents > collectedNetCents) throw new Error('Le reversement partenaire est invalide.');
  const platformRevenueAfterPartnerPayoutCents = collectedNetCents - partnerPayoutCents;
  const processorFeeCents = Math.round(amountCents * settings.processorFeePercent / 100) + (amountCents > 0 ? settings.processorFixedFeeCents : 0);
  const variableCostCents = settings.variableCostPerCaseCents;
  const allocatedFixedCostsCents = Math.ceil(settings.monthlyFixedCostsCents / settings.expectedMonthlyPaidCases);
  return {
    collectedNetCents,
    commissionRevenueCents,
    platformRevenueAfterPartnerPayoutCents,
    estimatedPartnerPayoutCents,
    partnerPayoutCents,
    processorFeeCents,
    variableCostCents,
    allocatedFixedCostsCents,
    estimatedContributionCents: platformRevenueAfterPartnerPayoutCents - processorFeeCents - variableCostCents - allocatedFixedCostsCents,
  };
}
