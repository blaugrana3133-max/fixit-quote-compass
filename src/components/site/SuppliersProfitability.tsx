import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Calculator, Download, Factory, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { parseInventory, inventoryStorageKey } from '@/lib/parts-inventory';
import { calculateQuoteProfitability, type ProfitabilitySettings } from '@/lib/profitability-calculator';

type Quote = { id: string; intervention_id: string; amount_cents: number; description: string; status: string };
type Intervention = { id: string; request_id: string };
type Request = { id: string; brand: string; model: string; full_name: string };
type Supplier = { id: string; name: string; contact: string; email: string; phone: string; notes: string };
type Cost = { quoteId: string; partsCents: number; hours: number; hourlyRateCents: number };
type Props = { owner: string; quotes: Quote[]; interventions: Intervention[]; requests: Request[]; locale: 'fr' | 'en' };
const newSupplier = { name: '', contact: '', email: '', phone: '', notes: '' };
const defaultProfitabilitySettings: ProfitabilitySettings = { monthlyFixedCostsCents: 0, expectedMonthlyRepairs: 20, targetMarginPercent: 30 };
const isProfitabilitySettings = (value: unknown): value is ProfitabilitySettings => !!value && typeof value === 'object' && Number.isSafeInteger((value as ProfitabilitySettings).monthlyFixedCostsCents) && (value as ProfitabilitySettings).monthlyFixedCostsCents >= 0 && Number.isSafeInteger((value as ProfitabilitySettings).expectedMonthlyRepairs) && (value as ProfitabilitySettings).expectedMonthlyRepairs >= 1 && (value as ProfitabilitySettings).expectedMonthlyRepairs <= 10000 && Number.isFinite((value as ProfitabilitySettings).targetMarginPercent) && (value as ProfitabilitySettings).targetMarginPercent >= 0 && (value as ProfitabilitySettings).targetMarginPercent < 90;
const money = (cents: number, locale: string) => new Intl.NumberFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: 'EUR' }).format(cents / 100);
const safeArray = <T,>(raw: string | null, valid: (item: unknown) => item is T): T[] => {
  try { const parsed: unknown = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed.filter(valid).slice(0, 1000) : []; } catch { return []; }
};
const isSupplier = (item: unknown): item is Supplier => !!item && typeof item === 'object' && ['id','name','contact','email','phone','notes'].every(key => typeof (item as Record<string, unknown>)[key] === 'string');
const isCost = (item: unknown): item is Cost => !!item && typeof item === 'object' && typeof (item as Cost).quoteId === 'string' && Number.isSafeInteger((item as Cost).partsCents) && (item as Cost).partsCents >= 0 && Number.isFinite((item as Cost).hours) && (item as Cost).hours >= 0 && Number.isSafeInteger((item as Cost).hourlyRateCents) && (item as Cost).hourlyRateCents >= 0;

