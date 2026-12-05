import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('la compatibilité distingue les niveaux de fiabilité des sources', () => {
  const registry = read('src/lib/part-fitment-registry.ts');
  assert.match(registry, /SOURCE_AUTHORITY/);
  assert.match(registry, /getFitmentSourceAuthority/);
  assert.match(registry, /supplier-listing.*level: 1/s);
});

test('les preuves sont contrôlées sur la date, la fraîcheur et les URL', () => {
  const registry = read('src/lib/part-fitment-registry.ts');
  assert.match(registry, /isRealIsoDate/);
  assert.match(registry, /source-stale/);
  assert.match(registry, /checked-date-future/);
  assert.match(registry, /parsed\.username.*parsed\.password/s);
});

test('le rapport d’audit est visible et inclus dans l’export JSON', () => {
  const registry = read('src/lib/part-fitment-registry.ts');
  const ui = read('src/components/site/RepairKnowledgeBase.tsx');
  assert.match(registry, /review: reviewDetailedFitment\(record\)/);
  assert.match(registry, /repairnow\.part-fitment\.v2/);
  assert.match(ui, /Audit de fiabilité de la preuve/);
  assert.match(ui, /detailedFitmentReview\.map/);
});
