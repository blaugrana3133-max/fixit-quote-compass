import { describe, expect, it } from 'vitest';
import { upsertPart } from '@/lib/parts-inventory';
import { availableQuantity, cancelPurchaseOrder, createPurchaseOrder, createReservation, parsePurchaseOrders, parseReservations, receivePurchaseOrder, releaseReservation, createSupplierOffer, compareSupplierOffers, parseSupplierOffers, suggestReorderQuantity } from '@/lib/parts-procurement';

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

  it('compares supplier offers with shipping and minimum order quantities', () => {
    const offers = createSupplierOffer([], { partId: part.id, supplier: 'A', unitPriceCents: 1000, shippingCents: 500, leadTimeDays: 2, minimumOrderQuantity: 5, quoteDate: '2026-01-02', sourceUrl: 'https://supplier.example/part' }, '2026-01-02T00:00:00.000Z', 'a');
    const all = createSupplierOffer(offers, { partId: part.id, supplier: 'B', unitPriceCents: 1200, shippingCents: 0, leadTimeDays: 1, minimumOrderQuantity: 1, quoteDate: '2026-01-02', sourceUrl: null }, '2026-01-02T00:00:00.000Z', 'b');
    const ranked = compareSupplierOffers(all, part.id, 1, new Date('2026-01-02T00:00:00.000Z'));
    expect(ranked[0].supplier).toBe('B');
    expect(ranked[1].comparisonQuantity).toBe(5);
    expect(ranked[1].effectiveUnitPriceCents).toBe(1100);
    expect(parseSupplierOffers(JSON.stringify(all))).toHaveLength(2);
    expect(() => createSupplierOffer([], { partId: part.id, supplier: 'X', unitPriceCents: 100, shippingCents: 0, leadTimeDays: 1, minimumOrderQuantity: 1, quoteDate: '2026-02-31', sourceUrl: null })).toThrow('date du tarif');
  });
  it('marks old supplier quotes and suggests replenishment after reservations and open orders', () => {
    const offer = createSupplierOffer([], { partId: part.id, supplier: 'A', unitPriceCents: 1000, shippingCents: 0, leadTimeDays: 2, minimumOrderQuantity: 1, quoteDate: '2025-01-01', sourceUrl: null }, '2025-01-01T00:00:00.000Z', 'old');
    expect(compareSupplierOffers(offer, part.id, 1, new Date('2026-01-01T00:00:00.000Z'))[0].freshness).toBe('stale');
    const held = createReservation([part], [], { partId: part.id, intervention: 'INT-003', quantity: 3 }, '2026-01-02T00:00:00.000Z', 'r3');
    const pending = createPurchaseOrder([part], [], { partId: part.id, supplier: 'Fournisseur', quantity: 1, expectedDate: '' }, undefined, 'o3');
    const plan = suggestReorderQuantity(part, held, pending);
    expect(plan.available).toBe(2);
    expect(plan.onOrder).toBe(1);
    expect(plan.suggested).toBe(0);
    expect(plan.reorder).toBe(false);
  });
  it('can cancel only pending orders and safely ignores malformed persisted records', () => {
    const orders = createPurchaseOrder([part], [], { partId: part.id, supplier: 'Fournisseur', quantity: 1, expectedDate: '' }, undefined, 'o2');
    expect(cancelPurchaseOrder(orders, 'o2')[0].status).toBe('cancelled');
    expect(parseReservations('{bad')).toEqual([]);
    expect(parsePurchaseOrders('null')).toEqual([]);
  });
});
