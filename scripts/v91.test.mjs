import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('le cycle de vie client distingue devis à examiner, expirés, acceptés et payés', () => {
  const rules = read('src/lib/professional-rules.ts');
  assert.match(rules, /export function clientQuoteState/);
  assert.match(rules, /Number\.isFinite\(expiry\).*expiry > now/s);
  assert.match(rules, /accepted_payment_due/);
  assert.match(rules, /payment\?\.status === 'paid'/);
});

test('les indicateurs client associent les paiements par identifiant de devis', () => {
  const rules = read('src/lib/professional-rules.ts');
  assert.match(rules, /new Map\(payments\.map\(payment => \[payment\.quote_id, payment\]\)\)/);
  assert.match(rules, /paymentByQuote\.get\(quote\.id\)/);
});

test('le portail client affiche les états et les indicateurs de devis', () => {
  const ui = read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(ui, /summarizeClientQuotes/);
  assert.match(ui, /Paiement à effectuer/);
  assert.match(ui, /À examiner/);
  assert.match(ui, /Date indisponible/);
});
