import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Download, WalletCards } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { calculatePlatformCase, type PlatformCaseAdjustment, type PlatformEconomicsSettings } from '@/lib/platform-economics';

type Payment = { id: string; quote_id: string; amount_cents: number; status: string; paid_at: string | null; created_at: string };
type Quote = { id: string; intervention_id: string; amount_cents: number; description: string; status: string };
type Intervention = { id: string; repairer_id: string; status: string };
type Profile = { id: string; company: string };
type Props = { owner: string; payments: Payment[]; quotes: Quote[]; interventions: Intervention[]; profiles: Profile[]; locale: 'fr' | 'en' };
const defaults: PlatformEconomicsSettings = { commissionPercent: 20, processorFeePercent: 1.5, processorFixedFeeCents: 25, variableCostPerCaseCents: 150, monthlyFixedCostsCents: 0, expectedMonthlyPaidCases: 20 };
const money = (cents: number, locale: string) => new Intl.NumberFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: 'EUR' }).format(cents / 100);
const parseSettings = (value: unknown): value is PlatformEconomicsSettings => !!value && typeof value === 'object' && Object.entries(defaults).every(([key]) => Number.isFinite((value as Record<string, unknown>)[key] as number)) && (value as PlatformEconomicsSettings).commissionPercent >= 0 && (value as PlatformEconomicsSettings).commissionPercent <= 100 && (value as PlatformEconomicsSettings).processorFeePercent >= 0 && (value as PlatformEconomicsSettings).processorFeePercent <= 100 && Number.isSafeInteger((value as PlatformEconomicsSettings).processorFixedFeeCents) && (value as PlatformEconomicsSettings).processorFixedFeeCents >= 0 && Number.isSafeInteger((value as PlatformEconomicsSettings).variableCostPerCaseCents) && (value as PlatformEconomicsSettings).variableCostPerCaseCents >= 0 && Number.isSafeInteger((value as PlatformEconomicsSettings).monthlyFixedCostsCents) && (value as PlatformEconomicsSettings).monthlyFixedCostsCents >= 0 && Number.isSafeInteger((value as PlatformEconomicsSettings).expectedMonthlyPaidCases) && (value as PlatformEconomicsSettings).expectedMonthlyPaidCases >= 1 && (value as PlatformEconomicsSettings).expectedMonthlyPaidCases <= 100000;
const validAdjustments = (value: unknown): value is Record<string, PlatformCaseAdjustment> => !!value && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every(item => !!item && typeof item === 'object' && Number.isSafeInteger((item as PlatformCaseAdjustment).refundCents) && (item as PlatformCaseAdjustment).refundCents >= 0 && ((item as PlatformCaseAdjustment).partnerPayoutCents === null || (item as PlatformCaseAdjustment).partnerPayoutCents === undefined || (Number.isSafeInteger((item as PlatformCaseAdjustment).partnerPayoutCents) && (item as PlatformCaseAdjustment).partnerPayoutCents! >= 0)));

