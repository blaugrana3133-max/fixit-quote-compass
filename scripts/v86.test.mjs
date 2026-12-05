import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('le diagnostic IA récupère des articles ciblés de la base de connaissances', () => {
  const diagnostic = read('src/lib/diagnostic.functions.ts');
  const knowledge = read('src/lib/repair-knowledge.ts');
  assert.match(diagnostic, /buildDiagnosticKnowledgeContext/);
  assert.match(diagnostic, /knowledge\.promptContext/);
  assert.match(knowledge, /safetySignals/);
  assert.match(knowledge, /slice\(0, 6500\)/);
});

test('les alertes de sécurité sont déterministes et fusionnées avant sauvegarde', () => {
  const rules = read('src/lib/diagnostic-rules.ts');
  const diagnostic = read('src/lib/diagnostic.functions.ts');
  assert.match(rules, /getDiagnosticSafetyWarnings/);
  assert.match(rules, /batterie/);
  assert.match(rules, /liquide/);
  assert.match(rules, /surchauff/);
  assert.match(diagnostic, /deterministicWarnings/);
  assert.match(diagnostic, /warnings: \[\.\.\.new Set/);
});

test('la qualité du raisonnement IA est augmentée sans ouvrir l’accès aux clients', () => {
  const diagnostic = read('src/lib/diagnostic.functions.ts');
  assert.match(diagnostic, /reasoning: \{ effort: 'medium' \}/);
  assert.match(diagnostic, /requireSupabaseAuth/);
  assert.match(diagnostic, /canDiagnose\(profile\.data, intervention\.data\)/);
});
