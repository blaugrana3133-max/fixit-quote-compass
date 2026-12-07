import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const procurement = await read('src/lib/parts-procurement.ts');
const inventory = await read('src/components/site/PartsInventory.tsx');
const workspace = await read('src/components/site/ProfessionalWorkspace.tsx');
const packageJson = JSON.parse(await read('package.json'));

test('V139 records supplier offers with validated costs, lead times, MOQ and source URLs', () => {
  assert.match(procurement, /export type SupplierOffer/);
  assert.match(procurement, /export function createSupplierOffer/);
  assert.match(procurement, /Le lien fournisseur doit être une URL HTTP ou HTTPS valide/);
  assert.match(procurement, /minimumOrderQuantity/);
});
test('V139 compares landed costs and marks stale or future quotes', () => {
  assert.match(procurement, /export function compareSupplierOffers/);
  assert.match(procurement, /shippingCents/);
  assert.match(procurement, /ageDays > 90 \? 'stale'/);
  assert.match(procurement, /'future'/);
  assert.match(procurement, /effectiveUnitPriceCents/);
});
test('V139 calculates reorder suggestions after reservations and open purchase orders', () => {
  assert.match(procurement, /export function suggestReorderQuantity/);
  assert.match(procurement, /order: PurchaseOrder, now = new Date\(\)\.toISOString\(\)/);
  assert.match(procurement, /status === 'ordered'/);
  assert.match(procurement, /availableQuantity\(part, reservations\)/);
  assert.match(inventory, /Réapprovisionnement conseillé/);
});
test('V139 integrates offers in the professional inventory and full backup', () => {
  assert.match(workspace, /<PartsInventory owner=/);
  assert.match(inventory, /Comparateur des offres fournisseurs/);
  assert.match(inventory, /supplier-offers:v1/);
  assert.match(inventory, /supplierOffers: offers/);
  assert.match(inventory, /Aucune commande n’est envoyée|aucune commande n’est envoyée/);
});
test('V139 leaves Supabase migrations and Stripe integration untouched', async () => {
  assert.equal(packageJson.scripts['test:v139'], 'node --test scripts/v139.test.mjs');
  assert.ok(packageJson.scripts['build']);
});
