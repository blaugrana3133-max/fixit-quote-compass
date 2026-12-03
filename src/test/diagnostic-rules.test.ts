import { describe, expect, it } from 'vitest';
import { canDiagnose, diagnosticInputSchema, diagnosticSchema, diagnosticReviewSchema, validReview, validDiagnosticImage } from '@/lib/diagnostic-rules';

describe('diagnostic access and inputs', () => {
  it('requires one verdict per proposed check', () => {
    const result = { diagnosis: 'Hypothèse', checks: ['Inspection écran', 'Contrôle connecteur'], warnings: [], quoteDescription: 'Inspection avant remplacement', minCents: null, maxCents: null };
    expect(validReview(result, { checks: ['confirmed', 'not_done'] })).toBe(true);
    expect(validReview(result, { checks: ['confirmed'] })).toBe(false);
    expect(diagnosticReviewSchema.safeParse({ id: '11111111-1111-4111-8111-111111111111', checks: ['invented'], hypothesis: 'confirmed', note: '' }).success).toBe(false);
  });
  const profile = { id: 'owner', verified: true };
  it('restricts analysis to the verified assigned repairer', () => {
    expect(canDiagnose(profile, { repairer_id: 'owner', status: 'assigned' })).toBe(true);
    expect(canDiagnose({ ...profile, verified: false }, { repairer_id: 'owner', status: 'assigned' })).toBe(false);
    expect(canDiagnose(profile, { repairer_id: 'other', status: 'assigned' })).toBe(false);
    expect(canDiagnose(profile, { repairer_id: 'owner', status: 'completed' })).toBe(false);
    expect(canDiagnose(null, null)).toBe(false);
  });
  it('requires consent and rejects arbitrary remote photo URLs', () => {
    const data = { interventionId: '11111111-1111-4111-8111-111111111111', description: 'Écran noir depuis une chute', photos: [], locale: 'fr', consent: true };
    expect(diagnosticInputSchema.safeParse(data).success).toBe(true);
    expect(diagnosticInputSchema.safeParse({ ...data, consent: false }).success).toBe(false);
    expect(diagnosticInputSchema.safeParse({ ...data, photos: ['https://example.com/photo.jpg'] }).success).toBe(false);
  });
  it('checks photo signatures rather than trusting MIME labels', () => {
    expect(validDiagnosticImage('data:image/png;base64,' + btoa('\x89PNG\r\n\x1a\n1234'))).toBe(true);
    expect(validDiagnosticImage('data:image/jpeg;base64,' + btoa('not an image'))).toBe(false);
  });
  it('rejects reversed and partially unknown quote ranges', () => {
    const result = { diagnosis: 'Hypothèse', checks: [], warnings: [], quoteDescription: 'Écran à examiner avant remplacement', minCents: 5000, maxCents: 9000 };
    expect(diagnosticSchema.safeParse(result).success).toBe(true);
    expect(diagnosticSchema.safeParse({ ...result, maxCents: 1000 }).success).toBe(false);
    expect(diagnosticSchema.safeParse({ ...result, maxCents: null }).success).toBe(false);
    expect(diagnosticSchema.safeParse({ ...result, minCents: null, maxCents: null }).success).toBe(true);
  });
});