import { describe, expect, it } from 'vitest';
import { repairQualityCheckGroups, repairQualityChecks, summarizeQualityControl, type QualityCheckStatus } from '@/lib/repair-quality-control';

describe('repair quality control', () => {
  it('pre-groups every quality check exactly once for efficient rendering', () => {
    const grouped = repairQualityCheckGroups.flatMap(group => group.checks);
    expect(grouped.map(check => check.id).sort()).toEqual(repairQualityChecks.map(check => check.id).sort());
  });

  it('starts incomplete and blocks handover', () => {
    const summary = summarizeQualityControl({});
    expect(summary.pending).toBe(repairQualityChecks.length);
    expect(summary.readyForHandover).toBe(false);
  });

  it('requires an explicit result for every check', () => {
    const statuses: Record<string, QualityCheckStatus> = Object.fromEntries(repairQualityChecks.map(check => [check.id, 'pass']));
    delete statuses['charging'];
    const summary = summarizeQualityControl(statuses);
    expect(summary.pending).toBe(1);
    expect(summary.readyForHandover).toBe(false);
  });

  it('does not mark a failed check as ready, and identifies critical failures', () => {
    const statuses: Record<string, QualityCheckStatus> = Object.fromEntries(repairQualityChecks.map(check => [check.id, 'pass']));
    statuses['thermal'] = 'fail';
    statuses['cameras'] = 'fail';
    const summary = summarizeQualityControl(statuses);
    expect(summary.failed).toBe(2);
    expect(summary.criticalFailures).toContain('thermal');
    expect(summary.criticalFailures).not.toContain('cameras');
    expect(summary.readyForHandover).toBe(false);
  });

  it('blocks not-applicable items until a written justification is supplied', () => {
    const statuses: Record<string, QualityCheckStatus> = Object.fromEntries(repairQualityChecks.map(check => [check.id, 'pass']));
    statuses['biometrics'] = 'not-applicable';
    const summary = summarizeQualityControl(statuses);
    expect(summary.missingJustifications).toContain('biometrics');
    expect(summary.readyForHandover).toBe(false);
  });

  it('allows not-applicable only with an explicit documented status', () => {
    const statuses: Record<string, QualityCheckStatus> = Object.fromEntries(repairQualityChecks.map(check => [check.id, 'pass']));
    statuses['biometrics'] = 'not-applicable';
    const summary = summarizeQualityControl(statuses, { biometrics: 'Fonction absente du modèle' });
    expect(summary.notApplicable).toBe(1);
    expect(summary.missingJustifications).toEqual([]);
    expect(summary.readyForHandover).toBe(true);
  });
});
