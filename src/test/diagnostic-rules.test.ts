import { describe, expect, it } from 'vitest';
import { canDiagnose, diagnosticInputSchema, diagnosticSchema, validDiagnosticImage, getDiagnosticSafetyWarnings, assessDiagnosticSafety, assessDiagnosticEvidence, buildDiagnosticFollowUpQuestions } from '@/lib/diagnostic-rules';

describe('diagnostic access and inputs', () => {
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

  it('adds deterministic safety warnings for swollen batteries, liquid ingress and overheating', () => {
    expect(getDiagnosticSafetyWarnings('La batterie semble gonflée').join(' ').toLowerCase()).toContain('arrêter');
    expect(getDiagnosticSafetyWarnings('Appareil mouillé après infiltration').join(' ').toLowerCase()).toContain('ne pas connecter');
    expect(getDiagnosticSafetyWarnings('Surchauffe au repos').join(' ').toLowerCase()).toContain('interrompre');
    expect(getDiagnosticSafetyWarnings('Écran fissuré sans autre symptôme')).toEqual([]);
  });


  it('classifies safety signals independently of the AI and ignores common negations', () => {
    expect(assessDiagnosticSafety('La batterie semble gonflée').level).toBe('stop');
    expect(assessDiagnosticSafety('Odeur de brûlé et fumée').flags).toContain('smoke_or_fire');
    expect(assessDiagnosticSafety('Appareil mouillé après infiltration').level).toBe('caution');
    expect(assessDiagnosticSafety('Étincelles près du câble secteur').flags).toContain('electrical_hazard');
    expect(assessDiagnosticSafety('Pas de fumée, batterie non gonflée').level).toBe('routine');
    expect(assessDiagnosticSafety('Aucune surchauffe constatée').level).toBe('routine');
  });

  it('measures evidence completeness without presenting it as diagnostic confidence', () => {
    const sparse = assessDiagnosticEvidence({ description: 'Ne démarre plus', photoCount: 0 });
    expect(sparse.level).toBe('limited');
    expect(sparse.missing).toContain('exact_model');
    const detailed = assessDiagnosticEvidence({
      category: 'smartphone', brand: 'Samsung', model: 'Galaxy S24', issue: 'Écran noir',
      description: 'Depuis une chute hier, le téléphone vibre mais l’écran reste noir et les notifications arrivent.', photoCount: 2,
    });
    expect(detailed.level).toBe('strong');
    expect(detailed.score).toBeGreaterThan(sparse.score);
    expect(detailed.missing).toEqual([]);
  });


  it('builds targeted and bounded follow-up questions from the reported symptom', () => {
    const screen = buildDiagnosticFollowUpQuestions({ issue: 'Écran noir', description: 'Après une chute, le téléphone vibre mais écran noir', missing: ['exact_model', 'context'] });
    expect(screen.length).toBeGreaterThan(0);
    expect(screen.length).toBeLessThanOrEqual(5);
    expect(screen.some(question => question.toLowerCase().includes('vibre'))).toBe(true);
    expect(screen.some(question => question.toLowerCase().includes('référence exacte'))).toBe(true);
    const battery = buildDiagnosticFollowUpQuestions({ issue: 'Batterie gonflée', description: 'Le téléphone chauffe pendant la charge', missing: [] });
    expect(battery.some(question => question.toLowerCase().includes('accessoire de charge'))).toBe(true);
  });

  it('keeps historical diagnostic records valid when evidence metadata is absent', () => {
    const historical = { diagnosis: 'Hypothèse', checks: [], warnings: [], quoteDescription: 'Inspection à effectuer avant devis', minCents: null, maxCents: null };
    expect(diagnosticSchema.safeParse(historical).success).toBe(true);
  });

  it('rejects reversed and partially unknown quote ranges', () => {
    const result = { diagnosis: 'Hypothèse', checks: [], warnings: [], quoteDescription: 'Écran à examiner avant remplacement', minCents: 5000, maxCents: 9000 };
    expect(diagnosticSchema.safeParse(result).success).toBe(true);
    expect(diagnosticSchema.safeParse({ ...result, maxCents: 1000 }).success).toBe(false);
    expect(diagnosticSchema.safeParse({ ...result, maxCents: null }).success).toBe(false);
    expect(diagnosticSchema.safeParse({ ...result, minCents: null, maxCents: null }).success).toBe(true);
  });
});