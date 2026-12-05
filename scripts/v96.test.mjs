import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V96 adds owner-scoped local reservations and purchase-order tracking to the existing inventory', () => {
  const component = read('src/components/site/PartsInventory.tsx');
  assert.match(component, /:reservations:v1/);
  assert.match(component, /:orders:v1/);
  assert.match(component, /Réserver une pièce pour une intervention/);
  assert.match(component, /Commandes fournisseurs/);
  assert.match(component, /Sauvegarde complète JSON/);
  assert.match(component, /aucune commande n’est envoyée au fournisseur/i);
});

test('V96 accounts for active reservations before allowing another reservation', () => {
  const component = read('src/components/site/PartsInventory.tsx');
  const lib = read('src/lib/parts-procurement.ts');
  assert.match(lib, /reservedQuantity/);
  assert.match(lib, /availableQuantity/);
  assert.match(lib, /Stock disponible insuffisant après prise en compte des réservations/);
  assert.match(lib, /releaseReservation/);
  assert.match(component, /part\.quantity \+ delta < reservedQuantity/);
  assert.match(component, /quantité physique ne peut pas être inférieure/);
});

test('V96 receiving a purchase order updates stock once and only from pending state', () => {
  const lib = read('src/lib/parts-procurement.ts');
  assert.match(lib, /export function receivePurchaseOrder/);
  assert.match(lib, /order\.status !== 'ordered'/);
  assert.match(lib, /applyReceivedOrderToStock/);
  assert.match(lib, /Commande en attente introuvable ou déjà traitée/);
});

test('V96 validates supplier, quantity and calendar date for manual orders', () => {
  const lib = read('src/lib/parts-procurement.ts');
  assert.match(lib, /Le fournisseur est obligatoire/);
  assert.match(lib, /La quantité commandée doit être un entier positif/);
  assert.match(lib, /La date prévisionnelle est invalide/);
  assert.match(lib, /toISOString\(\)\.slice\(0, 10\) !== expectedDate/);
});

test('V96 keeps inventory operations local and does not add database migrations', () => {
  const component = read('src/components/site/PartsInventory.tsx');
  assert.match(component, /window\.localStorage/);
  assert.doesNotMatch(component, /supabase|fetch\(/i);
  assert.equal(read('drizzle/migrations/0013_professional_workspaces_and_initial_admin.sql').includes('purchase_orders'), false);
});
