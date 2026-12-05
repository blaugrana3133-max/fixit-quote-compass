import { describe, expect, it } from 'vitest';
import {
  arePartReferencesIdentical,
  assessDetailedFitment,
  EMPTY_DETAILED_FITMENT,
  FITMENT_CHECKS,
  FITMENT_RESEARCH_SOURCES,
  getFitmentSourceAuthority,
  reviewDetailedFitment,
  findPartIdentifierProfile,
  PART_IDENTIFIER_PROFILES,
  PART_SOURCE_CATALOGS,
  VERIFIED_PART_SOURCE_COVERAGE,
  isSecureSourceUrl,
  normalizePartReference,
  type DetailedPartFitmentRecord,
} from '@/lib/part-fitment-registry';

const complete: DetailedPartFitmentRecord = {
  ...EMPTY_DETAILED_FITMENT,
  category: 'smartphones', brand: 'Example', model: 'Device X', modelCode: 'EX-X100-EU',
  productionYear: '2024', region: 'EU', hardwareRevision: 'Rev B', partType: 'Display assembly',
  oemPartNumber: 'EX 100-ABC', replacementPartNumber: 'EX100ABC', supersedes: 'Aucune supersession indiquée — non applicable selon la source', supplierSku: 'SUP-42',
  connector: 'FPC 40 pins', dimensions: 'Exact drawing checked', sourceType: 'manufacturer-catalog',
  sourceTitle: 'Official spare parts catalog', sourceUrl: 'https://manufacturer.example/parts',
  checkedOn: '2026-12-03', evidence: 'exact-model-listed',
  checks: { exactModel: true, region: true, revision: true, connector: true, dimensions: true, supersession: true },
};

