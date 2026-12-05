import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V120 enrichit le pilotage financier avec des montants en centimes', async () => {
  const rules = await read('src/lib/professional-rules.ts');
  assert.match(rules, /totalQuotedCents/);
  assert.match(rules, /acceptedAmountCents/);
  assert.match(rules, /averageQuoteCents/);
  assert.match(rules, /Number\.isSafeInteger\(value\)/);
});

test('V120 limite les paiements confirmés aux devis du périmètre calculé', async () => {
  const rules = await read('src/lib/professional-rules.ts');
  assert.match(rules, /scopedQuoteIds\.has\(payment\.quote_id\)/);
  assert.match(rules, /paidQuoteIds\.size/);
});

test('V120 affiche les nouveaux indicateurs dans le tableau de bord professionnel', async () => {
  const workspace = await read('src/components/site/ProfessionalWorkspace.tsx');
  for (const label of ['Montant total proposé', 'Montant des devis acceptés', 'Valeur moyenne d’un devis']) {
    assert.ok(workspace.includes(label), `${label} doit être visible`);
  }
  assert.match(workspace, /Les indicateurs sont calculés uniquement sur les devis des interventions de cet espace/);
});

test('V120 conserve les protections, le chargement différé et les contrôles V119', async () => {
  const workspace = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(workspace, /class LazyModuleBoundary extends Component/);
  assert.match(workspace, /const PartsInventory = lazy\(/);
  assert.match(workspace, /aria-controls=\{panelId\}/);
  assert.match(workspace, /hidden=\{!open\}/);
});
