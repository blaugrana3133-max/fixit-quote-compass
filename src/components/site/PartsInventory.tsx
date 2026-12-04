// @ts-nocheck -- imported V84 code, strict typing pending
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, Download, Package, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adjustPartQuantity, inventoryStorageKey, inventoryToCsv, lowStockItems, parseInventory, upsertPart, type PartInventoryItem } from '@/lib/parts-inventory';

type Props = { owner: string; locale: 'fr' | 'en' };
const emptyForm = { name: '', reference: '', quantity: '0', minimum: '1', unitPrice: '' };

export function PartsInventory({ owner, locale }: Props) {
  const fr = locale === 'fr';
  const key = inventoryStorageKey(owner);
  const [items, setItems] = useState<PartInventoryItem[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const low = useMemo(() => lowStockItems(items), [items]);

  useEffect(() => {
    try { setItems(parseInventory(window.localStorage.getItem(key))); }
    catch { setItems([]); }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(key, JSON.stringify(items)); }
    catch { setError(fr ? 'Stockage local indisponible : exportez régulièrement votre inventaire.' : 'Local storage unavailable: export your inventory regularly.'); }
  }, [items, key, ready, fr]);

  function submit(event: FormEvent) {
    event.preventDefault(); setError('');
    const quantity = Number(form.quantity); const minimum = Number(form.minimum);
    const unitPrice = form.unitPrice.trim() === '' ? null : Number(form.unitPrice.replace(',', '.'));
    try {
      setItems(current => upsertPart(current, { id: editing ?? undefined, name: form.name, reference: form.reference, quantity, minimum, unitPrice }));
      setForm(emptyForm); setEditing(null);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur de saisie.'); }
  }
  function moveStock(id: string, delta: number) {
    try { setItems(adjustPartQuantity(items, id, delta)); setError(''); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur de stock.'); }
  }
  function edit(item: PartInventoryItem) {
    setEditing(item.id); setForm({ name: item.name, reference: item.reference, quantity: String(item.quantity), minimum: String(item.minimum), unitPrice: item.unitPriceCents === null ? '' : (item.unitPriceCents / 100).toFixed(2) });
  }
  function exportCsv() {
    const blob = new Blob([inventoryToCsv(items)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = `repairnow-stock-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  }

  return <section className="space-y-4 border-t pt-6" aria-labelledby="parts-inventory-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="parts-inventory-title" className="flex items-center gap-2 text-xl font-semibold"><Package className="size-5 text-primary"/>{fr ? 'Stock de pièces détachées' : 'Spare parts inventory'}</h2><Button type="button" variant="outline" disabled={!items.length} onClick={exportCsv}><Download className="size-4"/>{fr ? 'Exporter CSV' : 'Export CSV'}</Button></div>
    <p className="text-sm text-muted-foreground">{fr ? 'Inventaire enregistré uniquement dans ce navigateur et sur cet appareil. Il n’est pas synchronisé avec vos autres appareils ni avec votre compte.' : 'Inventory is stored only in this browser on this device. It is not synced to your other devices or account.'}</p>
    {low.length > 0 && <p role="status" className="flex items-center gap-2 text-sm text-amber-700"><AlertTriangle className="size-4"/>{fr ? `${low.length} référence(s) au seuil minimum ou en dessous.` : `${low.length} item(s) at or below minimum stock.`}</p>}
    <form onSubmit={submit} className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2 lg:grid-cols-5">
      <label className="space-y-1 text-sm">{fr ? 'Nom de la pièce *' : 'Part name *'}<Input required maxLength={120} value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Référence' : 'Reference'}<Input maxLength={80} value={form.reference} onChange={e => setForm(v => ({ ...v, reference: e.target.value }))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Quantité' : 'Quantity'}<Input required type="number" min="0" max="1000000" step="1" value={form.quantity} onChange={e => setForm(v => ({ ...v, quantity: e.target.value }))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Seuil minimum' : 'Minimum stock'}<Input required type="number" min="0" max="1000000" step="1" value={form.minimum} onChange={e => setForm(v => ({ ...v, minimum: e.target.value }))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Prix unitaire (€)' : 'Unit price (€)'}<Input type="number" min="0" max="1000000" step="0.01" value={form.unitPrice} onChange={e => setForm(v => ({ ...v, unitPrice: e.target.value }))}/></label>
      <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-5"><Button type="submit"><Plus className="size-4"/>{editing ? (fr ? 'Enregistrer' : 'Save changes') : (fr ? 'Ajouter la pièce' : 'Add part')}</Button>{editing && <Button type="button" variant="outline" onClick={() => { setEditing(null); setForm(emptyForm); }}>{fr ? 'Annuler' : 'Cancel'}</Button>}</div>
    </form>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {!items.length ? <p className="text-sm text-muted-foreground">{fr ? 'Aucune pièce enregistrée.' : 'No parts added yet.'}</p> : <div className="space-y-2">{items.map(item => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b py-3"><div className="min-w-0"><p className="font-medium">{item.name} {item.reference && <span className="text-sm text-muted-foreground">· {item.reference}</span>}</p><p className="text-sm text-muted-foreground">{fr ? 'Stock' : 'Stock'} : {item.quantity} · {fr ? 'Seuil' : 'Minimum'} : {item.minimum}{item.unitPriceCents !== null ? ` · ${(item.unitPriceCents / 100).toLocaleString(fr ? 'fr-FR' : 'en-GB', { style: 'currency', currency: 'EUR' })}` : ''}</p></div><div className="flex flex-wrap items-center gap-2"><Button type="button" size="sm" variant="outline" disabled={item.quantity === 0} onClick={() => moveStock(item.id, -1)}>−1</Button><Button type="button" size="sm" variant="outline" onClick={() => moveStock(item.id, 1)}>+1</Button><Button type="button" size="sm" variant="outline" onClick={() => edit(item)}>{fr ? 'Modifier' : 'Edit'}</Button><Button type="button" size="icon" variant="ghost" aria-label={fr ? `Supprimer ${item.name}` : `Delete ${item.name}`} onClick={() => { if (window.confirm(fr ? `Supprimer ${item.name} ?` : `Delete ${item.name}?`)) setItems(current => current.filter(value => value.id !== item.id)); }}><Trash2 className="size-4"/></Button></div></article>)}</div>}
  </section>;
}
