import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('les recommandations utilisent uniquement les réparateurs vérifiés', () => {
  const operations = read('src/lib/operations.functions.ts');
  assert.match(operations, /from\('repairer_profiles'\).*eq\('verified', true\)/s);
  assert.match(operations, /recommendRepairers\(/);
});

test('le classement prend en compte spécialités, proximité administrative et charge active', () => {
  const rules = read('src/lib/professional-rules.ts');
  assert.match(rules, /specialtyScore/);
  assert.match(rules, /sameCity/);
  assert.match(rules, /sameDepartment/);
  assert.match(rules, /loadPenalty/);
  assert.match(rules, /Transparent shortlist only/);
});

test('les suggestions restent indicatives et ne déclenchent aucune attribution', () => {
  const ui = read('src/routes/_authenticated/admin-demandes.tsx');
  assert.match(ui, /Suggestion indicative uniquement/);
  assert.match(ui, /vérification manuelle/);
  assert.doesNotMatch(ui, /assignRepairer|createIntervention|update\(\{\s*repairer_id/);
});

test('les indicateurs de charge comptent uniquement les interventions actives', () => {
  const operations = read('src/lib/operations.functions.ts');
  assert.match(operations, /\['assigned', 'accepted', 'in_progress'\]/);
  assert.match(operations, /activeByRepairer/);
});

test('la présélection ne récupère pas les coordonnées privées des réparateurs', () => {
  const operations = read('src/lib/operations.functions.ts');
  assert.match(operations, /select\('id,company,city,postal_code,specialties'\)/);
  assert.doesNotMatch(operations, /select\('id,company,city,postal_code,specialties,email,phone'/);
});

test('un candidat sans spécialité correspondante est écarté', () => {
  const rules = read('src/lib/professional-rules.ts');
  assert.match(rules, /filter\(candidate => candidate\.hasSpecialtyMatch\)/);
});
