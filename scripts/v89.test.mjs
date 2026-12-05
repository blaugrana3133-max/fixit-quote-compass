import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('la restitution exige une justification pour chaque contrôle non applicable', () => {
  const helper = read('src/lib/repair-quality-control.ts');
  const ui = read('src/components/site/RepairKnowledgeBase.tsx');
  assert.match(helper, /missingJustifications/);
  assert.match(helper, /notes\[item\.check\.id\].*length < 8/);
  assert.match(helper, /missingJustifications\.length === 0/);
  assert.match(ui, /Justification obligatoire/);
});

test('un échec, critique ou non, bloque la restitution', () => {
  const helper = read('src/lib/repair-quality-control.ts');
  assert.match(helper, /failed\.length === 0/);
  assert.match(helper, /criticalFailures/);
});

test('le contrôle qualité peut être exporté en JSON sans transmission réseau', () => {
  const ui = read('src/components/site/RepairKnowledgeBase.tsx');
  assert.match(ui, /schemaVersion: 1/);
  assert.match(ui, /repairnow-controle-qualite-/);
  assert.match(ui, /application\/json/);
  assert.doesNotMatch(ui, /fetch\([^)]*quality/i);
});