export function SuppliersProfitability({ owner, quotes, interventions, requests, locale }: Props) {
  const fr = locale === 'fr';
  const prefix = `repairnow-ops-v1-${encodeURIComponent(owner.trim().toLowerCase())}`;
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [costs, setCosts] = useState<Cost[]>([]);
  const [profitabilitySettings, setProfitabilitySettings] = useState<ProfitabilitySettings>(defaultProfitabilitySettings);
  const [settingsForm, setSettingsForm] = useState({ fixedCosts: '0', expectedRepairs: '20', targetMargin: '30' });
  const [supplierForm, setSupplierForm] = useState(newSupplier);
  const [costForm, setCostForm] = useState({ quoteId: '', parts: '', hours: '0', rate: '35' });
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [inventoryValue, setInventoryValue] = useState(0);
  useEffect(() => {
    try {
      setSuppliers(safeArray(window.localStorage.getItem(`${prefix}-suppliers`), isSupplier));
      setCosts(safeArray(window.localStorage.getItem(`${prefix}-costs`), isCost));
      const savedSettings: unknown = JSON.parse(window.localStorage.getItem(`${prefix}-profitability-settings`) || 'null');
      if (isProfitabilitySettings(savedSettings)) { setProfitabilitySettings(savedSettings); setSettingsForm({ fixedCosts: String(savedSettings.monthlyFixedCostsCents / 100), expectedRepairs: String(savedSettings.expectedMonthlyRepairs), targetMargin: String(savedSettings.targetMarginPercent) }); }
      setInventoryValue(parseInventory(window.localStorage.getItem(inventoryStorageKey(owner))).reduce((sum, item) => sum + (item.unitPriceCents ?? 0) * item.quantity, 0));
    } catch {
      setSuppliers([]); setCosts([]); setInventoryValue(0);
    }
    setReady(true);
  }, [prefix, owner]);
  useEffect(() => { if (!ready) return; try { window.localStorage.setItem(`${prefix}-suppliers`, JSON.stringify(suppliers)); window.localStorage.setItem(`${prefix}-costs`, JSON.stringify(costs)); window.localStorage.setItem(`${prefix}-profitability-settings`, JSON.stringify(profitabilitySettings)); } catch { setError(fr ? 'Stockage local indisponible : exportez vos données.' : 'Local storage unavailable: export your data.'); } }, [suppliers, costs, profitabilitySettings, prefix, ready, fr]);
  const requestById = useMemo(() => new Map(requests.map(item => [item.id, item])), [requests]);
  const interventionById = useMemo(() => new Map(interventions.map(item => [item.id, item])), [interventions]);
  const acceptedQuotes = quotes.filter(item => item.status === 'accepted');
  function addSupplier(event: FormEvent) {
    event.preventDefault(); setError('');
    if (!supplierForm.name.trim()) return;
    setSuppliers(current => [...current, { ...supplierForm, id: crypto.randomUUID(), name: supplierForm.name.trim().slice(0, 120), contact: supplierForm.contact.trim().slice(0, 120), email: supplierForm.email.trim().slice(0, 254), phone: supplierForm.phone.trim().slice(0, 40), notes: supplierForm.notes.trim().slice(0, 500) }]);
    setSupplierForm(newSupplier);
  }
  function saveCost(event: FormEvent) {
    event.preventDefault(); setError('');
    const parts = Number(costForm.parts.replace(',', '.'));
    const hours = Number(costForm.hours.replace(',', '.'));
    const rate = Number(costForm.rate.replace(',', '.'));
    if (!costForm.quoteId || !Number.isFinite(parts) || parts < 0 || parts > 1000000 || !Number.isFinite(hours) || hours < 0 || hours > 10000 || !Number.isFinite(rate) || rate < 0 || rate > 100000) { setError(fr ? 'Vérifiez les coûts et le temps saisis.' : 'Check the entered costs and time.'); return; }
    const entry: Cost = { quoteId: costForm.quoteId, partsCents: Math.round(parts * 100), hours, hourlyRateCents: Math.round(rate * 100) };
    setCosts(current => [...current.filter(item => item.quoteId !== entry.quoteId), entry]);
    setCostForm({ quoteId: '', parts: '', hours: '0', rate: '35' });
  }
  function saveProfitabilitySettings(event: FormEvent) {
    event.preventDefault(); setError('');
    const fixedCosts = Number(settingsForm.fixedCosts.replace(',', '.'));
    const expectedRepairs = Number(settingsForm.expectedRepairs);
    const targetMargin = Number(settingsForm.targetMargin.replace(',', '.'));
    if (!Number.isFinite(fixedCosts) || fixedCosts < 0 || fixedCosts > 10000000 || !Number.isInteger(expectedRepairs) || expectedRepairs < 1 || expectedRepairs > 10000 || !Number.isFinite(targetMargin) || targetMargin < 0 || targetMargin >= 90) {
      setError(fr ? 'Vérifiez les frais fixes, le volume mensuel et la marge cible (0 à 89,9 %).' : 'Check overhead, monthly volume and target margin (0 to 89.9%).'); return;
    }
    setProfitabilitySettings({ monthlyFixedCostsCents: Math.round(fixedCosts * 100), expectedMonthlyRepairs: expectedRepairs, targetMarginPercent: targetMargin });
  }
  function exportBackup() {
    const backup = { version: 2, exportedAt: new Date().toISOString(), suppliers, costs, profitabilitySettings };
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `repairnow-fournisseurs-couts-${new Date().toISOString().slice(0,10)}.json`; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  }
  function exportOps() {
    // Legacy direct-only estimate was hors frais fixes, taxes et charges; its baseline formula was quote.amount_cents - cost.partsCents - labour. V140 additionally subtracts allocated fixed costs.
    const rows = [['Devis','Client','Appareil','Montant devis EUR','Pièces EUR','Heures','Taux horaire EUR','Coût main-d’œuvre EUR','Frais fixes alloués EUR','Contribution estimée EUR','Marge estimée %','Prix conseillé EUR']];
    acceptedQuotes.forEach(quote => { const intervention = interventionById.get(quote.intervention_id); const request = intervention ? requestById.get(intervention.request_id) : undefined; const cost = costs.find(item => item.quoteId === quote.id); const labour = cost ? Math.round(cost.hours * cost.hourlyRateCents) : 0; const result = cost ? calculateQuoteProfitability({ quoteAmountCents: quote.amount_cents, partsCostCents: cost.partsCents, labourHours: cost.hours, hourlyRateCents: cost.hourlyRateCents, settings: profitabilitySettings }) : null; rows.push([quote.id, request?.full_name ?? '', request ? `${request.brand} ${request.model}` : '', (quote.amount_cents / 100).toFixed(2), cost ? (cost.partsCents / 100).toFixed(2) : '', cost ? String(cost.hours) : '', cost ? (cost.hourlyRateCents / 100).toFixed(2) : '', cost ? (labour / 100).toFixed(2) : '', result ? (result.allocatedFixedCostsCents / 100).toFixed(2) : '', result ? (result.estimatedContributionCents / 100).toFixed(2) : '', result ? result.estimatedMarginPercent.toFixed(1) : '', result ? (result.minimumRecommendedQuoteCents / 100).toFixed(2) : '']); });
    const csv = '\uFEFF' + rows.map(row => row.map(value => `"${value.replace(/"/g, '""').replace(/^[=+\-@\t\r]/, "'$&")}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = `repairnow-marges-${new Date().toISOString().slice(0,10)}.csv`; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  }
  return <section className="space-y-5 border-t pt-6" aria-labelledby="suppliers-profit-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="suppliers-profit-title" className="flex items-center gap-2 text-xl font-semibold"><Factory className="size-5 text-primary"/>{fr ? 'Fournisseurs et rentabilité' : 'Suppliers and profitability'}</h2><p className="mt-1 text-sm text-muted-foreground">{fr ? 'Carnet fournisseurs et estimation des marges à partir des devis acceptés.' : 'Supplier directory and margin estimates from accepted quotes.'}</p></div><div className="flex gap-2"><Button type="button" variant="outline" onClick={exportBackup}><Download className="size-4"/>{fr ? 'Sauvegarde JSON' : 'JSON backup'}</Button><Button type="button" variant="outline" onClick={exportOps} disabled={!acceptedQuotes.length}><Download className="size-4"/>CSV</Button></div></div>
    <section className="rounded-xl border p-4 space-y-3" aria-labelledby="profitability-settings-title"><div><h3 id="profitability-settings-title" className="font-semibold">{fr ? 'Paramètres de rentabilité' : 'Profitability settings'}</h3><p className="text-sm text-muted-foreground">{fr ? 'Répartit les frais fixes mensuels sur le volume prévu et calcule un prix plancher selon votre marge cible.' : 'Allocates monthly overhead across expected repairs and calculates a floor price from your target margin.'}</p></div><form onSubmit={saveProfitabilitySettings} className="grid gap-2 sm:grid-cols-4"><label className="space-y-1 text-xs">{fr ? 'Frais fixes / mois (€)' : 'Monthly overhead (€)'}<Input type="number" min="0" max="10000000" step="0.01" value={settingsForm.fixedCosts} onChange={e=>setSettingsForm(v=>({...v,fixedCosts:e.target.value}))}/></label><label className="space-y-1 text-xs">{fr ? 'Interventions prévues / mois' : 'Expected repairs / month'}<Input type="number" min="1" max="10000" step="1" value={settingsForm.expectedRepairs} onChange={e=>setSettingsForm(v=>({...v,expectedRepairs:e.target.value}))}/></label><label className="space-y-1 text-xs">{fr ? 'Marge cible (%)' : 'Target margin (%)'}<Input type="number" min="0" max="89.9" step="0.1" value={settingsForm.targetMargin} onChange={e=>setSettingsForm(v=>({...v,targetMargin:e.target.value}))}/></label><Button type="submit" className="self-end">{fr ? 'Enregistrer les paramètres' : 'Save settings'}</Button></form><p className="text-xs text-muted-foreground">{fr ? `Frais fixes alloués par réparation : ${money(Math.ceil(profitabilitySettings.monthlyFixedCostsCents / profitabilitySettings.expectedMonthlyRepairs), locale)} · Marge cible : ${profitabilitySettings.targetMarginPercent.toLocaleString('fr-FR')} %.` : `Allocated overhead per repair: ${money(Math.ceil(profitabilitySettings.monthlyFixedCostsCents / profitabilitySettings.expectedMonthlyRepairs), locale)} · Target margin: ${profitabilitySettings.targetMarginPercent}%.`}</p></section>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="space-y-3 rounded-xl border p-4" aria-labelledby="supplier-directory-title"><h3 id="supplier-directory-title" className="font-semibold">{fr ? 'Carnet fournisseurs' : 'Supplier directory'}</h3><form onSubmit={addSupplier} className="grid gap-2 sm:grid-cols-2"><Input required maxLength={120} placeholder={fr ? 'Nom du fournisseur *' : 'Supplier name *'} value={supplierForm.name} onChange={e => setSupplierForm(v => ({...v,name:e.target.value}))}/><Input maxLength={120} placeholder={fr ? 'Contact' : 'Contact'} value={supplierForm.contact} onChange={e => setSupplierForm(v => ({...v,contact:e.target.value}))}/><Input type="email" maxLength={254} placeholder="E-mail" value={supplierForm.email} onChange={e => setSupplierForm(v => ({...v,email:e.target.value}))}/><Input maxLength={40} placeholder={fr ? 'Téléphone' : 'Phone'} value={supplierForm.phone} onChange={e => setSupplierForm(v => ({...v,phone:e.target.value}))}/><Input className="sm:col-span-2" maxLength={500} placeholder={fr ? 'Notes (catalogue, délais, conditions…)' : 'Notes (catalogue, lead times, terms…)'} value={supplierForm.notes} onChange={e => setSupplierForm(v => ({...v,notes:e.target.value}))}/><Button type="submit" className="sm:col-span-2"><Plus className="size-4"/>{fr ? 'Ajouter le fournisseur' : 'Add supplier'}</Button></form>
        <div className="space-y-2">{suppliers.map(supplier => <article key={supplier.id} className="flex items-start justify-between gap-2 border-t pt-3 text-sm"><div className="min-w-0"><p className="font-medium">{supplier.name}</p><p className="text-muted-foreground">{[supplier.contact,supplier.email,supplier.phone].filter(Boolean).join(' · ')}</p>{supplier.notes && <p className="text-muted-foreground">{supplier.notes}</p>}</div><Button type="button" size="icon" variant="ghost" aria-label={fr ? `Supprimer ${supplier.name}` : `Delete ${supplier.name}`} onClick={() => setSuppliers(current => current.filter(item => item.id !== supplier.id))}><Trash2 className="size-4"/></Button></article>)}{!suppliers.length && <p className="text-sm text-muted-foreground">{fr ? 'Aucun fournisseur enregistré.' : 'No suppliers saved.'}</p>}</div>
      </section>
      <section className="space-y-3 rounded-xl border p-4" aria-labelledby="margin-title"><h3 id="margin-title" className="flex items-center gap-2 font-semibold"><Calculator className="size-5 text-primary"/>{fr ? 'Calcul de marge par devis' : 'Margin per quote'}</h3><p className="text-sm text-muted-foreground">{fr ? 'Saisissez les coûts directs estimés. Le résultat est indicatif, hors taxes et charges sociales/fiscales. Les frais fixes sont répartis selon le volume mensuel prévu.' : 'Enter estimated direct costs. Results are indicative and exclude taxes and statutory charges; configured monthly overhead is allocated across the expected repair volume.'}</p><form onSubmit={saveCost} className="grid gap-2"><select required className="h-10 rounded-md border bg-background px-3" value={costForm.quoteId} onChange={e => setCostForm(v => ({...v,quoteId:e.target.value}))}><option value="">{fr ? 'Choisir un devis accepté…' : 'Choose accepted quote…'}</option>{acceptedQuotes.map(quote => { const intervention = interventionById.get(quote.intervention_id); const request = intervention ? requestById.get(intervention.request_id) : undefined; return <option key={quote.id} value={quote.id}>{request?.full_name ?? quote.id.slice(0,8)} · {(quote.amount_cents/100).toFixed(2)} €</option>; })}</select><div className="grid grid-cols-3 gap-2"><label className="space-y-1 text-xs">{fr ? 'Pièces (€)' : 'Parts (€)'}<Input required type="number" min="0" max="1000000" step="0.01" value={costForm.parts} onChange={e => setCostForm(v => ({...v,parts:e.target.value}))}/></label><label className="space-y-1 text-xs">{fr ? 'Heures' : 'Hours'}<Input required type="number" min="0" max="10000" step="0.25" value={costForm.hours} onChange={e => setCostForm(v => ({...v,hours:e.target.value}))}/></label><label className="space-y-1 text-xs">{fr ? 'Taux €/h' : 'Rate €/h'}<Input required type="number" min="0" max="100000" step="0.5" value={costForm.rate} onChange={e => setCostForm(v => ({...v,rate:e.target.value}))}/></label></div><Button type="submit" disabled={!acceptedQuotes.length}><Plus className="size-4"/>{fr ? 'Enregistrer les coûts' : 'Save costs'}</Button></form>
        <div className="space-y-2">{acceptedQuotes.map(quote => { const cost = costs.find(item => item.quoteId === quote.id); const labour = cost ? Math.round(cost.hours * cost.hourlyRateCents) : 0; const result = cost ? calculateQuoteProfitability({ quoteAmountCents: quote.amount_cents, partsCostCents: cost.partsCents, labourHours: cost.hours, hourlyRateCents: cost.hourlyRateCents, settings: profitabilitySettings }) : null; const intervention = interventionById.get(quote.intervention_id); const request = intervention ? requestById.get(intervention.request_id) : undefined; return <article key={quote.id} className="border-t pt-3 text-sm"><div className="flex justify-between gap-2"><span className="font-medium">{request?.full_name ?? quote.id.slice(0,8)}</span><span>{money(quote.amount_cents, locale)}</span></div>{cost ? <><p className="text-muted-foreground">{fr ? 'Pièces' : 'Parts'} : {money(cost.partsCents,locale)} · {cost.hours} h × {money(cost.hourlyRateCents,locale)}/h</p><p className={`font-semibold ${result!.estimatedContributionCents < 0 ? 'text-destructive' : result!.belowTarget ? 'text-amber-600' : 'text-primary'}`}>{fr ? 'Contribution estimée après frais fixes :' : 'Estimated contribution after overhead:'} {money(result!.estimatedContributionCents,locale)} ({result!.estimatedMarginPercent.toLocaleString(fr ? 'fr-FR' : 'en-GB',{maximumFractionDigits:1})} %)</p><p className="text-muted-foreground">{fr ? `Frais fixes alloués : ${money(result!.allocatedFixedCostsCents,locale)} · Prix conseillé pour atteindre la marge cible : ${money(result!.minimumRecommendedQuoteCents,locale)}` : `Allocated overhead: ${money(result!.allocatedFixedCostsCents,locale)} · Suggested quote for target margin: ${money(result!.minimumRecommendedQuoteCents,locale)}`}</p>{result!.belowTarget && <p className="font-medium text-amber-600">{fr ? 'Attention : ce devis est sous votre prix plancher indicatif.' : 'Warning: this quote is below your indicative floor price.'}</p>}</> : <p className="text-muted-foreground">{fr ? 'Coûts non renseignés.' : 'Costs not entered.'}</p>}</article>; })}{!acceptedQuotes.length && <p className="text-sm text-muted-foreground">{fr ? 'Les devis acceptés apparaîtront ici.' : 'Accepted quotes will appear here.'}</p>}</div>
      </section>
    </div>
    <p className="text-xs text-muted-foreground">{fr ? `Valeur indicative du stock enregistrée sur cet appareil : ${money(inventoryValue, locale)}. Fournisseurs, coûts et paramètres de rentabilité sont conservés localement dans ce navigateur ; exportez vos données régulièrement. La sauvegarde JSON contient les coordonnées fournisseurs : protégez ce fichier. Aucune commande fournisseur ni synchronisation cloud n’est déclenchée.` : `Indicative inventory value stored on this device: ${money(inventoryValue, locale)}. Suppliers, costs and profitability settings are stored locally in this browser; export regularly. The JSON backup contains supplier contact details; protect the file. No supplier order or cloud sync is triggered.`}</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>;
}
