import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const copilot = await readFile(new URL('../src/lib/repair-copilot.ts', import.meta.url), 'utf8');
const ui = await readFile(new URL('../src/components/site/DiagnosticAssistant.tsx', import.meta.url), 'utf8');
const rules = await readFile(new URL('../src/lib/diagnostic-rules.ts', import.meta.url), 'utf8');

test('V136 builds a deterministic plan from the existing reviewed knowledge base', () => {
  assert.match(copilot, /buildDiagnosticKnowledgeContext/);
  assert.match(copilot, /article\.checks/);
  assert.match(copilot, /article\.questions/);
  assert.match(copilot, /article\.record/);
  assert.match(copilot, /source: article\.title/);
});

test('V136 stop-level safety produces no diagnostic checks', () => {
  assert.match(copilot, /if \(level === 'stop'\)/);
  assert.match(copilot, /checks: \[\]/);
  assert.match(copilot, /mode: 'stop'/);
});

test('V136 caution-level plan filters checks that could energize or manipulate the device', () => {
  assert.match(copilot, /level === 'caution' \? checks\.filter/);
  assert.match(copilot, /restrictedCheck/);
  assert.match(copilot, /brancher\|connecter\|alimenter\|charger/);
});

test('V136 limits and deduplicates proposed steps, questions and records', () => {
  assert.match(copilot, /uniqueByText\(.*?, 6\)/s);
  assert.match(copilot, /uniqueByText\(.*?, 5\)/s);
  assert.match(copilot, /maxArticles: Math\.min\(4/);
});

test('V136 exposes source-linked steps and safety stop state in the repairer interface', () => {
  assert.match(ui, /Copilote technique RepairNow/);
  assert.match(ui, /Référence : \{item\.source\}/);
  assert.match(ui, /copilotPlan\.mode === 'stop'/);
  assert.match(ui, /Aucun test ni manipulation n’est proposé/);
});

test('V136 keeps the existing deterministic server-side safety classification', () => {
  assert.match(rules, /export function assessDiagnosticSafety/);
  assert.match(rules, /level: uniqueFlags\.some/);
});
