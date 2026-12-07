import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const calculator = await read('src/lib/platform-economics.ts');
const component = await read('src/components/site/PlatformEconomics.tsx');
const admin = await read('src/routes/_authenticated/admin-professionnels.tsx');
const server = await read('src/lib/professional.functions.ts');
const partnerWorkspace = await read('src/components/site/ProfessionalWorkspace.tsx');
const packageJson = JSON.parse(await read('package.json'));

test('V141 models a remote marketplace commission rather than repair labour', () => {
  assert.match(calculator, /commissionRevenueCents/);
  assert.match(calculator, /estimatedPartnerPayoutCents/);
  assert.match(calculator, /estimatedContributionCents/);
  assert.doesNotMatch(component, /labourHours|hourlyRate|Heures|Taux \/h/);
});
test('V141 counts only confirmed paid transactions as collected revenue', () => {
  assert.match(server, /from\('repair_payments'\).*?\.eq\('status','paid'\)/s);
  assert.match(component, /item\.status === 'paid'/);
  assert.match(component, /acceptés mais non payés ne sont pas comptés/);
});
test('V141 estimates commission, processor fees, refunds and partner payout separately', () => {
  assert.match(calculator, /processorFeeCents/);
  assert.match(calculator, /refundCents/);
  assert.match(calculator, /partnerPayoutCents/);
  assert.match(component, /Remboursement réel saisi/);
  assert.match(component, /Reversement partenaire réel/);
});
test('V141 exposes the platform economics panel only in the protected administration route', () => {
  assert.match(admin, /PlatformEconomics/);
  assert.match(server, /authorize\('remove'\)/);
  assert.doesNotMatch(partnerWorkspace, /SuppliersProfitability|Rentabilité fournisseurs/);
});
test('V141 persists assumptions locally and clearly labels estimates', () => {
  assert.match(component, /localStorage\.setItem/);
  assert.match(component, /Valeurs indicatives/);
  assert.match(component, /Aucun transfert Stripe n'est déclenché/);
});
test('V141 preserves existing build and regression commands', () => {
  assert.equal(packageJson.scripts['test:v141'], 'node --test scripts/v141.test.mjs');
  assert.ok(packageJson.scripts.build);
  assert.ok(packageJson.scripts['test:regression']);
});
