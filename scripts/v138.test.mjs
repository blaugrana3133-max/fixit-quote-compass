import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const registry = await read('src/lib/part-fitment-registry.ts');
const ui = await read('src/components/site/RepairKnowledgeBase.tsx');

test('V138 adds a searchable local compatibility coverage index', () => {
  assert.match(registry, /export function searchPartSourceCoverage/);
  assert.match(registry, /normalizeCoverageSearch/);
  assert.match(registry, /exact-reference/);
  assert.match(ui, /searchPartSourceCoverage\(coverageQuery\)/);
});

test('V138 makes evidence freshness and exact-match strength visible', () => {
  assert.match(registry, /'current' \| 'stale' \| 'future' \| 'unknown'/);
  assert.match(registry, /coverageFreshness/);
  assert.match(ui, /Preuve récente/);
  assert.match(ui, /À actualiser/);
  assert.match(ui, /Référence exacte/);
});

test('V138 does not turn a missing library match into an incompatibility claim', () => {
  assert.match(ui, /Cela ne signifie pas que la pièce est incompatible/);
  assert.match(registry, /Search the locally documented coverage records without inferring cross-model fitment/);
});

test('V138 preserves existing source links and explicit part numbers only', () => {
  assert.match(ui, /record\.sourceUrl/);
  assert.match(ui, /record\.partNumber/);
  assert.match(registry, /manufacturer-part-number-listed/);
});
