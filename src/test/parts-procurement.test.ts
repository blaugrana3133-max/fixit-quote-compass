import { describe, expect, it } from 'vitest';
import { upsertPart } from '@/lib/parts-inventory';
import { availableQuantity, cancelPurchaseOrder, createPurchaseOrder, createReservation, parsePurchaseOrders, parseReservations, receivePurchaseOrder, releaseReservation } from '@/lib/parts-procurement';

const part = upsertPart([], { name: 'Écran test', reference: 'LCD-01', quantity: 5, minimum: 1, unitPrice: 20 }, '2026-01-01T00:00:00.000Z')[0];

describe('parts reservations and procurement', () => {
  it('reserves only available stock and releases a reservation', () => {
    const one = createReservation([part], [], { partId: part.id, intervention: 'INT-001', quantity: 3 }, '2026-01-02T00:00:00.000Z', 'r1');
    expect(availableQuantity(part, one)).toBe(2);
    expect(() => createReservation([part], one, { partId: part.id, intervention: 'INT-002', quantity: 3 })).toThrow('Stock disponible insuffisant');
    expect(availableQuantity(part, releaseReservation(one, 'r1'))).toBe(5);
  });
  it('validates purchase order data and rejects impossible calendar dates', () => {
    expect(() => createPurchaseOrder([part], [], { partId: part.id, supplier: 'Fournisseur', quantity: 1, expectedDate: '2026-02-31' })).toThrow('date prévisionnelle');
    expect(() => createPurchaseOrder([part], [], { partId: part.id, supplier: '', quantity: 1, expectedDate: '' })).toThrow('fournisseur');
  });
  it('receives a pending order into stock and prevents a second receipt', () => {
    const orders = createPurchaseOrder([part], [], { partId: part.id, supplier: 'Fournisseur', quantity: 4, expectedDate: '2026-03-10' }, '2026-01-02T00:00:00.000Z', 'o1');
    const result = receivePurchaseOrder([part], orders, 'o1', '2026-01-03T00:00:00.000Z');
    expect(result.parts[0].quantity).toBe(9);
    expect(result.orders[0].status).toBe('received');
    expect(() => receivePurchaseOrder(result.parts, result.orders, 'o1')).toThrow('déjà traitée');
  });
  it('can cancel only pending orders and safely ignores malformed persisted records', () => {
    const orders = createPurchaseOrder([part], [], { partId: part.id, supplier: 'Fournisseur', quantity: 1, expectedDate: '' }, undefined, 'o2');
    expect(cancelPurchaseOrder(orders, 'o2')[0].status).toBe('cancelled');
    expect(parseReservations('{bad')).toEqual([]);
    expect(parsePurchaseOrders('null')).toEqual([]);
  });
});
