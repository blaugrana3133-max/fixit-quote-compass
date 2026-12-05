import type { PartInventoryItem } from './parts-inventory';

export type PartReservation = {
  id: string;
  partId: string;
  intervention: string;
  quantity: number;
  status: 'active' | 'released';
  createdAt: string;
  releasedAt?: string;
};

export type PurchaseOrder = {
  id: string;
  partId: string;
  supplier: string;
  quantity: number;
  expectedDate: string | null;
  status: 'ordered' | 'received' | 'cancelled';
  createdAt: string;
  receivedAt?: string;
};

const validId = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 160;

export function parseReservations(raw: string | null): PartReservation[] {
  try {
    const value: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is PartReservation => !!item && typeof item === 'object'
      && validId((item as PartReservation).id) && validId((item as PartReservation).partId)
      && typeof (item as PartReservation).intervention === 'string'
      && Number.isInteger((item as PartReservation).quantity) && (item as PartReservation).quantity > 0
      && ['active', 'released'].includes((item as PartReservation).status)
      && typeof (item as PartReservation).createdAt === 'string').slice(0, 2000);
  } catch { return []; }
}

export function parsePurchaseOrders(raw: string | null): PurchaseOrder[] {
  try {
    const value: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is PurchaseOrder => !!item && typeof item === 'object'
      && validId((item as PurchaseOrder).id) && validId((item as PurchaseOrder).partId)
      && typeof (item as PurchaseOrder).supplier === 'string'
      && Number.isInteger((item as PurchaseOrder).quantity) && (item as PurchaseOrder).quantity > 0
      && ['ordered', 'received', 'cancelled'].includes((item as PurchaseOrder).status)
      && ((item as PurchaseOrder).expectedDate === null || typeof (item as PurchaseOrder).expectedDate === 'string')
      && typeof (item as PurchaseOrder).createdAt === 'string').slice(0, 2000);
  } catch { return []; }
}

export function reservedQuantity(reservations: PartReservation[], partId: string): number {
  return reservations.filter(item => item.partId === partId && item.status === 'active').reduce((sum, item) => sum + item.quantity, 0);
}

export function availableQuantity(part: PartInventoryItem, reservations: PartReservation[]): number {
  return Math.max(0, part.quantity - reservedQuantity(reservations, part.id));
}

export function createReservation(
  parts: PartInventoryItem[], reservations: PartReservation[], input: { partId: string; intervention: string; quantity: number },
  now = new Date().toISOString(), id = `reservation-${Date.now()}`,
): PartReservation[] {
  const part = parts.find(item => item.id === input.partId);
  if (!part) throw new Error('Pièce introuvable dans le stock.');
  if (!input.intervention.trim() || input.intervention.trim().length > 120) throw new Error('La référence d’intervention est obligatoire (120 caractères maximum).');
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 1_000_000) throw new Error('La quantité réservée doit être un entier positif.');
  if (input.quantity > availableQuantity(part, reservations)) throw new Error('Stock disponible insuffisant après prise en compte des réservations.');
  return [{ id, partId: part.id, intervention: input.intervention.trim(), quantity: input.quantity, status: 'active', createdAt: now }, ...reservations];
}

export function releaseReservation(reservations: PartReservation[], id: string, now = new Date().toISOString()): PartReservation[] {
  let found = false;
  const next = reservations.map(item => {
    if (item.id !== id || item.status !== 'active') return item;
    found = true;
    return { ...item, status: 'released' as const, releasedAt: now };
  });
  if (!found) throw new Error('Réservation active introuvable.');
  return next;
}

export function createPurchaseOrder(
  parts: PartInventoryItem[], orders: PurchaseOrder[], input: { partId: string; supplier: string; quantity: number; expectedDate: string },
  now = new Date().toISOString(), id = `purchase-${Date.now()}`,
): PurchaseOrder[] {
  if (!parts.some(item => item.id === input.partId)) throw new Error('Pièce introuvable dans le stock.');
  if (!input.supplier.trim() || input.supplier.trim().length > 120) throw new Error('Le fournisseur est obligatoire (120 caractères maximum).');
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 1_000_000) throw new Error('La quantité commandée doit être un entier positif.');
  const expectedDate = input.expectedDate.trim();
  if (expectedDate && (!/^\d{4}-\d{2}-\d{2}$/.test(expectedDate) || Number.isNaN(Date.parse(`${expectedDate}T00:00:00Z`)) || new Date(`${expectedDate}T00:00:00Z`).toISOString().slice(0, 10) !== expectedDate)) throw new Error('La date prévisionnelle est invalide.');
  return [{ id, partId: input.partId, supplier: input.supplier.trim(), quantity: input.quantity, expectedDate: expectedDate || null, status: 'ordered', createdAt: now }, ...orders];
}

export function markPurchaseOrderReceived(orders: PurchaseOrder[], id: string, now = new Date().toISOString()): PurchaseOrder[] {
  let found = false;
  const next = orders.map(item => {
    if (item.id !== id) return item;
    if (item.status !== 'ordered') return item;
    found = true;
    return { ...item, status: 'received' as const, receivedAt: now };
  });
  if (!found) throw new Error('Commande en attente introuvable ou déjà traitée.');
  return next;
}

export function applyReceivedOrderToStock(parts: PartInventoryItem[], order: PurchaseOrder[], now = new Date().toISOString()): PartInventoryItem[] {
  if (order.status !== 'received') throw new Error('La commande doit être marquée reçue avant l’entrée en stock.');
  const part = parts.find(item => item.id === order.partId);
  if (!part) throw new Error('Pièce introuvable dans le stock.');
  const quantity = part.quantity + order.quantity;
  if (quantity > 1_000_000) throw new Error('La quantité maximale de stock serait dépassée.');
  return parts.map(item => item.id === part.id ? { ...item, quantity, updatedAt: now } : item);
}

export function cancelPurchaseOrder(orders: PurchaseOrder[], id: string): PurchaseOrder[] {
  let found = false;
  const next = orders.map(item => {
    if (item.id !== id || item.status !== 'ordered') return item;
    found = true;
    return { ...item, status: 'cancelled' as const };
  });
  if (!found) throw new Error('Seule une commande en attente peut être annulée.');
  return next;
}


export function receivePurchaseOrder(
  parts: PartInventoryItem[], orders: PurchaseOrder[], id: string, now = new Date().toISOString(),
): { parts: PartInventoryItem[]; orders: PurchaseOrder[] } {
  const order = orders.find(item => item.id === id);
  if (!order || order.status !== 'ordered') throw new Error('Commande en attente introuvable ou déjà traitée.');
  const nextOrders = markPurchaseOrderReceived(orders, id, now);
  const received = nextOrders.find(item => item.id === id);
  if (!received) throw new Error('Commande introuvable.');
  return { parts: applyReceivedOrderToStock(parts, received, now), orders: nextOrders };
}
