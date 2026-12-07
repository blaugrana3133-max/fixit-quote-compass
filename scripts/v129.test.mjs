import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const root = fileURLToPath(new URL('..', import.meta.url));
function runModule(code) {
  return execFileSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', code], { cwd: root, encoding: 'utf8' }).trim();
}

const validSession = {
  id: 'cs_test_abc123', payment_status: 'paid', amount_total: 12990, currency: 'eur',
  client_reference_id: 'user-1', metadata: { user_id: 'user-1', quote_id: 'quote-1' },
};

test('V129 accepte un paiement uniquement si toutes les références Stripe correspondent', () => {
  const result = JSON.parse(runModule(`import { isValidPaidQuoteCheckoutSession as valid } from './src/lib/stripe-checkout-rules.ts'; const base=${JSON.stringify(validSession)}; const expected={sessionId:'cs_test_abc123',userId:'user-1',quoteId:'quote-1',amountCents:12990}; const changes=[{amount_total:12989}, {currency:'usd'}, {client_reference_id:'other'}, {metadata:{user_id:'other',quote_id:'quote-1'}}, {metadata:{user_id:'user-1',quote_id:'other'}}, {payment_status:'unpaid'}, {id:'cs_test_other'}]; console.log(JSON.stringify([valid(base,expected),...changes.map(change=>valid({...base,...change},expected)),valid(base,{...expected,amountCents:0})]));`));
  assert.deepEqual(result, [true, false, false, false, false, false, false, false, false]);
});

test('V129 vérifie le devis accepté et le propriétaire avant de confirmer le paiement', async () => {
  const source = await read('src/lib/remote-portal.functions.ts');
  assert.match(source, /\.select\('id,amount_cents,status,intervention_id'\)/);
  assert.match(source, /quote\.data\.status !== 'accepted'/);
  assert.match(source, /intervention\.data\?\.client_id !== context\.userId/);
  assert.match(source, /isValidPaidQuoteCheckoutSession\(session/);
  assert.match(source, /p_session: data\.sessionId/);
});

test('V129 applique les mêmes contrôles lors de la synchronisation du portail', async () => {
  const source = await read('src/lib/professional.functions.ts');
  assert.match(source, /pendingQuotes[\s\S]*?amount_cents,status,intervention_id/);
  assert.match(source, /clientInterventionIds\.has\(quote\.intervention_id\)/);
  assert.match(source, /isValidPaidQuoteCheckoutSession\(session/);
  assert.match(source, /p_session:payment\.session_id/);
});

test('V129 refuse les montants de devis invalides avant la création du Checkout', async () => {
  const source = await read('src/lib/remote-portal.functions.ts');
  assert.match(source, /Number\.isSafeInteger\(quote\.data\.amount_cents\)/);
  assert.match(source, /quote\.data\.amount_cents <= 0/);
});

test('V129 conserve Stripe, Supabase, les migrations et le design existants', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts['test:v129'], 'node --test scripts/v129.test.mjs');
  const source = await read('src/lib/remote-portal.functions.ts');
  assert.match(source, /https:\/\/api\.stripe\.com\/v1\/checkout\/sessions/);
  assert.match(source, /repairnow_record_checkout/);
  assert.match(source, /repairnow_mark_checkout_paid/);
  const { readdir } = await import('node:fs/promises');
  const migrationFiles = await readdir(new URL('../drizzle/migrations/', import.meta.url));
  assert.equal(migrationFiles.some(name => /v129/i.test(name)), false);
});
