import { describe, expect, it } from 'vitest';
import { buildGuidedDiagnosticSummary, CONNECTION_CHECKS, CONNECTION_TYPES, DIAGNOSTIC_ACTIONS, DIAGNOSTIC_FOLLOW_UP, toggleDiagnosticAction } from '@/lib/diagnostic-intake';

describe('guided diagnostic intake', () => {
  it('adds symptom-specific questions for common repair issues', () => {
    expect(DIAGNOSTIC_FOLLOW_UP['Ne charge plus']).toContain('accessoires de charge');
    expect(DIAGNOSTIC_FOLLOW_UP['Écran cassé ou noir']).toContain('malgré l’écran');
  });

  it('creates a structured summary with checks and error codes', () => {
    const summary = buildGuidedDiagnosticSummary({
      symptoms: ['Ne charge plus'], since: 'Depuis quelques jours', context: 'Sans événement particulier',
      actions: [DIAGNOSTIC_ACTIONS[1]!], observation: 'Aucun voyant ne s’allume', errorCode: 'E-14', details: '',
    });
    expect(summary).toContain('Ne charge plus');
    expect(summary).toContain('câble ou chargeur compatible');
    expect(summary).toContain('Aucun voyant ne s’allume');
    expect(summary).toContain('E-14');
  });

  it('provides separate, privacy-conscious checks for each connection family', () => {
    expect(CONNECTION_TYPES).toHaveLength(5);
    expect(CONNECTION_CHECKS['Wi-Fi'].join(' ')).toContain('autre réseau Wi-Fi');
    expect(CONNECTION_CHECKS['Réseau mobile / appels'].join(' ')).toContain('SIM/eSIM');
    expect(CONNECTION_CHECKS['GPS / localisation'].join(' ')).toContain('coordonnées');
    expect(CONNECTION_CHECKS['Bluetooth'].length).toBeGreaterThan(1);
  });

  it('includes the selected connection family in the customer-facing summary', () => {
    const summary = buildGuidedDiagnosticSummary({ symptoms: ['Problème de connexion'], since: 'Aujourd’hui', context: '', actions: [], observation: '', errorCode: '', details: '', connectionType: 'Wi-Fi' });
    expect(summary).toContain('Connexion concernée : Wi-Fi');
  });

  it('keeps the no-action option mutually exclusive with other checks', () => {
    const none = toggleDiagnosticAction([], 'Aucune manipulation effectuée');
    expect(none).toEqual(['Aucune manipulation effectuée']);
    expect(toggleDiagnosticAction(none, DIAGNOSTIC_ACTIONS[0]!)).toEqual([DIAGNOSTIC_ACTIONS[0]]);
  });

  it('bounds the generated description to a safe size', () => {
    const summary = buildGuidedDiagnosticSummary({ symptoms: [], since: 'Aujourd’hui', context: '', actions: [], observation: 'x'.repeat(500), errorCode: '', details: 'y'.repeat(500) });
    expect(summary.length).toBeLessThanOrEqual(1800);
  });
});
