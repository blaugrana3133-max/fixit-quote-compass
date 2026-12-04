import { describe, expect, it } from 'vitest';
import { assessPartCompatibility, compatibilitySources, isHttpsSource, type PartCompatibilityRecord } from '@/lib/part-compatibility';

const base: PartCompatibilityRecord = {
  brand: 'Samsung', model: 'Galaxy exemple', modelCode: 'SM-X000', variant: 'Europe',
  partType: 'Batterie', partNumber: 'EB-X000', supplier: 'Fournisseur test',
  sourceUrl: 'https://example.com/part', evidence: 'exact-model-listed',
};

describe('part compatibility evidence workflow', () => {
  it('does not assess a record until the identifying fields and source are present', () => {
    expect(assessPartCompatibility({ ...base, modelCode: '' })).toBe('incomplete');
    expect(assessPartCompatibility({ ...base, sourceUrl: '' })).toBe('incomplete');
  });
  it('keeps name-only matches explicitly unverified', () => {
    expect(assessPartCompatibility({ ...base, evidence: 'name-only' })).toBe('name-only-unverified');
  });
  it('distinguishes listed, supplier-confirmed, absent and mismatched evidence', () => {
    expect(assessPartCompatibility(base)).toBe('listed-needs-crosscheck');
    expect(assessPartCompatibility({ ...base, evidence: 'supplier-confirmed' })).toBe('supplier-confirmed-needs-crosscheck');
    expect(assessPartCompatibility({ ...base, evidence: 'not-listed' })).toBe('not-listed');
    expect(assessPartCompatibility({ ...base, evidence: 'mismatch' })).toBe('incompatible');
  });
  it('provides HTTPS references and rejects non-HTTPS sources', () => {
    expect(compatibilitySources.length).toBeGreaterThanOrEqual(2);
    expect(compatibilitySources.every(source => isHttpsSource(source.url))).toBe(true);
    expect(isHttpsSource('http://example.com')).toBe(false);
    expect(isHttpsSource('not a url')).toBe(false);
  });
});