export function PlatformEconomics({ owner, payments, quotes, interventions, profiles, locale }: Props) {
  const fr = locale === 'fr';
  const storagePrefix = `repairnow-platform-economics-v1-${encodeURIComponent(owner.trim().toLowerCase())}`;
  const [settings, setSettings] = useState<PlatformEconomicsSettings>(defaults);
  const [adjustments, setAdjustments] = useState<Record<string, PlatformCaseAdjustment>>({});
  const [form, setForm] = useState({ commission: '20', feePercent: '1.5', feeFixed: '0.25', variable: '1.5', fixed: '0', volume: '20' });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    try {
      const rawSettings: unknown = JSON.parse(window.localStorage.getItem(`${storagePrefix}-settings`) || 'null');
      const rawAdjustments: unknown = JSON.parse(window.localStorage.getItem(`${storagePrefix}-adjustments`) || 'null');
      if (parseSettings(rawSettings)) { setSettings(rawSettings); setForm({ commission: String(rawSettings.commissionPercent), feePercent: String(rawSettings.processorFeePercent), feeFixed: String(rawSettings.processorFixedFeeCents / 100), variable: String(rawSettings.variableCostPerCaseCents / 100), fixed: String(rawSettings.monthlyFixedCostsCents / 100), volume: String(rawSettings.expectedMonthlyPaidCases) }); }
      if (validAdjustments(rawAdjustments)) setAdjustments(rawAdjustments);
    } catch { setError(fr ? 'Les paramètres locaux sont illisibles. Les valeurs par défaut sont utilisées.' : 'Local settings could not be read. Defaults are being used.'); }
    setReady(true);
  }, [storagePrefix, fr]);
  useEffect(() => { if (!ready) return; try { window.localStorage.setItem(`${storagePrefix}-settings`, JSON.stringify(settings)); window.localStorage.setItem(`${storagePrefix}-adjustments`, JSON.stringify(adjustments)); } catch { setError(fr ? 'Stockage local indisponible : exportez vos données.' : 'Local storage unavailable: export your data.'); } }, [ready, storagePrefix, settings, adjustments, fr]);
  const quoteById = useMemo(() => new Map(quotes.map(item => [item.id, item])), [quotes]);
  const interventionById = useMemo(() => new Map(interventions.map(item => [item.id, item])), [interventions]);
  const profileById = useMemo(() => new Map(profiles.map(item => [item.id, item])), [profiles]);
  const paidCases = useMemo(() => payments.filter(item => item.status === 'paid' && quoteById.has(item.quote_id)).map(payment => {
    const quote = quoteById.get(payment.quote_id)!;
    const intervention = interventionById.get(quote.intervention_id);
    const adjustment = adjustments[payment.id] ?? { refundCents: 0, partnerPayoutCents: null };
    const result = calculatePlatformCase({ amountCents: payment.amount_cents, refundCents: adjustment.refundCents, partnerPayoutCents: adjustment.partnerPayoutCents, settings });
    const date = payment.paid_at ?? payment.created_at;
    return { payment, quote, partner: intervention ? profileById.get(intervention.repairer_id)?.company ?? (fr ? 'Partenaire non identifié' : 'Unknown partner') : (fr ? 'Partenaire non identifié' : 'Unknown partner'), date, result };
  }).sort((a,b) => b.date.localeCompare(a.date)), [payments, quoteById, interventionById, profileById, adjustments, settings, fr]);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthCases = paidCases.filter(item => item.date.startsWith(currentMonth));
  const totals = (items: typeof paidCases) => items.reduce((sum, item) => ({ collected: sum.collected + item.result.collectedNetCents, commission: sum.commission + item.result.commissionRevenueCents, partner: sum.partner + item.result.partnerPayoutCents, platformRevenue: sum.platformRevenue + item.result.platformRevenueAfterPartnerPayoutCents, fees: sum.fees + item.result.processorFeeCents, contribution: sum.contribution + item.result.estimatedContributionCents }), { collected: 0, commission: 0, partner: 0, platformRevenue: 0, fees: 0, contribution: 0 });
  const month = totals(monthCases);
  const all = totals(paidCases);
  function saveSettings(event: FormEvent) {
    event.preventDefault(); setError('');
    const commission = Number(form.commission.replace(',', '.'));
    const feePercent = Number(form.feePercent.replace(',', '.'));
    const feeFixed = Number(form.feeFixed.replace(',', '.'));
    const variable = Number(form.variable.replace(',', '.'));
    const fixed = Number(form.fixed.replace(',', '.'));
    const volume = Number(form.volume);
    if (![commission, feePercent, feeFixed, variable, fixed, volume].every(Number.isFinite) || commission < 0 || commission > 100 || feePercent < 0 || feePercent > 100 || feeFixed < 0 || variable < 0 || fixed < 0 || volume < 1 || volume > 100000 || !Number.isInteger(volume) || [feeFixed, variable, fixed].some(value => value > 10000000)) { setError(fr ? 'Vérifie les paramètres économiques saisis.' : 'Check the entered economic settings.'); return; }
    setSettings({ commissionPercent: commission, processorFeePercent: feePercent, processorFixedFeeCents: Math.round(feeFixed * 100), variableCostPerCaseCents: Math.round(variable * 100), monthlyFixedCostsCents: Math.round(fixed * 100), expectedMonthlyPaidCases: volume });
  }
  function updateAdjustment(paymentId: string, field: 'refundCents' | 'partnerPayoutCents', raw: string) {
    const value = raw.trim() === '' ? (field === 'refundCents' ? 0 : null) : Math.round(Number(raw.replace(',', '.')) * 100);
    if (value !== null && (!Number.isSafeInteger(value) || value < 0 || value > 100000000)) return;
    setAdjustments(current => ({ ...current, [paymentId]: { ...(current[paymentId] ?? { refundCents: 0, partnerPayoutCents: null }), [field]: value } } as Record<string, PlatformCaseAdjustment>));
  }
  function exportCsv() {
    const rows = [['Date paiement','ID devis','Partenaire','Encaissé net EUR','Commission théorique EUR','Reversement partenaire EUR','Revenu plateforme après reversement EUR','Frais paiement estimés EUR','Contribution plateforme estimée EUR','Remboursement saisi EUR'], ...paidCases.map(item => [item.date,item.quote.id,item.partner,(item.result.collectedNetCents/100).toFixed(2),(item.result.commissionRevenueCents/100).toFixed(2),(item.result.partnerPayoutCents/100).toFixed(2),(item.result.platformRevenueAfterPartnerPayoutCents/100).toFixed(2),(item.result.processorFeeCents/100).toFixed(2),(item.result.estimatedContributionCents/100).toFixed(2),((adjustments[item.payment.id]?.refundCents ?? 0)/100).toFixed(2)])];
    const csv = '\uFEFF' + rows.map(row => row.map(cell => `"${String(cell).replaceAll('"','""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'repairnow-pilotage-plateforme.csv'; link.click(); URL.revokeObjectURL(url);
  }
  return <section className="space-y-5" aria-labelledby="platform-economics-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="platform-economics-title" className="flex items-center gap-2 text-xl font-semibold"><WalletCards className="size-5 text-primary"/>{fr ? 'Pilotage économique de la plateforme' : 'Platform economics dashboard'}</h2><p className="mt-1 text-sm text-muted-foreground">{fr ? 'RepairNow met en relation clients et réparateurs partenaires : les chiffres ci-dessous mesurent la commission de plateforme, pas le travail de réparation.' : 'RepairNow connects customers with repair partners: these figures measure platform commission, not repair labour.'}</p></div><Button type="button" variant="outline" onClick={exportCsv} disabled={!paidCases.length}><Download className="size-4"/>{fr ? 'Exporter CSV' : 'Export CSV'}</Button></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[
      [fr ? 'Paiements confirmés ce mois' : 'Paid this month', String(monthCases.length)],
      [fr ? 'Volume encaissé net ce mois' : 'Net collected this month', money(month.collected,locale)],
      [fr ? 'Commissions estimées ce mois' : 'Estimated commission this month', money(month.commission,locale)],
      [fr ? 'Contribution plateforme estimée' : 'Estimated platform contribution', money(month.contribution,locale)],
    ].map(([label,value])=><article key={label} className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p></article>)}</div>
    <section className="space-y-3 rounded-xl border p-4"><h3 className="font-semibold">{fr ? 'Paramètres du modèle économique' : 'Business model settings'}</h3><p className="text-sm text-muted-foreground">{fr ? 'Valeurs indicatives à remplacer par les conditions réelles de RepairNow et les frais réellement facturés par le prestataire de paiement.' : 'Illustrative values: replace them with RepairNow’s actual terms and the payment processor’s actual fees.'}</p><form onSubmit={saveSettings} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className="space-y-1 text-sm">{fr ? 'Commission plateforme (%)' : 'Platform commission (%)'}<Input type="number" min="0" max="100" step="0.1" value={form.commission} onChange={e=>setForm(v=>({...v,commission:e.target.value}))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Frais paiement (%) estimés' : 'Estimated payment fee (%)'}<Input type="number" min="0" max="100" step="0.01" value={form.feePercent} onChange={e=>setForm(v=>({...v,feePercent:e.target.value}))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Frais fixes paiement (€)' : 'Fixed payment fee (€)'}<Input type="number" min="0" step="0.01" value={form.feeFixed} onChange={e=>setForm(v=>({...v,feeFixed:e.target.value}))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Coût opérationnel / dossier (€)' : 'Operating cost / case (€)'}<Input type="number" min="0" step="0.01" value={form.variable} onChange={e=>setForm(v=>({...v,variable:e.target.value}))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Frais fixes plateforme / mois (€)' : 'Platform overhead / month (€)'}<Input type="number" min="0" step="0.01" value={form.fixed} onChange={e=>setForm(v=>({...v,fixed:e.target.value}))}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Paiements prévus / mois' : 'Expected paid cases / month'}<Input type="number" min="1" max="100000" step="1" value={form.volume} onChange={e=>setForm(v=>({...v,volume:e.target.value}))}/></label>
      <Button type="submit" className="sm:col-span-2 lg:col-span-3">{fr ? 'Enregistrer les paramètres' : 'Save settings'}</Button>
    </form></section>
    <section className="space-y-3"><h3 className="font-semibold">{fr ? 'Paiements confirmés et reversements estimés' : 'Confirmed payments and estimated partner payouts'}</h3>{paidCases.map(item=><article key={item.payment.id} className="space-y-2 rounded-xl border p-4 text-sm"><div className="flex flex-wrap justify-between gap-2"><div><p className="font-semibold">{item.partner}</p><p className="text-muted-foreground">{item.quote.description.slice(0,180)} · {new Date(item.date).toLocaleDateString(fr?'fr-FR':'en-GB')}</p></div><p className="font-semibold">{money(item.payment.amount_cents,locale)}</p></div><div className="grid gap-2 sm:grid-cols-2"><label className="space-y-1 text-xs">{fr ? 'Remboursement réel saisi (€)' : 'Actual refund entered (€)'}<Input type="number" min="0" max={(item.payment.amount_cents/100).toFixed(2)} step="0.01" value={((adjustments[item.payment.id]?.refundCents ?? 0)/100).toString()} onChange={e=>updateAdjustment(item.payment.id,'refundCents',e.target.value)}/></label><label className="space-y-1 text-xs">{fr ? 'Reversement partenaire réel (€), facultatif' : 'Actual partner payout (€), optional'}<Input type="number" min="0" max={(item.result.collectedNetCents/100).toFixed(2)} step="0.01" placeholder={(item.result.estimatedPartnerPayoutCents/100).toFixed(2)} value={adjustments[item.payment.id]?.partnerPayoutCents == null ? '' : (adjustments[item.payment.id].partnerPayoutCents!/100).toString()} onChange={e=>updateAdjustment(item.payment.id,'partnerPayoutCents',e.target.value)}/></label></div><div className="grid gap-1 text-muted-foreground sm:grid-cols-2"><p>{fr?'Commission plateforme estimée':'Estimated platform commission'} : {money(item.result.commissionRevenueCents,locale)}</p><p>{fr?'Reversement partenaire':'Partner payout'} : {money(item.result.partnerPayoutCents,locale)}{adjustments[item.payment.id]?.partnerPayoutCents != null ? (fr?' · réel saisi':' · entered actual') : (fr?' · estimé':' · estimated')}</p><p>{fr?'Revenu plateforme après reversement':'Platform revenue after partner payout'} : {money(item.result.platformRevenueAfterPartnerPayoutCents,locale)}</p><p>{fr?'Frais de paiement estimés':'Estimated processing fees'} : {money(item.result.processorFeeCents,locale)}</p><p className="font-semibold text-foreground">{fr?'Contribution estimée':'Estimated contribution'} : {money(item.result.estimatedContributionCents,locale)}</p></div></article>)}{!paidCases.length&&<p className="rounded-xl border p-4 text-sm text-muted-foreground">{fr ? 'Aucun paiement confirmé disponible. Les devis acceptés mais non payés ne sont pas comptés comme chiffre encaissé.' : 'No confirmed payments available. Accepted but unpaid quotes are not counted as collected revenue.'}</p>}</section>
    <p className="text-xs text-muted-foreground">{fr ? `Historique : ${paidCases.length} paiement(s) confirmé(s) · encaissé net cumulé ${money(all.collected,locale)} · commissions estimées ${money(all.commission,locale)} · reversements partenaires ${money(all.partner,locale)} · revenu plateforme après reversement ${money(all.platformRevenue,locale)} · frais de paiement estimés ${money(all.fees,locale)} · contribution estimée ${money(all.contribution,locale)}. Les remboursements et reversements réels sont à saisir manuellement. Aucun transfert Stripe n'est déclenché. Paramètres et ajustements sont stockés localement dans ce navigateur et ne constituent pas une comptabilité.` : `History: ${paidCases.length} confirmed payment(s) · cumulative net collected ${money(all.collected,locale)} · estimated commission ${money(all.commission,locale)} · partner payouts ${money(all.partner,locale)} · estimated processing fees ${money(all.fees,locale)} · estimated contribution ${money(all.contribution,locale)}. Actual refunds and partner payouts must be entered manually. No Stripe transfer is triggered. Settings and adjustments are stored locally in this browser and are not accounting records.`}</p>
    {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>;
}
