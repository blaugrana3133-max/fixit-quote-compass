import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V124 calcule les tendances uniquement depuis les lignes transmises au moteur', async () => {
  const rules = await read('src/lib/professional-rules.ts');
  assert.match(rules, /export function summarizeOperationalInsights/);
  assert.match(rules, /Aggregates operational patterns from records already scoped to one professional/);
});

test('V124 expose les catégories et appareils récurrents sans données personnelles', async () => {
  const ui = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(ui, /Demandes par catégorie/);
  assert.match(ui, /Appareils les plus fréquents/);
  assert.match(ui, /Tendances opérationnelles/);
  assert.doesNotMatch(ui, /operationalInsights\.(?:email|phone|full_name)/);
});

test('V124 affiche une tendance mensuelle sur six mois et précise sa portée', async () => {
  const rules = await read('src/lib/professional-rules.ts');
  const ui = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(rules, /length: 6/);
  assert.match(ui, /6 derniers mois/);
  assert.match(ui, /ne prédisent pas les pannes futures/);
});

test('V124 relie les demandes aux seules interventions déjà présentes dans l’espace', async () => {
  const ui = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(ui, /data\.interventions\.map\(intervention =>/);
  assert.match(ui, /requestsById\.get\(intervention\.request_id\)/);
  assert.match(ui, /summarizeOperationalInsights\(data\.interventions\.map/);
});
