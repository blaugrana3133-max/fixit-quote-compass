import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const rules = await read('src/lib/marketplace-operations.ts');
const component = await read('src/components/site/MarketplaceOperationsDashboard.tsx');
const server = await read('src/lib/professional.functions.ts');
const admin = await read('src/routes/_authenticated/admin-professionnels.tsx');
const pkg = JSON.parse(await read('package.json'));

test('V142 adds an admin-only operational marketplace dashboard', () => {
  assert.match(admin, /MarketplaceOperationsDashboard/);
  assert.match(server, /authorize\('remove'\)/);
  assert.match(component, /RepairNow orchestre les dossiers/);
});
test('V142 measures partner activity, completion and internal attention thresholds', () => {
  assert.match(rules, /activeStatuses/);
  assert.match(rules, /completionHoursById/);
  assert.match(rules, /overdueCount/);
  assert.match(component, /Durée moyenne/);
});
test('V142 attributes paid volume and theoretical commission through quote and intervention links', () => {
  assert.match(server, /repair_payments/);
  assert.match(rules, /seenPaidQuotes/);
  assert.match(rules, /commissionCents/);
  assert.match(component, /Commission plateforme théorique/);
});
test('V142 reads intervention history without changing payment or assignment workflows', () => {
  assert.match(server, /repair_intervention_history/);
  assert.match(server, /repairer_id,status,created_at/);
  assert.match(admin, /assignIntervention/);
});
test('V142 does not invent centralized customer satisfaction data', () => {
  assert.match(component, /Non disponible en données centralisées/);
  assert.match(component, /stockés localement dans le navigateur du client/);
});
test('V142 preserves project scripts and existing integrations', () => {
  assert.ok(pkg.scripts.build);
  assert.ok(pkg.scripts['test:regression']);
  assert.match(server, /repair_payments/);
  assert.match(admin, /PlatformEconomics/);
});
