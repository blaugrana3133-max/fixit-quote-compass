import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('les questions de suivi sont générées côté serveur depuis les symptômes et les informations manquantes', () => {
  const rules = read('src/lib/diagnostic-rules.ts');
  const server = read('src/lib/diagnostic.functions.ts');
  const ui = read('src/components/site/DiagnosticAssistant.tsx');
  assert.match(rules, /buildDiagnosticFollowUpQuestions/);
  assert.match(rules, /questions\.slice\(0, 5\)/);
  assert.match(server, /followUpQuestions: buildDiagnosticFollowUpQuestions/);
  assert.match(ui, /result\.followUpQuestions/);
  assert.match(ui, /ai\.followUpTitle/);
});

test('les questions sont facultatives pour préserver les anciens diagnostics', () => {
  const rules = read('src/lib/diagnostic-rules.ts');
  assert.match(rules, /followUpQuestions: z\.array\([\s\S]*?\.optional\(\)/);
});

test('les libellés de questions de suivi sont traduits', () => {
  const i18n = read('src/lib/i18n.tsx');
  assert.match(i18n, /"ai\.followUpTitle": "Questions techniques à poser"/);
  assert.match(i18n, /"ai\.followUpTitle": "Suggested technical follow-up questions"/);
});
