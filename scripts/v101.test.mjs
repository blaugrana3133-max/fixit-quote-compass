import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V101 affine le rapprochement postal sans inventer une distance kilométrique', () => {
  const rules = read('src/lib/professional-rules.ts');
  assert.match(rules, /samePostalSector/);
  assert.match(rules, /Même secteur de code postal/);
  assert.match(rules, /Même département/);
  assert.match(rules, /never assigns a repairer or claims geographic distance or live availability/);
});

test('V101 intègre le modèle en plus de la catégorie, marque et panne', () => {
  const rules = read('src/lib/professional-rules.ts');
  assert.match(rules, /request\.category, request\.brand, request\.issue, request\.model/);
});

test('V101 exclut les codes postaux invalides et conserve la charge active', () => {
  const rules = read('src/lib/professional-rules.ts');
  assert.match(rules, /test\(repairer\.postal_code\)/);
  assert.match(rules, /loadPenalty/);
  assert.match(rules, /activeInterventions/);
});

test('V101 conserve une présélection manuelle sans affectation automatique', () => {
  const ui = read('src/routes/_authenticated/admin-demandes.tsx');
  assert.match(ui, /Suggestion indicative uniquement/);
  assert.match(ui, /vérification manuelle/);
  assert.doesNotMatch(ui, /assignRepairer|createIntervention|update\(\{\s*repairer_id/);
});
