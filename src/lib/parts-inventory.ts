// @ts-nocheck -- imported V84 code, strict typing pending
export type PartInventoryItem = {
  id: string;
  name: string;
  reference: string;
  quantity: number;
  minimum: number;
  unitPriceCents: number | null;
  updatedAt: string;
};

export const PARTS_INVENTORY_VERSION = 1;
export const PARTS_INVENTORY_PREFIX = 'repairnow:parts-inventory:v1:';

export function inventoryStorageKey(owner: string): string {
  return `${PARTS_INVENTORY_PREFIX}${owner.trim().toLowerCase()}`;
}

export function parseInventory(raw: string | null): PartInventoryItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is PartInventoryItem => {
      if (!item || typeof item !== 'object') return false;
      const value = item as Record<string, unknown>;
      return typeof value.id === 'string' && typeof value.name === 'string'
        && typeof value.reference === 'string' && Number.isInteger(value.quantity)
        && Number(value.quantity) >= 0 && Number.isInteger(value.minimum)
        && Number(value.minimum) >= 0
        && (value.unitPriceCents === null || (Number.isInteger(value.unitPriceCents) && Number(value.unitPriceCents) >= 0))
        && typeof value.updatedAt === 'string';
    });
  } catch {
    return [];
  }
}

export function validatePartInput(input: { name: string; reference: string; quantity: number; minimum: number; unitPrice: number | null }): string | null {
  if (!input.name.trim()) return 'Le nom de la pièce est obligatoire.';
  if (input.name.trim().length > 120 || input.reference.trim().length > 80) return 'Le nom ou la référence est trop long.';
  if (!Number.isInteger(input.quantity) || input.quantity < 0 || input.quantity > 1_000_000) return 'La quantité doit être un entier positif.';
  if (!Number.isInteger(input.minimum) || input.minimum < 0 || input.minimum > 1_000_000) return 'Le seuil minimum doit être un entier positif.';
  if (input.unitPrice !== null && (!Number.isFinite(input.unitPrice) || input.unitPrice < 0 || input.unitPrice > 1_000_000)) return 'Le prix unitaire est invalide.';
  return null;
}

export function upsertPart(items: PartInventoryItem[], input: { id?: string; name: string; reference: string; quantity: number; minimum: number; unitPrice: number | null }, now = new Date().toISOString()): PartInventoryItem[] {
  const error = validatePartInput(input);
  if (error) throw new Error(error);
  const existing = input.id ? items.find(item => item.id === input.id) : undefined;
  const item: PartInventoryItem = {
    id: existing?.id ?? input.id ?? `part-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name.trim(), reference: input.reference.trim(), quantity: input.quantity,
    minimum: input.minimum, unitPriceCents: input.unitPrice === null ? null : Math.round(input.unitPrice * 100), updatedAt: now,
  };
  return existing ? items.map(current => current.id === item.id ? item : current) : [item, ...items];
}

export function adjustPartQuantity(items: PartInventoryItem[], id: string, delta: number, now = new Date().toISOString()): PartInventoryItem[] {
  if (!Number.isInteger(delta) || delta === 0) throw new Error('Le mouvement doit être un entier non nul.');
  return items.map(item => {
    if (item.id !== id) return item;
    const quantity = item.quantity + delta;
    if (quantity < 0) throw new Error('Stock insuffisant : la quantité ne peut pas être négative.');
    if (quantity > 1_000_000) throw new Error('La quantité maximale est dépassée.');
    return { ...item, quantity, updatedAt: now };
  });
}

export function lowStockItems(items: PartInventoryItem[]): PartInventoryItem[] {
  return items.filter(item => item.quantity <= item.minimum);
}

export function inventoryToCsv(items: PartInventoryItem[]): string {
  const cell = (value: string | number) => {
    const text = String(value);
    const safe = /^[\s]*[=+@\-]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const rows = [['Nom', 'Référence', 'Quantité', 'Seuil minimum', 'Prix unitaire (EUR)', 'Dernière mise à jour'], ...items.map(item => [item.name, item.reference, item.quantity, item.minimum, item.unitPriceCents === null ? '' : (item.unitPriceCents / 100).toFixed(2), item.updatedAt])];
  return `\uFEFF${rows.map(row => row.map(cell).join(';')).join('\r\n')}`;
}
