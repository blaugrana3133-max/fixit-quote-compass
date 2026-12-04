// @ts-nocheck -- imported V84 code, strict typing pending
export type CustomerFeedback = {
  requestId: string;
  device: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export const CUSTOMER_FEEDBACK_STORAGE_KEY = 'repairnow:customer-feedback:v1';
export const FEEDBACK_REWARD_POINTS = 10;

function isCustomerFeedback(item: unknown): item is CustomerFeedback {
  if (!item || typeof item !== 'object') return false;
  const row = item as Record<string, unknown>;
  return typeof row.requestId === 'string' &&
    typeof row.device === 'string' &&
    typeof row.rating === 'number' && Number.isInteger(row.rating) && row.rating >= 1 && row.rating <= 5 &&
    typeof row.comment === 'string' && row.comment.length <= 1000 &&
    typeof row.createdAt === 'string';
}

export function parseCustomerFeedback(raw: string | null): CustomerFeedback[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(isCustomerFeedback);
  } catch {
    return [];
  }
}

export function saveCustomerFeedback(rows: CustomerFeedback[], feedback: CustomerFeedback): CustomerFeedback[] {
  const withoutExisting = rows.filter(row => row.requestId !== feedback.requestId);
  return [feedback, ...withoutExisting].slice(0, 200);
}

export function summarizeCustomerLoyalty(rows: CustomerFeedback[]) {
  return {
    reviews: rows.length,
    points: rows.length * FEEDBACK_REWARD_POINTS,
    averageRating: rows.length ? Math.round((rows.reduce((sum, row) => sum + row.rating, 0) / rows.length) * 10) / 10 : 0,
  };
}
