import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const server = await read('src/lib/admin-communication.functions.ts');
const component = await read('src/components/site/AdminCommunicationHub.tsx');
const route = await read('src/routes/_authenticated/admin-demandes.tsx');
const portal = await read('src/lib/remote-portal.functions.ts');
const pkg = JSON.parse(await read('package.json'));

test('V146 exposes a central inbox in the protected administration page', () => {
  assert.match(route, /AdminCommunicationHub/);
  assert.match(component, /Messagerie centralisée RepairNow/);
  assert.match(component, /Rechercher une conversation/);
});

test('V146 reads only the existing intervention and message records', () => {
  assert.match(server, /from\('repair_messages'\)/);
  assert.match(server, /from\('repair_interventions'\)/);
  assert.match(server, /from\('repair_requests'\)/);
  assert.match(server, /from\('repairer_profiles'\)/);
  assert.doesNotMatch(server, /\.insert\(\{[^}]*new_table/i);
});

test('V146 protects inbox access and sending with the admin authorization check', () => {
  assert.equal((server.match(/authorize\('remove'\)/g) ?? []).length, 2);
  assert.equal((server.match(/access\.role !== 'admin'/g) ?? []).length, 2);
  assert.match(server, /sender_id: access\.userId/);
  assert.match(server, /\['assigned', 'accepted', 'in_progress'\]/);
});

test('V146 sends through the existing repair_messages conversation and does not create external delivery', () => {
  assert.match(server, /from\('repair_messages'\)\.insert/);
  assert.match(component, /Le message sera visible par les participants/);
  assert.doesNotMatch(server, /sendgrid|twilio|resend|nodemailer|fetch\(/i);
});

test('V146 refreshes while visible and disables sending for closed interventions', () => {
  assert.match(component, /setInterval/);
  assert.match(component, /document\.visibilityState === 'visible'/);
  assert.match(component, /consultation seule, envoi désactivé/);
});

test('V146 preserves migrations and Stripe implementation', async () => {
  const migrations = await readdir(new URL('drizzle/migrations/', root));
  assert.equal(migrations.some(file => file.toLowerCase().includes('v146')), false);
  assert.match(pkg.scripts['test:v146'], /scripts\/v146\.test\.mjs/);
  assert.ok((await read('src/lib/stripe-checkout-rules.ts')).length > 0);
  assert.match(portal, /createQuoteCheckout/);
});
