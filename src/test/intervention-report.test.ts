import { describe, expect, it } from 'vitest';
import { buildInterventionReport } from '@/lib/intervention-report';

const base = {
  company: 'Atelier RepairNow', clientName: 'Camille', clientEmail: 'camille@example.test',
  device: 'Apple iPhone 13', issue: 'Ne charge plus', requestDescription: 'Le téléphone ne détecte plus le câble.',
  interventionStatus: 'Terminée', createdAt: '03/12/2026 10:00', diagnosis: 'Connecteur de charge encrassé et usé.',
  workPerformed: 'Nettoyage du connecteur et remplacement du module de charge.', partsUsed: 'Module de charge compatible',
  testsPerformed: 'Charge testée pendant 15 minutes.', recommendations: 'Éviter les environnements poussiéreux.',
  events: [{ status: 'Acceptée', created_at: '03/12/2026 10:30' }], locale: 'fr' as const,
};

describe('buildInterventionReport', () => {
  it('includes the customer, device, work and intervention history', () => {
    const report = buildInterventionReport(base);
    expect(report).toContain('Camille');
    expect(report).toContain('Apple iPhone 13');
    expect(report).toContain('remplacement du module de charge');
    expect(report).toContain('Acceptée');
  });

  it('normalizes line endings and trims user-entered content', () => {
    const report = buildInterventionReport({ ...base, diagnosis: '  Contrôle effectué.\r\nRésultat conforme.  ' });
    expect(report).toContain('Contrôle effectué.\nRésultat conforme.');
    expect(report).not.toContain('\r');
  });

  it('supports English labels and safe empty optional fields', () => {
    const report = buildInterventionReport({ ...base, locale: 'en', partsUsed: '', testsPerformed: '', recommendations: '' });
    expect(report).toContain('REPAIR REPORT');
    expect(report).toContain('Parts used:\n—');
  });
});
