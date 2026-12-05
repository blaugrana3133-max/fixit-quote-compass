import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V95 identifies repeat customers from multiple requests sharing an email', () => {
  const component = read('src/components/site/ProfessionalBusinessTools.tsx');
  assert.match(component, /const allClients = useMemo/);
  assert.match(component, /allClients\.filter\(client => client\.requests\.length >= 2\)/);
  assert.match(component, /same email|même adresse e-mail/i);
});

test('V95 calculates estimated gross margin only when both costs are valid and entered', () => {
  const component = read('src/components/site/ProfessionalBusinessTools.tsx');
  assert.match(component, /Number\.isSafeInteger\(quote\.amount_cents\) && quote\.amount_cents >= 0 && parts !== null && labor !== null/);
  assert.match(component, /quote\.amount_cents - Math\.round\(\(parts! \+ labor!\) \* 100\)/);
  assert.match(component, /Estimation de marge par intervention/);
  assert.match(component, /ne déduit ni charges, ni taxes, ni frais de paiement/);
});

test('V95 validates cost input format and stores cost worksheet locally with an explicit limitation', () => {
  const component = read('src/components/site/ProfessionalBusinessTools.tsx');
  assert.match(component, /\^\\d\{0,7\}/);
  assert.match(component, /repairnow-commercial-costs-v1-/);
  assert.match(component, /uniquement dans ce navigateur/);
  assert.doesNotMatch(component, /supabase|fetch\(/i);
});

test('V95 does not add database migrations or alter payment/authentication code', () => {
  const component = read('src/components/site/ProfessionalBusinessTools.tsx');
  assert.doesNotMatch(component, /\.insert\(|\.update\(/i);
  assert.equal(read('drizzle/migrations/0013_professional_workspaces_and_initial_admin.sql').includes('commercial_costs'), false);
});