describe('model-to-part fitment registry', () => {
  it('normalizes reference formatting without confusing different part numbers', () => {
    expect(normalizePartReference('AB-12 / c.3')).toBe('AB12C3');
    expect(arePartReferencesIdentical('AB-12', 'ab 12')).toBe(true);
    expect(arePartReferencesIdentical('AB-12', 'AB-13')).toBe(false);
    expect(arePartReferencesIdentical('', 'AB-12')).toBe(false);
  });

  it('requires traceable model, part, source and date fields', () => {
    expect(assessDetailedFitment(complete)).toBe('official-model-listed-needs-final-validation');
    expect(assessDetailedFitment({ ...complete, modelCode: '' })).toBe('incomplete');
    expect(assessDetailedFitment({ ...complete, sourceUrl: 'http://manufacturer.example/parts' })).toBe('incomplete');
    expect(assessDetailedFitment({ ...complete, checkedOn: '' })).toBe('incomplete');
  });

  it('never promotes supplier-only or independent evidence to manufacturer-listed status', () => {
    expect(assessDetailedFitment({ ...complete, evidence: 'supplier-confirmed' })).toBe('supplier-confirmed-needs-oem-crosscheck');
    expect(assessDetailedFitment({ ...complete, sourceType: 'independent-catalog' })).toBe('catalog-listed-needs-technical-validation');
    expect(assessDetailedFitment({ ...complete, checks: { ...complete.checks, connector: false } })).toBe('catalog-listed-needs-technical-validation');
    expect(assessDetailedFitment({ ...complete, connector: '' })).toBe('catalog-listed-needs-technical-validation');
    expect(assessDetailedFitment({ ...complete, supersedes: '' })).toBe('catalog-listed-needs-technical-validation');
  });

  it('does not promote a replacement-only number to manufacturer OEM evidence', () => {
    expect(assessDetailedFitment({ ...complete, oemPartNumber: '', replacementPartNumber: 'SUP-42' })).toBe('catalog-listed-needs-technical-validation');
    expect(assessDetailedFitment({ ...complete, oemPartNumber: '', replacementPartNumber: '' })).toBe('incomplete');
  });

  it('preserves explicit negative evidence and name-only uncertainty', () => {
    expect(assessDetailedFitment({ ...complete, evidence: 'mismatch' })).toBe('incompatible');
    expect(assessDetailedFitment({ ...complete, evidence: 'not-listed' })).toBe('not-listed');
    expect(assessDetailedFitment({ ...complete, evidence: 'name-only' })).toBe('name-only-unverified');
  });

  it('keeps the first public-source batch traceable and avoids fabricated part numbers', () => {
    expect(VERIFIED_PART_SOURCE_COVERAGE.length).toBeGreaterThanOrEqual(10);
    expect(new Set(VERIFIED_PART_SOURCE_COVERAGE.map(record => record.id)).size).toBe(VERIFIED_PART_SOURCE_COVERAGE.length);
    expect(VERIFIED_PART_SOURCE_COVERAGE.every(record => record.brand && record.model && record.modelCode && record.sourceTitle && record.note && isSecureSourceUrl(record.sourceUrl) && /^\d{4}-\d{2}-\d{2}$/.test(record.checkedOn))).toBe(true);
    const lenovo = VERIFIED_PART_SOURCE_COVERAGE.find(record => record.id === 'lenovo-81mc-lcd-cover');
    expect(lenovo?.partNumber).toBe('5CB0T70888');
    expect(lenovo?.modelCode).toBe('81MC');
    const dell5440 = VERIFIED_PART_SOURCE_COVERAGE.find(record => record.id === 'dell-latitude-5440-official-parts-route');
    expect(dell5440?.coverage).toBe('manufacturer-model-range-covered');
    expect(dell5440?.partFamilies).toContain('Écrans LCD');
    expect(dell5440?.partNumber).toBeUndefined();
    expect(VERIFIED_PART_SOURCE_COVERAGE.filter(record => record.partNumber).every(record => record.coverage === 'manufacturer-part-number-listed')).toBe(true);
    expect(VERIFIED_PART_SOURCE_COVERAGE.some(record => record.id === 'fairphone-5-parts' && record.partFamilies.includes('Port USB-C'))).toBe(true);
    expect(VERIFIED_PART_SOURCE_COVERAGE.some(record => record.id === 'samsung-s21-repair-parts' && record.partFamilies.includes('Kit Octa (ensemble écran et batterie)'))).toBe(true);
    const xiaomi15 = VERIFIED_PART_SOURCE_COVERAGE.find(record => record.id === 'xiaomi-15-authorized-catalogue-parts');
    expect(xiaomi15?.coverage).toBe('authorized-distributor-part-listed');
    expect(xiaomi15?.partFamilies).toContain('Module écran AMOLED');
    expect(VERIFIED_PART_SOURCE_COVERAGE.find(record => record.id === 'redmi-a5-authorized-catalogue-parts')?.partFamilies).toContain('Batterie');
    expect(VERIFIED_PART_SOURCE_COVERAGE.find(record => record.id === 'dyson-dc35-community-parts')?.coverage).toBe('independent-declared-fit-not-verified');
    expect(VERIFIED_PART_SOURCE_COVERAGE.find(record => record.id === 'miele-triflex-hx1-community-parts')?.partFamilies).toContain('Engrenage d’entraînement de brosse / Brush Drive Gear');
    const samsung = VERIFIED_PART_SOURCE_COVERAGE.find(record => record.id === 'samsung-multi-device-official-parts-list');
    expect(samsung?.coverage).toBe('manufacturer-repair-catalogue-listed');
    expect(samsung?.partFamilies.some(value => value.includes('Galaxy Book'))).toBe(true);
    expect(samsung?.partFamilies.some(value => value.includes('Lave-vaisselle'))).toBe(true);
    const bosch = VERIFIED_PART_SOURCE_COVERAGE.find(record => record.id === 'bosch-home-appliances-official-parts-families');
    expect(bosch?.modelCode).toContain('E-Nr');
    expect(bosch?.partFamilies.some(value => value.includes('AquaStop'))).toBe(true);
    const djiRecords = VERIFIED_PART_SOURCE_COVERAGE.filter(record => record.id.startsWith('dji-') && record.id.endsWith('-official-repair-manual'));
    expect(djiRecords.length).toBe(10);
    expect(djiRecords.every(record => record.coverage === 'manufacturer-repair-catalogue-listed' && record.sourceUrl.includes('support.dji.com'))).toBe(true);
    expect(VERIFIED_PART_SOURCE_COVERAGE.every(record => record.id && record.brand && record.model && record.modelCode && record.sourceTitle && record.note && isSecureSourceUrl(record.sourceUrl) && /^\d{4}-\d{2}-\d{2}$/.test(record.checkedOn))).toBe(true);
  });

  it('provides manufacturer/distributor lookup routes with secure URLs', () => {
    expect(PART_SOURCE_CATALOGS.length).toBeGreaterThanOrEqual(17);
    expect(new Set(PART_SOURCE_CATALOGS.map(source => source.id)).size).toBe(PART_SOURCE_CATALOGS.length);
    expect(PART_SOURCE_CATALOGS.every(source => source.brand && source.scope && source.sourceType && isSecureSourceUrl(source.url))).toBe(true);
    expect(PART_SOURCE_CATALOGS.some(source => source.id === 'bosch-home-parts')).toBe(true);
    expect(PART_SOURCE_CATALOGS.some(source => source.id === 'samsung-official-parts-list')).toBe(true);
    expect(PART_SOURCE_CATALOGS.some(source => source.id === 'tecdoc-catalogue' && source.sourceType.includes('licence'))).toBe(true);
  });

  it('provides identifier workflows without storing personal device identifiers', () => {
    expect(PART_IDENTIFIER_PROFILES.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PART_IDENTIFIER_PROFILES.map(profile => profile.id)).size).toBe(PART_IDENTIFIER_PROFILES.length);
    expect(PART_IDENTIFIER_PROFILES.every(profile => profile.brand && profile.scope && profile.primaryIdentifier && profile.additionalIdentifiers.length > 0 && profile.verificationRule && profile.privacyRule && isSecureSourceUrl(profile.sourceUrl))).toBe(true);
    expect(findPartIdentifierProfile('Dell')?.primaryIdentifier).toContain('Service Tag');
    expect(findPartIdentifierProfile('bosch')?.primaryIdentifier).toContain('E-Nr');
    expect(findPartIdentifierProfile('unknown-brand')).toBeUndefined();
  });

  it('audits evidence freshness, date validity, source quality and missing cross-checks', () => {
    const now = new Date('2026-12-04T12:00:00.000Z');
    expect(reviewDetailedFitment(complete, now).some(issue => issue.severity === 'blocking')).toBe(false);
    expect(reviewDetailedFitment({ ...complete, checkedOn: '2025-01-01' }, now).some(issue => issue.code === 'source-stale')).toBe(true);
    expect(reviewDetailedFitment({ ...complete, checkedOn: '2026-02-31' }, now).some(issue => issue.code === 'checked-date-invalid')).toBe(true);
    expect(reviewDetailedFitment({ ...complete, checkedOn: '2027-01-01' }, now).some(issue => issue.code === 'checked-date-future')).toBe(true);
    expect(reviewDetailedFitment({ ...complete, sourceUrl: 'https://user:pass@example.com/parts' }, now).some(issue => issue.code === 'source-url-invalid')).toBe(true);
    expect(reviewDetailedFitment({ ...complete, checks: { ...complete.checks, connector: false } }, now).some(issue => issue.code === 'check-connector-pending')).toBe(true);
    expect(getFitmentSourceAuthority('manufacturer-catalog').level).toBeGreaterThan(getFitmentSourceAuthority('supplier-listing').level);
  });

  it('keeps reference sources secure and technical checks comprehensive', () => {
    expect(isSecureSourceUrl('https://example.com/part')).toBe(true);
    expect(isSecureSourceUrl('javascript:alert(1)')).toBe(false);
    expect(FITMENT_CHECKS.length).toBe(6);
    expect(FITMENT_RESEARCH_SOURCES.length).toBeGreaterThanOrEqual(20);
    expect(FITMENT_RESEARCH_SOURCES.every(source => isSecureSourceUrl(source.url))).toBe(true);
  });
});
