import { describe, expect, it } from 'vitest';
import { isOfficialManufacturerResource, manufacturerRepairResources, modelReferenceChecklist } from '@/lib/model-service-reference';

describe('model service reference', () => {
  it('provides official manufacturer portals with model-dependent scope', () => {
    expect(manufacturerRepairResources).toHaveLength(3);
    expect(manufacturerRepairResources.every(item => item.url.startsWith('https://'))).toBe(true);
    expect(manufacturerRepairResources.every(item => item.scope.length > 20)).toBe(true);
  });

  it('requires exact-model checks before relying on a manual', () => {
    expect(modelReferenceChecklist.length).toBe(6);
    expect(modelReferenceChecklist.join(' ').toLowerCase()).toContain('code modèle exact');
    expect(modelReferenceChecklist.join(' ').toLowerCase()).toContain('compatibilité');
  });

  it('accepts only HTTPS manufacturer domains for the matching brand', () => {
    expect(isOfficialManufacturerResource('https://support.apple.com/fr-fr/self-service-repair', 'apple')).toBe(true);
    expect(isOfficialManufacturerResource('http://support.apple.com/manual', 'apple')).toBe(false);
    expect(isOfficialManufacturerResource('https://example.com/apple', 'apple')).toBe(false);
    expect(isOfficialManufacturerResource('https://support.apple.com/', 'samsung')).toBe(false);
  });
});
