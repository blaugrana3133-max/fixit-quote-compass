import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const rules = await read('src/lib/follow-up-rules.ts');
const operations = await read('src/lib/operations.functions.ts');
const admin = await read('src/routes/_authenticated/admin-demandes.tsx');
const component = await read('src/components/site/AdminFollowUpQueue.tsx');
const pkg = JSON.parse(await read('package.json'));

test('V145 uses existing intervention history and the current status timestamp', () => {
  assert.match(operations, /repair_intervention_history/);
  assert.match(operations, /historyByIntervention/);
  assert.match(rules, /latest\?\.time \?\? parsedTime\(intervention\.createdAt\)/);
});

test('V145 defines explicit thresholds for assignment, acceptance and progress', () => {
  assert.match(rules, /nouvelle: 24/);
  assert.match(rules, /assigned: 24/);
  assert.match(rules, /accepted: 48/);
  assert.match(rules, /in_progress: 72/);
  assert.match(rules, /declined: 0/);
});

test('V145 offers a manual action queue and partner/client follow-up templates', () => {
  assert.match(admin, /AdminFollowUpQueue/);
  assert.match(component, /Copier le message/);
  assert.match(component, /Marquer relance effectuée/);
  assert.match(rules, /followUpMessage/);
});

test('V145 records follow-up actions only in local browser storage', () => {
  assert.match(component, /localStorage\.setItem/);
  assert.match(component, /repairnow\.admin\.followups\.v145/);
  assert.match(component, /Aucun message n’est envoyé automatiquement/);
  assert.doesNotMatch(operations, /send.*message|send.*email/i);
});

test('V145 keeps prioritization transparent and excludes completed cases', () => {
  assert.match(rules, /priority: 'normal' \| 'high' \| 'urgent'/);
  assert.match(rules, /status === 'completed'/);
  assert.match(rules, /result\.sort/);
});

test('V145 does not add Supabase migrations or modify Stripe rules', async () => {
  const migrations = await readdir(new URL('drizzle/migrations/', root));
  assert.equal(migrations.some(file => file.toLowerCase().includes('v145')), false);
  assert.match(pkg.scripts['test:v145'], /scripts\/v145\.test\.mjs/);
  assert.ok((await read('src/lib/stripe-checkout-rules.ts')).length > 0);
});
