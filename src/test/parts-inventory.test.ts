// @ts-nocheck -- imported V84 code, strict typing pending
import { describe, expect, it } from 'vitest';
import { adjustPartQuantity, inventoryStorageKey, inventoryToCsv, lowStockItems, parseInventory, upsertPart, validatePartInput } from '@/lib/parts-inventory';

const input = { name: 'Écran iPhone', reference: 'SCR-01', quantity: 5, minimum: 2, unitPrice: 49.9 };

describe('parts inventory', () => {
  it('uses an owner-scoped storage key', () => {
    expect(inventoryStorageKey('Repair@example.com')).toContain('repair@example.com');
  });
  it('validates required names and integer quantities', () => {
    expect(validatePartInput({ ...input, name: ' ' })).toContain('obligatoire');
    expect(validatePartInput({ ...input, quantity: 1.5 })).toContain('entier');
    expect(validatePartInput(input)).toBeNull();
  });
  it('adds and updates an item without duplicating it', () => {
    const first = upsertPart([], input, '2026-01-01T00:00:00.000Z');
    const updated = upsertPart(first, { ...input, id: first[0].id, quantity: 3 }, '2026-01-02T00:00:00.000Z');
    expect(updated).toHaveLength(1);
    expect(updated[0].quantity).toBe(3);
    expect(updated[0].unitPriceCents).toBe(4990);
  });
  it('prevents negative stock and applies stock movements', () => {
    const first = upsertPart([], input);
    expect(adjustPartQuantity(first, first[0].id, -2)[0].quantity).toBe(3);
    expect(() => adjustPartQuantity(first, first[0].id, -6)).toThrow('Stock insuffisant');
  });
  it('detects low stock at or below the threshold', () => {
    const first = upsertPart([], { ...input, quantity: 2 });
    expect(lowStockItems(first)).toHaveLength(1);
  });
  it('ignores malformed persisted data and exports escaped CSV', () => {
    expect(parseInventory('{bad json')).toEqual([]);
    const first = upsertPart([], { ...input, name: 'Écran; "premium"' });
    const csv = inventoryToCsv(first);
    expect(csv).toContain('"Écran; ""premium"""');
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const formula = inventoryToCsv(upsertPart([], { ...input, name: '=HYPERLINK(\"x\")' }));
    expect(formula).toContain("'=HYPERLINK");
  });
});
