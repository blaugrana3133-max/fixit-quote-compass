export type CustomerFeedback = {
  requestId: string;
  device: string;
  rating: number;
  comment: string;
  createdAt: string;
  /** Optional partner attribution; older local reviews remain valid. */
  repairerId?: string;
};

export const CUSTOMER_FEEDBACK_STORAGE_KEY = 'repairnow:customer-feedback:v1';
export const FEEDBACK_REWARD_POINTS = 10;
export const FEEDBACK_COMMENT_MAX_LENGTH = 1000;

const MAX_FEEDBACK_ROWS = 200;

function isValidTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value;
}

export function isCustomerFeedback(item: unknown): item is CustomerFeedback {
  if (!item || typeof item !== 'object') return false;
  const row = item as Record<string, unknown>;
  return typeof row.requestId === 'string' && row.requestId.trim().length > 0 && row.requestId.length <= 128 &&
    typeof row.device === 'string' && row.device.trim().length > 0 && row.device.length <= 160 &&
    typeof row.rating === 'number' && Number.isInteger(row.rating) && row.rating >= 1 && row.rating <= 5 &&
    typeof row.comment === 'string' && row.comment.length <= FEEDBACK_COMMENT_MAX_LENGTH &&
    isValidTimestamp(row.createdAt) &&
    (row.repairerId === undefined || (typeof row.repairerId === 'string' && row.repairerId.length <= 128));
}

export function parseCustomerFeedback(raw: string | null): CustomerFeedback[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    // Keep the most recent valid review for each request, even if old storage
    // contains duplicates or entries written by an earlier application version.
    const byRequest = new Map<string, CustomerFeedback>();
    for (const item of value) {
      if (!isCustomerFeedback(item)) continue;
      const previous = byRequest.get(item.requestId);
      if (!previous || Date.parse(item.createdAt) >= Date.parse(previous.createdAt)) byRequest.set(item.requestId, item);
    }
    return [...byRequest.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, MAX_FEEDBACK_ROWS);
  } catch {
    return [];
  }
}

export function saveCustomerFeedback(rows: CustomerFeedback[], feedback: CustomerFeedback): CustomerFeedback[] {
  if (!isCustomerFeedback(feedback)) return rows.filter(isCustomerFeedback).slice(0, MAX_FEEDBACK_ROWS);
  const withoutExisting = rows.filter(row => row.requestId !== feedback.requestId && isCustomerFeedback(row));
  return [feedback, ...withoutExisting].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, MAX_FEEDBACK_ROWS);
}

const FEEDBACK_THEMES = [
  { id: 'delay', label: 'Délais', terms: /\b(retard|attente|attendu|attendre|long|lent|delai|délai|rapide|rapidement)\b/i },
  { id: 'communication', label: 'Communication', terms: /\b(appel|repondu|répondu|joignable|communication|informe|informé|message|contact)\b/i },
  { id: 'repair', label: 'Qualité de la réparation', terms: /\b(repare|réparé|reparation|réparation|fonctionne|fonctionnel|panne|probleme|problème|qualite|qualité)\b/i },
  { id: 'price', label: 'Prix et devis', terms: /\b(prix|cher|chere|coût|cout|devis|tarif|facture)\b/i },
  { id: 'parts', label: 'Pièces', terms: /\b(piece|pièce|pieces|pièces|origine|compatible|compatibilite|compatibilité)\b/i },
  { id: 'welcome', label: 'Accueil', terms: /\b(accueil|aimable|sympa|professionnel|professionnelle|ecoute|écoute)\b/i },
] as const;

/** Detects common contact details so the customer can remove them before saving a public-style comment. */
export function feedbackPrivacyWarnings(comment: string): string[] {
  const warnings: string[] = [];
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(comment)) warnings.push('adresse e-mail');
  if (/(?:\+?\d[\s().-]*){8,}/.test(comment)) warnings.push('numéro de téléphone');
  if (/\b\d{1,5}\s+(?:rue|avenue|av\.|boulevard|bd\.|chemin|impasse|route)\b/i.test(comment)) warnings.push('adresse postale');
  return warnings;
}

export type FeedbackThemeSummary = { id: string; label: string; mentions: number };
/**
 * Local-device-only feedback signals. These are keyword hints, not verified
 * findings about a repairer; recurring themes are hidden below three reviews.
 */
export function summarizeCustomerFeedbackQuality(rows: CustomerFeedback[]) {
  const validRows = rows.filter(isCustomerFeedback);
  const themes: FeedbackThemeSummary[] = FEEDBACK_THEMES.map(theme => ({
    id: theme.id,
    label: theme.label,
    mentions: validRows.filter(row => theme.terms.test(row.comment)).length,
  })).filter(theme => theme.mentions > 0).sort((a, b) => b.mentions - a.mentions || a.label.localeCompare(b.label, 'fr'));
  const negative = validRows.filter(row => row.rating <= 2).length;
  const neutral = validRows.filter(row => row.rating === 3).length;
  const positive = validRows.filter(row => row.rating >= 4).length;
  return {
    reviews: validRows.length,
    positive,
    neutral,
    negative,
    averageRating: validRows.length ? Math.round((validRows.reduce((sum, row) => sum + row.rating, 0) / validRows.length) * 10) / 10 : 0,
    recurringThemes: validRows.length >= 3 ? themes.filter(theme => theme.mentions >= 2) : [],
    sampleSufficientForThemes: validRows.length >= 3,
  };
}

export function summarizeCustomerLoyalty(rows: CustomerFeedback[]) {
  const validRows = rows.filter(isCustomerFeedback);
  return {
    reviews: validRows.length,
    points: validRows.length * FEEDBACK_REWARD_POINTS,
    averageRating: validRows.length ? Math.round((validRows.reduce((sum, row) => sum + row.rating, 0) / validRows.length) * 10) / 10 : 0,
  };
}
