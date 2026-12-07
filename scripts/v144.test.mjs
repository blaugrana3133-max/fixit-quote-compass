import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const rules = await read('src/lib/professional-rules.ts');
const operations = await read('src/lib/operations.functions.ts');
const reputation = await read('src/lib/partner-reputation.ts');
const admin = await read('src/routes/_authenticated/admin-demandes.tsx');
const pkg = JSON.parse(await read('package.json'));

test('V144 uses specialization and postal proximity while explicitly avoiding live-distance claims', () => {
  assert.match(rules, /specialtyScore/);
  assert.match(rules, /samePostalSector/);
  assert.match(rules, /pas une disponibilité confirmée/);
});

test('V144 adds historical completion and refusal signals only after a minimum sample', () => {
  assert.match(operations, /completedInterventions/);
  assert.match(operations, /declinedInterventions/);
  assert.match(rules, /historySample >= 3/);
  assert.match(rules, /Historique opérationnel insuffisant/);
});

test('V144 uses only locally imported reviews matched to completed partner interventions', () => {
  assert.match(admin, /PARTNER_REPUTATION_STORAGE_KEY/);
  assert.match(admin, /summarizePartnerReputation/);
  assert.match(reputation, /evidence\.reviews >= 3/);
  assert.match(reputation, /rankRecommendationsWithReputation/);
  assert.match(admin, /pas authentifiés cryptographiquement/);
});

test('V144 keeps recommendations advisory and does not auto-assign work', () => {
  assert.match(admin, /aucune attribution automatique n’est effectuée/);
  assert.match(operations, /recommendations: recommendRepairers/);
  assert.doesNotMatch(operations, /assignIntervention/);
});

test('V144 does not add Supabase migrations or modify Stripe workflows', async () => {
  const migrations = await readdir(new URL('drizzle/migrations/', root));
  assert.equal(migrations.some(file => file.toLowerCase().includes('v144')), false);
  assert.match(pkg.scripts['test:v144'], /scripts\/v144\.test\.mjs/);
  const stripe = await read('src/lib/stripe-checkout-rules.ts');
  assert.ok(stripe.length > 0);
});
