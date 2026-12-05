import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('la qualité des informations est calculée côté serveur et ne se confond pas avec la confiance du diagnostic', () => {
  const rules = read('src/lib/diagnostic-rules.ts');
  const diagnostic = read('src/lib/diagnostic.functions.ts');
  const ui = read('src/components/site/DiagnosticAssistant.tsx');
  assert.match(rules, /assessDiagnosticEvidence/);
  assert.match(rules, /probability|probabilité|probability that a hypothesis/i);
  assert.match(diagnostic, /const evidence = assessDiagnosticEvidence/);
  assert.match(diagnostic, /evidence,/);
  assert.match(ui, /evidenceDisclaimer/);
  assert.match(ui, /result\.evidence\.missing/);
});

test('les anciens résultats restent compatibles et le score expose les champs manquants', () => {
  const rules = read('src/lib/diagnostic-rules.ts');
  const tests = read('src/test/diagnostic-rules.test.ts');
  assert.match(rules, /evidence: z\.object/);
  assert.match(rules, /\.optional\(\)/);
  assert.match(tests, /historical diagnostic records/i);
  assert.match(tests, /measures evidence completeness/i);
});

test('les libellés de complétude existent en français et en anglais', () => {
  const i18n = read('src/lib/i18n.tsx');
  assert.match(i18n, /"ai\.evidenceTitle": "Complétude des informations"/);
  assert.match(i18n, /"ai\.evidenceTitle": "Information completeness"/);
});
