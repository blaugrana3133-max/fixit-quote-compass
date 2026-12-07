import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, Download, Package, Plus, Trash2, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adjustPartQuantity, inventoryStorageKey, inventoryToCsv, lowStockItems, parseInventory, upsertPart, type PartInventoryItem } from '@/lib/parts-inventory';
import { availableQuantity, reservedQuantity, cancelPurchaseOrder, createPurchaseOrder, createReservation, parsePurchaseOrders, parseReservations, releaseReservation, receivePurchaseOrder, parseSupplierOffers, createSupplierOffer, compareSupplierOffers, suggestReorderQuantity, type PartReservation, type PurchaseOrder, type SupplierOffer } from '@/lib/parts-procurement';

type Props = { owner: string; locale: 'fr' | 'en' };
const emptyForm = { name: '', reference: '', quantity: '0', minimum: '1', unitPrice: '' };
const emptyReservation = { partId: '', intervention: '', quantity: '1' };
const emptyOrder = { partId: '', supplier: '', quantity: '1', expectedDate: '' };
const emptyOffer = { partId: '', supplier: '', unitPrice: '', shipping: '0', leadTimeDays: '3', minimumOrderQuantity: '1', quoteDate: new Date().toISOString().slice(0, 10), sourceUrl: '' };

export function PartsInventory({ owner, locale }: Props) {
  const fr = locale === 'fr';
  const key = inventoryStorageKey(owner);
  const [items, setItems] = useState<PartInventoryItem[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [reservations, setReservations] = useState<PartReservation[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [offers, setOffers] = useState<SupplierOffer[]>([]);
  const [offerForm, setOfferForm] = useState(emptyOffer);
  const [reservationForm, setReservationForm] = useState(emptyReservation);
  const [orderForm, setOrderForm] = useState(emptyOrder);
  const low = useMemo(() => lowStockItems(items), [items]);

  useEffect(() => {
    try {
      setItems(parseInventory(window.localStorage.getItem(key)));
      setReservations(parseReservations(window.localStorage.getItem(`${key}:reservations:v1`)));
      setOrders(parsePurchaseOrders(window.localStorage.getItem(`${key}:orders:v1`)));
      setOffers(parseSupplierOffers(window.localStorage.getItem(`${key}:supplier-offers:v1`)));
    } catch { setItems([]); setReservations([]); setOrders([]); setOffers([]); }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(key, JSON.stringify(items)); window.localStorage.setItem(`${key}:reservations:v1`, JSON.stringify(reservations)); window.localStorage.setItem(`${key}:orders:v1`, JSON.stringify(orders)); window.localStorage.setItem(`${key}:supplier-offers:v1`, JSON.stringify(offers)); }
    catch { setError(fr ? 'Stockage local indisponible : exportez régulièrement votre inventaire.' : 'Local storage unavailable: export your inventory regularly.'); }
  }, [items, reservations, orders, offers, key, ready, fr]);

  function submit(event: FormEvent) {
    event.preventDefault(); setError('');
    const quantity = Number(form.quantity); const minimum = Number(form.minimum);
    const unitPrice = form.unitPrice.trim() === '' ? null : Number(form.unitPrice.replace(',', '.'));
    try {
      if (editing && quantity < reservedQuantity(reservations, editing)) throw new Error(fr ? 'La quantité physique ne peut pas être inférieure aux pièces déjà réservées.' : 'Physical stock cannot be lower than already reserved units.');
      setItems(current => upsertPart(current, { id: editing ?? undefined, name: form.name, reference: form.reference, quantity, minimum, unitPrice }));
      setForm(emptyForm); setEditing(null);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur de saisie.'); }
  }
  function moveStock(id: string, delta: number) {
    try {
      const part = items.find(item => item.id === id);
      if (part && delta < 0 && part.quantity + delta < reservedQuantity(reservations, id)) throw new Error(fr ? 'Mouvement refusé : des pièces sont déjà réservées pour des interventions.' : 'Movement refused: units are already reserved for interventions.');
      setItems(adjustPartQuantity(items, id, delta)); setError('');
    }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur de stock.'); }
  }
  function edit(item: PartInventoryItem) {
    setEditing(item.id); setForm({ name: item.name, reference: item.reference, quantity: String(item.quantity), minimum: String(item.minimum), unitPrice: item.unitPriceCents === null ? '' : (item.unitPriceCents / 100).toFixed(2) });
  }
  function submitReservation(event: FormEvent) {
    event.preventDefault(); setError('');
    try {
      setReservations(current => createReservation(items, current, { partId: reservationForm.partId, intervention: reservationForm.intervention, quantity: Number(reservationForm.quantity) }));
      setReservationForm(emptyReservation);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur de réservation.'); }
  }
  function submitOrder(event: FormEvent) {
    event.preventDefault(); setError('');
    try {
      setOrders(current => createPurchaseOrder(items, current, { partId: orderForm.partId, supplier: orderForm.supplier, quantity: Number(orderForm.quantity), expectedDate: orderForm.expectedDate }));
      setOrderForm(emptyOrder);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur de commande.'); }
  }
  function submitOffer(event: FormEvent) {
    event.preventDefault(); setError('');
    try {
      const unitPrice = Number(offerForm.unitPrice.replace(',', '.'));
      const shipping = Number(offerForm.shipping.replace(',', '.'));
      if (!Number.isFinite(unitPrice) || !Number.isFinite(shipping)) throw new Error(fr ? 'Vérifiez les prix saisis.' : 'Check the entered prices.');
      setOffers(current => createSupplierOffer(current, { partId: offerForm.partId, supplier: offerForm.supplier, unitPriceCents: Math.round(unitPrice * 100), shippingCents: Math.round(shipping * 100), leadTimeDays: Number(offerForm.leadTimeDays), minimumOrderQuantity: Number(offerForm.minimumOrderQuantity), quoteDate: offerForm.quoteDate, sourceUrl: offerForm.sourceUrl || null }));
      setOfferForm(emptyOffer);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur de saisie.'); }
  }
  function receiveOrder(order: PurchaseOrder) {
    try {
      const result = receivePurchaseOrder(items, orders, order.id);
      setItems(result.parts); setOrders(result.orders); setError('');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur de réception.'); }
  }
  function exportCsv() {
    const blob = new Blob([inventoryToCsv(items)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = `repairnow-stock-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  }
  function exportOperationsBackup() {
    const backup = { version: 2, exportedAt: new Date().toISOString(), inventory: items, reservations, purchaseOrders: orders, supplierOffers: offers };
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `repairnow-stock-complet-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  }

  return <section className="space-y-4 border-t pt-6" aria-labelledby="parts-inventory-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="parts-inventory-title" className="flex items-center gap-2 text-xl font-semibold"><Package className="size-5 text-primary"/>{fr ? 'Stock de pièces détachées' : 'Spare parts inventory'}</h2><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={!items.length} onClick={exportCsv}><Download className="size-4"/>{fr ? 'Exporter CSV' : 'Export CSV'}</Button><Button type="button" variant="outline" disabled={!items.length && !reservations.length && !orders.length && !offers.length} onClick={exportOperationsBackup}><Download className="size-4"/>{fr ? 'Sauvegarde complète JSON' : 'Full JSON backup'}</Button></div></div>
    <p className="text-sm text-muted-foreground">{fr ? 'Inventaire enregistré uniquement dans ce navigateur et sur cet appareil. Il n’est pas synchronisé avec vos autres appareils ni avec votre compte.' : 'Inventory is stored only in this browser on this device. It is not synced to your other devices or account.'}</p>
    {low.length > 0 && <p role="status" className="flex items-center gap-2 text-sm text-amber-700"><AlertTriangle className="size-4"/>{fr ? `${low.length} référence(s) au seuil minimum ou en dessous.` : `${low.length} item(s) at or below minimum stock.`}</p>}
    {items.some(item => suggestReorderQuantity(item, reservations, orders).reorder) && <section className="space-y-2 rounded-xl border border-amber-500/40 p-4" aria-labelledby="parts-reorder-title"><h3 id="parts-reorder-title" className="flex items-center gap-2 font-semibold"><AlertTriangle className="size-4 text-amber-600"/>{fr ? 'Réapprovisionnement conseillé' : 'Suggested replenishment'}</h3>{items.filter(item => suggestReorderQuantity(item, reservations, orders).reorder).map(item => { const plan = suggestReorderQuantity(item, reservations, orders); return <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm"><span>{item.name} · {fr ? 'disponible' : 'available'} {plan.available} · {fr ? 'déjà commandé' : 'already ordered'} {plan.onOrder}</span><strong>{fr ? `À commander : ${plan.suggested}` : `Suggested order: ${plan.suggested}`}</strong></div>; })}<p className="text-xs text-muted-foreground">{fr ? 'Suggestion calculée pour revenir à deux fois le seuil minimum, après réservations et commandes en attente. À ajuster selon la demande réelle.' : 'Calculated to reach twice the minimum threshold after reservations and pending orders. Adjust to actual demand.'}</p></section>}
    <form onSubmit={submit} className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2 lg:grid-cols-5">
      <label className="space-y-1 text-sm">{fr ? 'Nom de la pièce *' : 'Part name *'}<Input required maxLength={120} value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Référence' : 'Reference'}<Input maxLength={80} value={form.reference} onChange={e => setForm(v => ({ ...v, reference: e.target.value }))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Quantité' : 'Quantity'}<Input required type="number" min="0" max="1000000" step="1" value={form.quantity} onChange={e => setForm(v => ({ ...v, quantity: e.target.value }))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Seuil minimum' : 'Minimum stock'}<Input required type="number" min="0" max="1000000" step="1" value={form.minimum} onChange={e => setForm(v => ({ ...v, minimum: e.target.value }))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Prix unitaire (€)' : 'Unit price (€)'}<Input type="number" min="0" max="1000000" step="0.01" value={form.unitPrice} onChange={e => setForm(v => ({ ...v, unitPrice: e.target.value }))}/></label>
      <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-5"><Button type="submit"><Plus className="size-4"/>{editing ? (fr ? 'Enregistrer' : 'Save changes') : (fr ? 'Ajouter la pièce' : 'Add part')}</Button>{editing && <Button type="button" variant="outline" onClick={() => { setEditing(null); setForm(emptyForm); }}>{fr ? 'Annuler' : 'Cancel'}</Button>}</div>
    </form>
    <section className="space-y-3 rounded-xl border p-4" aria-labelledby="parts-offers-title">
      <h3 id="parts-offers-title" className="flex items-center gap-2 font-semibold"><Trophy className="size-4 text-primary"/>{fr ? 'Comparateur des offres fournisseurs' : 'Supplier offer comparison'}</h3>
      <p className="text-xs text-muted-foreground">{fr ? 'Enregistrez les prix communiqués par les fournisseurs. Le classement tient compte du port, du délai et de la fraîcheur du tarif ; il ne passe aucune commande.' : 'Record supplier quotes. Ranking includes shipping, lead time and quote freshness; no order is placed.'}</p>
      <form onSubmit={submitOffer} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-sm">{fr ? 'Pièce' : 'Part'}<select required className="h-10 w-full rounded-md border bg-background px-3" value={offerForm.partId} onChange={e => setOfferForm(v => ({...v,partId:e.target.value}))}><option value="">{fr ? 'Choisir une pièce…' : 'Choose a part…'}</option>{items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="space-y-1 text-sm">{fr ? 'Fournisseur' : 'Supplier'}<Input required maxLength={120} value={offerForm.supplier} onChange={e => setOfferForm(v => ({...v,supplier:e.target.value}))}/></label>
        <label className="space-y-1 text-sm">{fr ? 'Prix unitaire (€)' : 'Unit price (€)'}<Input required type="number" min="0" max="1000000" step="0.01" value={offerForm.unitPrice} onChange={e => setOfferForm(v => ({...v,unitPrice:e.target.value}))}/></label>
        <label className="space-y-1 text-sm">{fr ? 'Livraison (€)' : 'Shipping (€)'}<Input type="number" min="0" max="1000000" step="0.01" value={offerForm.shipping} onChange={e => setOfferForm(v => ({...v,shipping:e.target.value}))}/></label>
        <label className="space-y-1 text-sm">{fr ? 'Délai (jours)' : 'Lead time (days)'}<Input required type="number" min="0" max="3650" step="1" value={offerForm.leadTimeDays} onChange={e => setOfferForm(v => ({...v,leadTimeDays:e.target.value}))}/></label>
        <label className="space-y-1 text-sm">{fr ? 'Minimum de commande' : 'Minimum order quantity'}<Input required type="number" min="1" max="1000000" step="1" value={offerForm.minimumOrderQuantity} onChange={e => setOfferForm(v => ({...v,minimumOrderQuantity:e.target.value}))}/></label>
        <label className="space-y-1 text-sm">{fr ? 'Date du tarif' : 'Quote date'}<Input required type="date" value={offerForm.quoteDate} onChange={e => setOfferForm(v => ({...v,quoteDate:e.target.value}))}/></label>
        <label className="space-y-1 text-sm">{fr ? 'Lien de l’offre (facultatif)' : 'Offer link (optional)'}<Input type="url" maxLength={1000} placeholder="https://…" value={offerForm.sourceUrl} onChange={e => setOfferForm(v => ({...v,sourceUrl:e.target.value}))}/></label>
        <Button type="submit" disabled={!items.length} className="sm:col-span-2 lg:col-span-4"><Plus className="size-4"/>{fr ? 'Enregistrer cette offre' : 'Save this offer'}</Button>
      </form>
      <div className="space-y-3">{items.map(part => { const ranked = compareSupplierOffers(offers, part.id, 1); const best = ranked[0]; return <article key={part.id} className="border-t pt-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium text-sm">{part.name} {part.reference && <span className="text-muted-foreground">· {part.reference}</span>}</p><span className="text-xs text-muted-foreground">{ranked.length} {fr ? 'offre(s) enregistrée(s)' : 'saved offer(s)'}</span></div>{ranked.length ? <div className="mt-2 space-y-2">{ranked.map((offer, index) => <div key={offer.id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{index === 0 && offer.freshness === 'current' ? <strong>{offer.supplier} · {fr ? 'meilleure offre actuelle' : 'best current offer'}</strong> : offer.supplier} · {offer.leadTimeDays} j · {offer.freshness === 'current' ? (fr ? 'tarif récent' : 'current quote') : offer.freshness === 'stale' ? (fr ? 'à actualiser' : 'refresh quote') : offer.freshness === 'future' ? (fr ? 'date future' : 'future date') : (fr ? 'date inconnue' : 'unknown date')} {offer.sourceUrl && <a className="underline" href={offer.sourceUrl} target="_blank" rel="noreferrer">{fr ? 'source' : 'source'}</a>}</span><span className="font-semibold">{(offer.effectiveUnitPriceCents / 100).toLocaleString(fr ? 'fr-FR' : 'en-GB',{style:'currency',currency:'EUR'})}/{fr ? 'u.' : 'unit'}</span></div>)}{best && best.freshness === 'current' && <p className="text-xs text-muted-foreground">{fr ? `Total estimé pour ${best.comparisonQuantity} unité(s), port inclus : ${(best.estimatedTotalCents / 100).toFixed(2)} €.` : `Estimated total for ${best.comparisonQuantity} unit(s), shipping included: ${(best.estimatedTotalCents / 100).toFixed(2)} €.`}</p>}</div> : <p className="mt-1 text-xs text-muted-foreground">{fr ? 'Aucune offre enregistrée pour cette pièce.' : 'No offer saved for this part.'}</p>}</article>; })}</div>
      <p className="text-xs text-muted-foreground">{fr ? 'Chaque offre est évaluée au minimum de commande imposé (ou à la quantité demandée). Les frais de port sont répartis sur cette quantité. Les offres de plus de 90 jours sont signalées.' : 'Each offer is evaluated at its minimum order quantity (or the requested quantity). Shipping is spread across that quantity. Offers older than 90 days are flagged.'}</p>
    </section>
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="space-y-3 rounded-xl border p-4" aria-labelledby="parts-reservations-title">
        <h3 id="parts-reservations-title" className="font-semibold">{fr ? 'Réserver une pièce pour une intervention' : 'Reserve a part for an intervention'}</h3>
        <p className="text-xs text-muted-foreground">{fr ? 'Les réservations diminuent le stock disponible sans modifier la quantité physiquement présente.' : 'Reservations reduce available stock without changing the physical quantity on hand.'}</p>
        <form onSubmit={submitReservation} className="grid gap-2">
          <label className="space-y-1 text-sm">{fr ? 'Pièce' : 'Part'}<select required className="h-10 w-full rounded-md border bg-background px-3" value={reservationForm.partId} onChange={e => setReservationForm(v => ({ ...v, partId: e.target.value }))}><option value="">{fr ? 'Choisir une pièce…' : 'Choose a part…'}</option>{items.map(item => <option key={item.id} value={item.id}>{item.name} · {fr ? 'disponible' : 'available'} {availableQuantity(item, reservations)}</option>)}</select></label>
          <label className="space-y-1 text-sm">{fr ? 'Référence intervention (sans donnée client)' : 'Intervention reference (no client data)'}<Input required maxLength={120} value={reservationForm.intervention} onChange={e => setReservationForm(v => ({ ...v, intervention: e.target.value }))}/></label>
          <label className="space-y-1 text-sm">{fr ? 'Quantité' : 'Quantity'}<Input required type="number" min="1" max="1000000" step="1" value={reservationForm.quantity} onChange={e => setReservationForm(v => ({ ...v, quantity: e.target.value }))}/></label>
          <Button type="submit" disabled={!items.length}><Plus className="size-4"/>{fr ? 'Créer la réservation' : 'Create reservation'}</Button>
        </form>
        <div className="space-y-2">{reservations.filter(item => item.status === 'active').map(item => <article key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm"><span>{items.find(part => part.id === item.partId)?.name ?? (fr ? 'Pièce supprimée' : 'Deleted part')} · {item.quantity} · {item.intervention}</span><Button type="button" size="sm" variant="outline" onClick={() => { try { setReservations(current => releaseReservation(current, item.id)); setError(''); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur.'); } }}>{fr ? 'Libérer' : 'Release'}</Button></article>)}{!reservations.some(item => item.status === 'active') && <p className="text-sm text-muted-foreground">{fr ? 'Aucune réservation active.' : 'No active reservations.'}</p>}</div>
      </section>
      <section className="space-y-3 rounded-xl border p-4" aria-labelledby="parts-orders-title">
        <h3 id="parts-orders-title" className="font-semibold">{fr ? 'Commandes fournisseurs' : 'Supplier orders'}</h3>
        <p className="text-xs text-muted-foreground">{fr ? 'Suivi manuel uniquement : aucune commande n’est envoyée au fournisseur.' : 'Manual tracking only: no order is sent to the supplier.'}</p>
        <form onSubmit={submitOrder} className="grid gap-2">
          <label className="space-y-1 text-sm">{fr ? 'Pièce' : 'Part'}<select required className="h-10 w-full rounded-md border bg-background px-3" value={orderForm.partId} onChange={e => setOrderForm(v => ({ ...v, partId: e.target.value }))}><option value="">{fr ? 'Choisir une pièce…' : 'Choose a part…'}</option>{items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label className="space-y-1 text-sm">{fr ? 'Fournisseur' : 'Supplier'}<Input required maxLength={120} value={orderForm.supplier} onChange={e => setOrderForm(v => ({ ...v, supplier: e.target.value }))}/></label>
          <div className="grid grid-cols-2 gap-2"><label className="space-y-1 text-sm">{fr ? 'Quantité' : 'Quantity'}<Input required type="number" min="1" max="1000000" step="1" value={orderForm.quantity} onChange={e => setOrderForm(v => ({ ...v, quantity: e.target.value }))}/></label><label className="space-y-1 text-sm">{fr ? 'Réception prévue' : 'Expected receipt'}<Input type="date" value={orderForm.expectedDate} onChange={e => setOrderForm(v => ({ ...v, expectedDate: e.target.value }))}/></label></div>
          <Button type="submit" disabled={!items.length}><Plus className="size-4"/>{fr ? 'Enregistrer la commande' : 'Save order'}</Button>
        </form>
        <div className="space-y-2">{orders.slice(0, 30).map(order => <article key={order.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm"><span>{items.find(part => part.id === order.partId)?.name ?? (fr ? 'Pièce supprimée' : 'Deleted part')} · {order.quantity} · {order.supplier}<span className="block text-xs text-muted-foreground">{order.expectedDate ?? (fr ? 'Date non précisée' : 'No expected date')} · {order.status === 'ordered' ? (fr ? 'En attente' : 'Pending') : order.status === 'received' ? (fr ? 'Reçue' : 'Received') : (fr ? 'Annulée' : 'Cancelled')}</span></span>{order.status === 'ordered' && <div className="flex gap-1"><Button type="button" size="sm" variant="outline" onClick={() => receiveOrder(order)}>{fr ? 'Réceptionner' : 'Receive'}</Button><Button type="button" size="sm" variant="ghost" onClick={() => { try { setOrders(current => cancelPurchaseOrder(current, order.id)); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Erreur.'); } }}>{fr ? 'Annuler' : 'Cancel'}</Button></div>}</article>)}{!orders.length && <p className="text-sm text-muted-foreground">{fr ? 'Aucune commande enregistrée.' : 'No orders recorded.'}</p>}</div>
      </section>
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {!items.length ? <p className="text-sm text-muted-foreground">{fr ? 'Aucune pièce enregistrée.' : 'No parts added yet.'}</p> : <div className="space-y-2">{items.map(item => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b py-3"><div className="min-w-0"><p className="font-medium">{item.name} {item.reference && <span className="text-sm text-muted-foreground">· {item.reference}</span>}</p><p className="text-sm text-muted-foreground">{fr ? 'Physique' : 'On hand'} : {item.quantity} · {fr ? 'Réservé' : 'Reserved'} : {reservedQuantity(reservations, item.id)} · {fr ? 'Disponible' : 'Available'} : {availableQuantity(item, reservations)} · {fr ? 'Seuil' : 'Minimum'} : {item.minimum}{item.unitPriceCents !== null ? ` · ${(item.unitPriceCents / 100).toLocaleString(fr ? 'fr-FR' : 'en-GB', { style: 'currency', currency: 'EUR' })}` : ''}</p></div><div className="flex flex-wrap items-center gap-2"><Button type="button" size="sm" variant="outline" disabled={item.quantity === 0} onClick={() => moveStock(item.id, -1)}>−1</Button><Button type="button" size="sm" variant="outline" onClick={() => moveStock(item.id, 1)}>+1</Button><Button type="button" size="sm" variant="outline" onClick={() => edit(item)}>{fr ? 'Modifier' : 'Edit'}</Button><Button type="button" size="icon" variant="ghost" aria-label={fr ? `Supprimer ${item.name}` : `Delete ${item.name}`} onClick={() => { if (window.confirm(fr ? `Supprimer ${item.name} ?` : `Delete ${item.name}?`)) setItems(current => current.filter(value => value.id !== item.id)); }}><Trash2 className="size-4"/></Button></div></article>)}</div>}
  </section>;
}
