import { useMemo } from 'react';
import { ChartNoAxesCombined, CircleAlert, Megaphone } from 'lucide-react';
import { summarizeGrowth, type GrowthIntervention, type GrowthPayment, type GrowthQuote, type GrowthRequest } from '@/lib/growth-dashboard';
import { AcquisitionCampaignTools } from '@/components/site/AcquisitionCampaignTools';

type Props = { requests: GrowthRequest[]; interventions: GrowthIntervention[]; quotes: GrowthQuote[]; payments: GrowthPayment[]; locale: 'fr' | 'en' };
export function GrowthDashboard({ requests, interventions, quotes, payments, locale }: Props) {
  const fr = locale === 'fr';
  const data = useMemo(() => summarizeGrowth({ requests, interventions, quotes, payments }), [requests, interventions, quotes, payments]);
  const max = Math.max(1, ...data.days.map(day => day.requests));
  const stages = [
    { label: fr ? 'Demandes reçues' : 'Requests received', value: data.periodRequests, rate: 100 },
    { label: fr ? 'Affectées à un partenaire' : 'Assigned to a partner', value: data.assigned, rate: data.rates.assigned },
    { label: fr ? 'Avec devis' : 'With a quote', value: data.quoted, rate: data.rates.quoted },
    { label: fr ? 'Devis acceptés' : 'Quotes accepted', value: data.accepted, rate: data.rates.accepted },
    { label: fr ? 'Réparations payées' : 'Paid repairs', value: data.paid, rate: data.rates.paid },
  ];
  return <section className="space-y-5 rounded-xl border p-4 sm:p-5" aria-labelledby="growth-dashboard-title">
    <div className="flex items-start gap-3"><ChartNoAxesCombined className="mt-1 size-5 text-primary"/><div><h2 id="growth-dashboard-title" className="text-xl font-semibold">{fr ? 'Croissance & conversion RepairNow' : 'RepairNow growth & conversion'}</h2><p className="mt-1 text-sm text-muted-foreground">{fr ? 'Parcours des demandes créées sur les 30 derniers jours, jusqu’au paiement confirmé.' : 'Journey of requests created in the last 30 days through confirmed payment.'}</p></div></div>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[
      [fr ? 'Demandes reçues' : 'Requests received', data.periodRequests],
      [fr ? 'Taux de transformation payé' : 'Paid conversion rate', `${data.rates.paid}%`],
      [fr ? 'Demandes sans partenaire après 24 h' : 'Unassigned after 24 h', data.unassignedOver24h],
      [fr ? 'Devis acceptés non payés' : 'Accepted quotes unpaid', data.acceptedUnpaid],
    ].map(([label, value]) => <article key={String(label)} className="rounded-lg border bg-muted/20 p-3"><p className="text-xs text-muted-foreground">{String(label)}</p><p className="mt-1 text-xl font-semibold tabular-nums">{String(value)}</p></article>)}</div>
    <div className="space-y-3"><h3 className="font-semibold">{fr ? 'Entonnoir de conversion — 30 jours' : 'Conversion funnel — 30 days'}</h3>{stages.map((stage, index) => <div key={stage.label} className="space-y-1"><div className="flex justify-between gap-3 text-sm"><span>{stage.label}</span><span className="font-medium tabular-nums">{stage.value} · {stage.rate}%</span></div><div className="h-3 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${data.periodRequests ? Math.min(100, stage.value / data.periodRequests * 100) : 0}%` }}/></div>{index < stages.length - 1 && <div className="sr-only"/>}</div>)}</div>
    <div className="space-y-2"><h3 className="font-semibold">{fr ? 'Demandes entrantes — 7 derniers jours' : 'Incoming requests — last 7 days'}</h3><div className="grid grid-cols-7 items-end gap-2 rounded-lg border p-3">{data.days.map(day => <div key={day.key} className="flex min-w-0 flex-col items-center gap-1"><span className="text-xs tabular-nums text-muted-foreground">{day.requests}</span><div className="flex h-20 w-full items-end rounded bg-muted"><div className="w-full rounded bg-primary" style={{ height: `${day.requests ? Math.max(6, day.requests / max * 100) : 0}%` }}/></div><span className="text-[11px] text-muted-foreground">{day.label}</span></div>)}</div></div>
    <div className="grid gap-3 sm:grid-cols-2"><article className="rounded-lg border p-3"><h3 className="flex items-center gap-2 font-semibold"><CircleAlert className="size-4 text-amber-600"/>{fr ? 'Points de friction opérationnels' : 'Operational friction'}</h3><ul className="mt-2 space-y-1 text-sm text-muted-foreground"><li>{data.unassignedOver24h} {fr ? 'demande(s) sans partenaire depuis plus de 24 h' : 'request(s) without a partner for over 24 h'}</li><li>{data.awaitingQuoteOver72h} {fr ? 'intervention(s) active(s) sans devis après 72 h' : 'active intervention(s) without a quote after 72 h'}</li><li>{data.acceptedUnpaid} {fr ? 'devis accepté(s) sans paiement confirmé' : 'accepted quote(s) without confirmed payment'}</li></ul></article><article className="rounded-lg border p-3"><h3 className="flex items-center gap-2 font-semibold"><Megaphone className="size-4 text-primary"/>{fr ? 'Origine des clients' : 'Customer acquisition source'}</h3><p className="mt-2 text-sm text-muted-foreground">{fr ? 'Non renseignée dans les données actuelles. Aucun canal (Google, réseaux sociaux, publicité, bouche-à-oreille) n’est attribué sans preuve.' : 'Not captured in current data. No channel (search, social, ads, referrals) is assigned without evidence.'}</p></article></div>
    <AcquisitionCampaignTools locale={locale}/>
    <p className="text-xs text-muted-foreground">{fr ? 'Les taux sont calculés sur les demandes créées pendant les 30 derniers jours et rapprochées des interventions, devis et paiements disponibles. Les étapes peuvent évoluer après la création de la demande. Les demandes historiques sont limitées aux 100 dernières chargées par l’administration ; les taux restent donc indicatifs si le volume dépasse cette limite.' : 'Rates use requests created in the last 30 days matched to available interventions, quotes and payments. Stages may progress after request creation. Historical requests are limited to the latest 100 loaded by administration, so rates are indicative when volume exceeds this limit.'}</p>
  </section>;
}
