import { z } from 'zod';

export const QUALITY_PARTNER_PREFIX = 'REPAIRNOW_QC_V157\n';
export const QUALITY_ADMIN_PREFIX = 'REPAIRNOW_QC_ADMIN_V158\n';
export const qualityAdminDecisionSchema = z.object({
  version: z.literal(1),
  interventionId: z.string().uuid(),
  status: z.enum(['received', 'correction_requested', 'approved']),
  note: z.string().max(1000),
  updatedAt: z.string(),
});
export type QualityAdminDecision = z.infer<typeof qualityAdminDecisionSchema>;

export function parsePartnerQualityMessage(body: string): unknown | null {
  if (!body.startsWith(QUALITY_PARTNER_PREFIX)) return null;
  try {
    const parsed: unknown = JSON.parse(body.slice(QUALITY_PARTNER_PREFIX.length));
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch { return null; }
}

export function parseQualityAdminDecision(body: string): QualityAdminDecision | null {
  if (!body.startsWith(QUALITY_ADMIN_PREFIX)) return null;
  try { return qualityAdminDecisionSchema.parse(JSON.parse(body.slice(QUALITY_ADMIN_PREFIX.length))); }
  catch { return null; }
}

export function createQualityAdminMessage(input: Omit<QualityAdminDecision, 'version' | 'updatedAt'> & { updatedAt?: string }): string {
  const decision = qualityAdminDecisionSchema.parse({ version: 1, ...input, updatedAt: input.updatedAt ?? new Date().toISOString() });
  return `${QUALITY_ADMIN_PREFIX}${JSON.stringify(decision)}`;
}
