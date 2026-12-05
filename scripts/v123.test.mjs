import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V123 réutilise la base métier existante sans inventer de diagnostic confirmé', async () => {
  const ui = await read('src/components/site/DiagnosticAssistant.tsx');
  const knowledge = await read('src/lib/repair-knowledge.ts');
  assert.match(ui, /buildDiagnosticKnowledgeContext/);
  assert.match(knowledge, /export function buildDiagnosticKnowledgeContext/);
  assert.match(ui, /ne confirment pas la panne/);
});

test('V123 affiche des références pertinentes et leurs questions de clarification', async () => {
  const ui = await read('src/components/site/DiagnosticAssistant.tsx');
  assert.match(ui, /Références métier pertinentes/);
  assert.match(ui, /Questions à clarifier/);
  assert.match(ui, /article\.questions\.slice\(0, 3\)/);
});

test('V123 met les conditions d’arrêt et la sécurité en évidence', async () => {
  const ui = await read('src/components/site/DiagnosticAssistant.tsx');
  assert.match(ui, /Conditions d’arrêt \/ sécurité/);
  assert.match(ui, /article\.stopConditions\.slice\(0, 3\)/);
  assert.match(ui, /border-destructive\/30/);
});

test('V123 conserve les références fabricant comme autorité et limite le nombre d’articles', async () => {
  const ui = await read('src/components/site/DiagnosticAssistant.tsx');
  assert.match(ui, /documentation du fabricant/);
  assert.match(ui, /maxArticles: 3/);
});
