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

export function applyReceivedOrderToStock(parts: PartInventoryItem[], order: PurchaseOrder, now = new Date().toISOString()): PartInventoryItem[] {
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

export type SupplierOffer = {
  id: string;
  partId: string;
  supplier: string;
  unitPriceCents: number;
  shippingCents: number;
  leadTimeDays: number;
  minimumOrderQuantity: number;
  quoteDate: string;
  sourceUrl: string | null;
  createdAt: string;
};

export type ComparedSupplierOffer = SupplierOffer & {
  estimatedTotalCents: number;
  effectiveUnitPriceCents: number;
  comparisonQuantity: number;
  freshness: 'current' | 'stale' | 'future' | 'unknown';
};

export function parseSupplierOffers(raw: string | null): SupplierOffer[] {
  try {
    const value: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is SupplierOffer => {
      if (!item || typeof item !== 'object') return false;
      const offer = item as Record<string, unknown>;
      const urlValid = offer.sourceUrl === null || (typeof offer.sourceUrl === 'string' && (() => { try { return ['http:', 'https:'].includes(new URL(offer.sourceUrl).protocol); } catch { return false; } })());
      return validId(offer.id) && validId(offer.partId) && typeof offer.supplier === 'string' && offer.supplier.trim().length > 0
        && Number.isSafeInteger(offer.unitPriceCents) && Number(offer.unitPriceCents) >= 0
        && Number.isSafeInteger(offer.shippingCents) && Number(offer.shippingCents) >= 0
        && Number.isInteger(offer.leadTimeDays) && Number(offer.leadTimeDays) >= 0 && Number(offer.leadTimeDays) <= 3650
        && Number.isInteger(offer.minimumOrderQuantity) && Number(offer.minimumOrderQuantity) >= 1
        && typeof offer.quoteDate === 'string' && typeof offer.createdAt === 'string' && urlValid;
    }).slice(0, 5000);
  } catch { return []; }
}

export function createSupplierOffer(
  offers: SupplierOffer[],
  input: Omit<SupplierOffer, 'id' | 'createdAt'>,
  now = new Date().toISOString(),
  id = `offer-${Date.now()}`,
): SupplierOffer[] {
  if (!validId(input.partId)) throw new Error('Pièce invalide pour cette offre.');
  if (!input.supplier.trim() || input.supplier.trim().length > 120) throw new Error('Le fournisseur est obligatoire (120 caractères maximum).');
  if (!Number.isSafeInteger(input.unitPriceCents) || input.unitPriceCents < 0 || input.unitPriceCents > 100_000_000) throw new Error('Le prix unitaire est invalide.');
  if (!Number.isSafeInteger(input.shippingCents) || input.shippingCents < 0 || input.shippingCents > 100_000_000) throw new Error('Les frais de livraison sont invalides.');
  if (!Number.isInteger(input.leadTimeDays) || input.leadTimeDays < 0 || input.leadTimeDays > 3650) throw new Error('Le délai doit être compris entre 0 et 3650 jours.');
  if (!Number.isInteger(input.minimumOrderQuantity) || input.minimumOrderQuantity < 1 || input.minimumOrderQuantity > 1_000_000) throw new Error('La quantité minimale de commande est invalide.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.quoteDate) || Number.isNaN(Date.parse(`${input.quoteDate}T00:00:00Z`)) || new Date(`${input.quoteDate}T00:00:00Z`).toISOString().slice(0, 10) !== input.quoteDate) throw new Error('La date du tarif est invalide.');
  let sourceUrl: string | null = null;
  if (input.sourceUrl?.trim()) {
    try { const url = new URL(input.sourceUrl.trim()); if (!['http:', 'https:'].includes(url.protocol)) throw new Error(); sourceUrl = url.toString(); }
    catch { throw new Error('Le lien fournisseur doit être une URL HTTP ou HTTPS valide.'); }
  }
  const offer: SupplierOffer = { ...input, supplier: input.supplier.trim(), sourceUrl, id, createdAt: now };
  return [offer, ...offers.filter(item => item.id !== id)].slice(0, 5000);
}

export function compareSupplierOffers(
  offers: SupplierOffer[], partId: string, quantity = 1, now = new Date(),
): ComparedSupplierOffer[] {
  if (!Number.isInteger(quantity) || quantity < 1) return [];
  return offers.filter(offer => offer.partId === partId)
    .map(offer => {
      const comparisonQuantity = Math.max(quantity, offer.minimumOrderQuantity);
      const quoteTime = Date.parse(`${offer.quoteDate}T00:00:00Z`);
      const ageDays = Math.floor((now.getTime() - quoteTime) / 86_400_000);
      const freshness: ComparedSupplierOffer['freshness'] = !Number.isFinite(quoteTime) ? 'unknown' : ageDays < 0 ? 'future' : ageDays > 90 ? 'stale' : 'current';
      const estimatedTotalCents = offer.unitPriceCents * comparisonQuantity + offer.shippingCents;
      return { ...offer, estimatedTotalCents, comparisonQuantity, effectiveUnitPriceCents: Math.ceil(estimatedTotalCents / comparisonQuantity), freshness };
    })
    .sort((a, b) => Number(a.freshness !== 'current') - Number(b.freshness !== 'current') || a.estimatedTotalCents - b.estimatedTotalCents || a.leadTimeDays - b.leadTimeDays);
}

export function suggestReorderQuantity(
  part: PartInventoryItem, reservations: PartReservation[], orders: PurchaseOrder[], targetMultiplier = 2,
): { available: number; onOrder: number; suggested: number; reorder: boolean } {
  const available = availableQuantity(part, reservations);
  const onOrder = orders.filter(order => order.partId === part.id && order.status === 'ordered').reduce((sum, order) => sum + order.quantity, 0);
  const target = Math.min(1_000_000, Math.max(part.minimum, part.minimum * targetMultiplier));
  const suggested = Math.max(0, target - available - onOrder);
  return { available, onOrder, suggested, reorder: available <= part.minimum && suggested > 0 };
}
