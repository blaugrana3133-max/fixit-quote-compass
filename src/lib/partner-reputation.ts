import type { RepairerRecommendation } from './professional-rules';
import { isCustomerFeedback, type CustomerFeedback } from './customer-loyalty';

export const PARTNER_REPUTATION_STORAGE_KEY = 'repairnow:partner-reputation-import:v1';
export const PARTNER_REPUTATION_EXPORT_VERSION = 1;
const MAX_IMPORTED_REVIEWS = 200;
const MAX_IMPORT_BYTES = 1_000_000;

export type PartnerReview = CustomerFeedback & { repairerId: string };
export type PartnerReviewBundle = { schemaVersion: 1; exportedAt: string; reviews: PartnerReview[] };

export function createPartnerReviewBundle(rows: CustomerFeedback[], exportedAt = new Date().toISOString()): PartnerReviewBundle {
  const reviews = rows.filter((row): row is PartnerReview => isCustomerFeedback(row) && typeof row.repairerId === 'string' && row.repairerId.length > 0).slice(0, MAX_IMPORTED_REVIEWS);
  return { schemaVersion: PARTNER_REPUTATION_EXPORT_VERSION, exportedAt, reviews };
}

export function parsePartnerReviewBundle(raw: string): PartnerReview[] {
  if (new TextEncoder().encode(raw).byteLength > MAX_IMPORT_BYTES) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return [];
    const bundle = parsed as Record<string, unknown>;
    if (bundle.schemaVersion !== PARTNER_REPUTATION_EXPORT_VERSION || !Array.isArray(bundle.reviews)) return [];
    const byRequest = new Map<string, PartnerReview>();
    for (const item of bundle.reviews) {
      if (!isCustomerFeedback(item)) continue;
      const row = item as CustomerFeedback & { repairerId?: unknown };
      if (typeof row.repairerId !== 'string' || !row.repairerId.trim() || row.repairerId.length > 128) continue;
      const review = { ...row, repairerId: row.repairerId } as PartnerReview;
      const previous = byRequest.get(review.requestId);
      if (!previous || Date.parse(review.createdAt) >= Date.parse(previous.createdAt)) byRequest.set(review.requestId, review);
    }
    return [...byRequest.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, MAX_IMPORTED_REVIEWS);
  } catch {
    return [];
  }
}

export function mergePartnerReviews(current: PartnerReview[], incoming: PartnerReview[]): PartnerReview[] {
  const byRequest = new Map<string, PartnerReview>();
  for (const review of [...current, ...incoming]) {
    const previous = byRequest.get(review.requestId);
    if (!previous || Date.parse(review.createdAt) >= Date.parse(previous.createdAt)) byRequest.set(review.requestId, review);
  }
  return [...byRequest.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, MAX_IMPORTED_REVIEWS);
}

export function summarizePartnerReputation(input: {
  reviews: PartnerReview[];
  interventions: { request_id: string; repairer_id: string; status: string }[];
  profiles: { id: string; company: string }[];
}) {
  const completedByRequest = new Map<string, string>();
  for (const intervention of input.interventions) {
    if (intervention.status === 'completed') completedByRequest.set(intervention.request_id, intervention.repairer_id);
  }
  const profileById = new Map(input.profiles.map(profile => [profile.id, profile]));
  const groups = new Map<string, { partnerId: string; company: string; reviews: PartnerReview[] }>();
  let unmatched = 0;
  for (const review of input.reviews) {
    const completedRepairerId = completedByRequest.get(review.requestId);
    if (!completedRepairerId || completedRepairerId !== review.repairerId || !profileById.has(completedRepairerId)) {
      unmatched += 1;
      continue;
    }
    const profile = profileById.get(completedRepairerId)!;
    const group = groups.get(completedRepairerId) ?? { partnerId: completedRepairerId, company: profile.company, reviews: [] };
    group.reviews.push(review);
    groups.set(completedRepairerId, group);
  }
  const partners = [...groups.values()].map(group => {
    const count = group.reviews.length;
    const average = count ? group.reviews.reduce((sum, review) => sum + review.rating, 0) / count : 0;
    return {
      partnerId: group.partnerId,
      company: group.company,
      reviews: count,
      averageRating: Math.round(average * 10) / 10,
      positive: group.reviews.filter(review => review.rating >= 4).length,
      neutral: group.reviews.filter(review => review.rating === 3).length,
      negative: group.reviews.filter(review => review.rating <= 2).length,
      lastReviewAt: group.reviews.reduce((latest, review) => review.createdAt > latest ? review.createdAt : latest, ''),
    };
  }).sort((a, b) => b.averageRating - a.averageRating || b.reviews - a.reviews || a.company.localeCompare(b.company, 'fr'));
  const total = partners.reduce((sum, partner) => sum + partner.reviews, 0);
  return { partners, totalReviews: total, unmatchedReviews: unmatched, averageRating: total ? Math.round(partners.reduce((sum, partner) => sum + partner.averageRating * partner.reviews, 0) / total * 10) / 10 : 0 };
}


/** Apply only sufficiently sampled, manually imported reviews to an indicative shortlist. */
export function rankRecommendationsWithReputation(
  recommendations: RepairerRecommendation[],
  reputation: { partnerId: string; averageRating: number; reviews: number }[],
) {
  const byPartner = new Map(reputation.map(item => [item.partnerId, item]));
  return recommendations.map(candidate => {
    const evidence = byPartner.get(candidate.repairerId);
    const usable = Boolean(evidence && evidence.reviews >= 3);
    const sampleFactor = usable ? Math.min(1, evidence!.reviews / 10) : 0;
    const reputationAdjustment = usable ? Math.round((evidence!.averageRating - 3) * 2 * sampleFactor) : 0;
    const finalScore = Math.max(0, Math.min(100, candidate.score + reputationAdjustment));
    const reasons = [...candidate.reasons];
    if (usable && evidence) reasons.push(`Avis importés : ${evidence.averageRating.toFixed(1)}/5 sur ${evidence.reviews} avis (ajustement ${reputationAdjustment >= 0 ? '+' : ''}${reputationAdjustment})`);
    else if (evidence) reasons.push(`Seulement ${evidence.reviews} avis importé(s) : échantillon trop faible, note non utilisée pour classer`);
    else reasons.push('Aucun avis partenaire rapproché importé sur cet appareil administrateur');
    const level = finalScore >= 65 ? 'strong' : finalScore >= 35 ? 'partial' : 'weak';
    return { ...candidate, finalScore, reputationAdjustment, reputation: usable ? evidence : null, level, reasons };
  }).sort((a, b) => b.finalScore - a.finalScore || b.score - a.score || a.activeInterventions - b.activeInterventions || a.company.localeCompare(b.company, 'fr'));
}
