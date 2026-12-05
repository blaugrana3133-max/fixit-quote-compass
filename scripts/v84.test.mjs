import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('le module fournisseurs et rentabilité est relié à l’espace professionnel vérifié', () => {
  const workspace = read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(workspace, /const SuppliersProfitability = lazy/);
  assert.match(workspace, /data\.profile\?\.verified&&<DeferredWorkspacePanel title=\"Rentabilité fournisseurs\"><SuppliersProfitability/);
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
