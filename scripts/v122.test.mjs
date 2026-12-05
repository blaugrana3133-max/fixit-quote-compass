import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V122 structure les hypothèses avec plausibilité qualitative et éléments manquants', async () => {
  const rules = await read('src/lib/diagnostic-rules.ts');
  const server = await read('src/lib/diagnostic.functions.ts');
  for (const key of ['supportingEvidence', 'missingEvidence', 'validation']) assert.match(rules, new RegExp(key));
  assert.match(rules, /z\.enum\(\['weak', 'possible', 'plausible'\]\)/);
  assert.match(server, /hypotheses: \{ type: 'array', maxItems: 4/);
});

test('V122 demande à l’IA de distinguer hypothèse, preuve et confirmation', async () => {
  const server = await read('src/lib/diagnostic.functions.ts');
  assert.match(server, /Plausibility is not a probability/);
  assert.match(server, /never invent numeric confidence/);
  assert.match(server, /safe validation step/);
});

test('V122 affiche les hypothèses et leurs éléments manquants sans masquer les limites', async () => {
  const ui = await read('src/components/site/DiagnosticAssistant.tsx');
  assert.match(ui, /Hypothèses à examiner/);
  assert.match(ui, /Éléments compatibles/);
  assert.match(ui, /À confirmer/);
  assert.match(ui, /pas une probabilité ni une confirmation de panne/);
});

test('V122 conserve la compatibilité des diagnostics historiques sans hypothèses', async () => {
  const rules = await read('src/lib/diagnostic-rules.ts');
  assert.match(rules, /hypotheses: z\.array\([\s\S]*?\.optional\(\)/);
  assert.match(rules, /evidence: z\.object\([\s\S]*?\.optional\(\)/);
});
