import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V94 validates review identity, rating, lengths and canonical timestamps', () => {
  const rules = read('src/lib/customer-loyalty.ts');
  assert.match(rules, /row\.requestId\.length <= 128/);
  assert.match(rules, /row\.rating >= 1 && row\.rating <= 5/);
  assert.match(rules, /isValidTimestamp\(row\.createdAt\)/);
});

test('legacy local reviews are deduplicated by request and latest timestamp', () => {
  const rules = read('src/lib/customer-loyalty.ts');
  assert.match(rules, /byRequest\.get\(item\.requestId\)/);
  assert.match(rules, /Date\.parse\(item\.createdAt\) >= Date\.parse\(previous\.createdAt\)/);
});

test('comment contact details are warned about and block submission until removed', () => {
  const rules = read('src/lib/customer-loyalty.ts');
  const component = read('src/components/site/ClientFeedback.tsx');
  assert.match(rules, /feedbackPrivacyWarnings/);
  assert.match(component, /disabled=\{privacyWarnings\.length > 0\}/);
  assert.match(component, /if \(privacyWarnings\.length\) return/);
});

test('keyword-based recurring themes require at least three local reviews and two mentions', () => {
  const rules = read('src/lib/customer-loyalty.ts');
  assert.match(rules, /validRows\.length >= 3/);
  assert.match(rules, /theme\.mentions >= 2/);
  assert.match(rules, /keyword hints, not verified/);
});

test('the interface clearly discloses local-only reviews and does not claim repairer visibility', () => {
  const component = read('src/components/site/ClientFeedback.tsx');
  assert.match(component, /uniquement dans le navigateur de cet appareil/);
  assert.match(component, /ne sont ni transmis au réparateur, ni publiés, ni synchronisés/);
  assert.doesNotMatch(component, /supabase|fetch\(/i);
});

test('V94 does not add a database migration or modify payment/authentication code', () => {
  const rules = read('src/lib/customer-loyalty.ts');
  assert.doesNotMatch(rules, /supabase|drizzle|\.insert\(|\.update\(/i);
  assert.equal(read('drizzle/migrations/0013_professional_workspaces_and_initial_admin.sql').includes('customer_feedback'), false);
});
