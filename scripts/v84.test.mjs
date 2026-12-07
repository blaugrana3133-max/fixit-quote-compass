import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('le calcul de rentabilité des réparations n’est plus présenté comme un indicateur de l’exploitant de la plateforme', () => {
  const workspace = read('src/components/site/ProfessionalWorkspace.tsx');
  const admin = read('src/routes/_authenticated/admin-professionnels.tsx');
  assert.doesNotMatch(workspace, /SuppliersProfitability|Rentabilité fournisseurs/);
  assert.match(admin, /PlatformEconomics/);
});

test('les fiches fournisseurs et coûts sont isolés par compte et sauvegardables', () => {
  const component = read('src/components/site/SuppliersProfitability.tsx');
  assert.match(component, /repairnow-ops-v1-/);
  assert.match(component, /localStorage\.setItem/);
  assert.match(component, /application\/json/);
  assert.match(component, /safeArray/);
});

test('le calcul de marge est explicite et exclut les frais non saisis', () => {
  const component = read('src/components/site/SuppliersProfitability.tsx');
  assert.match(component, /quote\.amount_cents - cost\.partsCents - labour/);
  assert.match(component, /hors frais fixes, taxes et charges/);
});

test('les exports CSV neutralisent les cellules de formule', () => {
  const component = read('src/components/site/SuppliersProfitability.tsx');
  assert.ok(component.includes('.replace(/^[=+\\-@\\t\\r]/')); 
});
