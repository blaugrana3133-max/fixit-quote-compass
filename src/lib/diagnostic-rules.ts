import { z } from 'zod';

export const DIAGNOSTIC_PHOTO_LIMIT = 3;
export const DIAGNOSTIC_PHOTO_BYTES = 4 * 1024 * 1024;
export const diagnosticInputSchema = z.object({
  interventionId: z.string().uuid(),
  description: z.string().trim().min(10).max(2000),
  photos: z.array(z.string().max(5_600_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/)).max(DIAGNOSTIC_PHOTO_LIMIT),
  locale: z.enum(['fr', 'en']),
  consent: z.literal(true),
});
export const diagnosticSchema = z.object({
  diagnosis: z.string().min(1).max(3000),
  checks: z.array(z.string().min(1).max(500)).max(8),
  warnings: z.array(z.string().min(1).max(500)).max(8),
  quoteDescription: z.string().min(10).max(2000),
  minCents: z.number().int().min(0).max(100000000).nullable(),
  maxCents: z.number().int().min(0).max(100000000).nullable(),
}).superRefine((data, ctx) => {
  if ((data.minCents === null) !== (data.maxCents === null) ||
    (data.minCents !== null && data.maxCents !== null && data.minCents > data.maxCents)) {
    ctx.addIssue({ code: 'custom', message: 'Invalid estimate range' });
  }
});
export type Diagnostic = z.infer<typeof diagnosticSchema>;
export type DiagnosticInput = z.infer<typeof diagnosticInputSchema>;

// Check decoded bytes as well as the claimed MIME type. No remote URLs are accepted.
export function validDiagnosticImage(url: string): boolean {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+=*)$/.exec(url);
  if (!match?.[1] || !match[2]) return false;
  try {
    const bytes = atob(match[2]);
    if (bytes.length > DIAGNOSTIC_PHOTO_BYTES || bytes.length < 12) return false;
    if (match[1] === 'jpeg') return bytes.charCodeAt(0) === 255 && bytes.charCodeAt(1) === 216 && bytes.charCodeAt(2) === 255;
    if (match[1] === 'png') return bytes.slice(0, 8) === '\x89PNG\r\n\x1a\n';
    return bytes.slice(0, 4) === 'RIFF' && bytes.slice(8, 12) === 'WEBP';
  } catch { return false; }
}

export function canDiagnose(profile: { id: string; verified: boolean } | null, intervention: { repairer_id: string; status: string } | null) {
  return Boolean(profile?.verified && intervention?.repairer_id === profile.id && ['assigned', 'accepted', 'in_progress'].includes(intervention.status));
}
export const checkVerdicts = ['confirmed', 'ruled_out', 'not_done'] as const;
export const diagnosticReviewSchema = z.object({
  id: z.string().uuid(),
  checks: z.array(z.enum(checkVerdicts)).max(8),
  hypothesis: z.enum(['confirmed', 'partly', 'rejected']),
  note: z.string().trim().max(1000),
});
export type DiagnosticReview = z.infer<typeof diagnosticReviewSchema>;
export type DiagnosticRecord = { id: string; at: string; description: string; photoCount: number; result: Diagnostic; review: Omit<DiagnosticReview, 'id'> | null; reviewedAt: string | null };
// A review must give one verdict per proposed check.
export function validReview(result: Diagnostic, review: Pick<DiagnosticReview, 'checks'>) { return review.checks.length === result.checks.length; }
