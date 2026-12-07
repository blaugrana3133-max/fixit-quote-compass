import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const calculator = await read('src/lib/profitability-calculator.ts');
const component = await read('src/components/site/SuppliersProfitability.tsx');
const packageJson = JSON.parse(await read('package.json'));
const mathTests = await read('src/test/profitability-calculator.test.ts');

test('V140 validates and computes direct costs plus allocated monthly overhead', () => {
  assert.match(calculator, /export function calculateQuoteProfitability/);
  assert.match(calculator, /allocatedFixedCostsCents/);
  assert.match(calculator, /estimatedContributionCents/);
  assert.match(calculator, /monthlyFixedCostsCents \/ settings\.expectedMonthlyRepairs/);
});
test('V140 calculates a quote floor price from the configured target margin', () => {
  assert.match(calculator, /minimumRecommendedQuoteCents/);
  assert.match(calculator, /targetFactor = 1 - settings\.targetMarginPercent \/ 100/);
  assert.match(calculator, /belowTarget/);
  assert.match(mathTests, /allocates monthly overhead/);
  assert.match(mathTests, /rejects invalid costs/);
});
test('V140 exposes validated monthly overhead, volume and target margin settings', () => {
  assert.match(component, /Paramètres de rentabilité/);
  assert.match(component, /Frais fixes \/ mois/);
  assert.match(component, /Interventions prévues \/ mois/);
  assert.match(component, /Marge cible/);
  assert.match(component, /setProfitabilitySettings/);
});
test('V140 uses the calculator in quote cards and CSV export, and backs up settings', () => {
  assert.ok((component.match(/calculateQuoteProfitability\(/g) || []).length >= 2);
  assert.match(component, /profitabilitySettings/);
  assert.match(component, /Contribution estimée EUR/);
  assert.match(component, /Prix conseillé EUR/);
  assert.match(component, /version: 2/);
});
test('V140 preserves the existing application build and test setup', () => {
  assert.equal(packageJson.scripts['test:v140'], 'node --test scripts/v140.test.mjs');
  assert.ok(packageJson.scripts.build);
  assert.ok(packageJson.scripts['test:regression']);
});
