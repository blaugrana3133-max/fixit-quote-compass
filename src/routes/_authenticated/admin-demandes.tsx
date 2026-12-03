import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { BarChart3, Inbox, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { requestsDashboard } from '@/lib/operations.functions';
import { filterRequests, requestStatuses, summarizeRequests, requestsCsv } from '@/lib/operations-rules';
import { useI18n } from '@/lib/i18n';

const options = queryOptions({ queryKey: ['requests-dashboard'], queryFn: () => requestsDashboard() });

export const Route = createFileRoute('/_authenticated/admin-demandes')({
  loader: ({ context }) => context.queryClient.ensureQueryData(options),
  head: () => ({ meta: [
    { title: 'Demandes reçues — RepairNow' },
    { name: 'description', content: 'Tableau de bord des demandes de réparation reçues, filtrables par statut et date.' },
    { property: 'og:title', content: 'Demandes reçues — RepairNow' },
    { property: 'og:description', content: 'Suivi des demandes de réparation.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex' },
  ] }),
  errorComponent: ({ error }) => <p role="alert" className="p-10 text-destructive">{error instanceof Error ? error.message : String(error)}</p>,
  notFoundComponent: () => <p className="p-10">—</p>,
  component: Dashboard,
});

function Dashboard() {
  const { data } = useSuspenseQuery(options);
  const { t, locale } = useI18n();
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const rows = filterRequests(data, status, from, to);
  const summary = summarizeRequests(rows);
  const label = (value: string) => (requestStatuses as readonly string[]).includes(value) ? t(`req.${value as typeof requestStatuses[number]}`) : value;
  const periods = [
    { key: 'total', label: t('req.total') },
    { key: 'day', label: t('req.last24') },
    { key: 'week', label: t('req.last7') },
    { key: 'month', label: t('req.last30') },
  ] as const;

  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="flex items-center gap-3 text-3xl font-bold"><Inbox className="text-primary" />{t('req.title')}</h1><Button variant="outline" onClick={() => {
        const csv = requestsCsv(rows, { status: label, period: { total: t('req.total'), day: t('req.last24'), week: t('req.last7'), month: t('req.last30') } });
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a'); link.href = url; link.download = `repairnow-demandes-${new Date().toISOString().slice(0, 10)}.csv`; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }}><Download />{t('req.export')}</Button></div>

      <section aria-labelledby="period-summary" className="space-y-3">
        <h2 id="period-summary" className="flex items-center gap-2 text-xl font-semibold"><BarChart3 className="text-primary" />{t('req.summaryPeriod')}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {periods.map(period => <article key={period.key} className="rounded-lg border bg-card p-4"><p className="text-sm text-muted-foreground">{period.label}</p><p className="mt-1 text-3xl font-bold">{summary.periods[period.key]}</p></article>)}
        </div>
      </section>

      <section aria-labelledby="status-summary" className="space-y-3">
        <h2 id="status-summary" className="text-xl font-semibold">{t('req.summaryStatus')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {requestStatuses.map(value => <article key={value} className="rounded-lg border bg-muted/30 p-4"><p className="text-sm text-muted-foreground">{label(value)}</p><p className="mt-1 text-2xl font-bold">{summary.byStatus[value]}</p></article>)}
        </div>
      </section>

      <div className="flex flex-wrap items-end gap-4">
        <label>{t('req.status')}<select aria-label={t('req.status')} className="block h-10 rounded-md border bg-background px-3" value={status} onChange={event => setStatus(event.target.value)}><option value="">{t('req.all')}</option>{requestStatuses.map(value => <option key={value} value={value}>{label(value)}</option>)}</select></label>
        <label>{t('req.from')}<Input type="date" value={from} onChange={event => setFrom(event.target.value)} /></label>
        <label>{t('req.to')}<Input type="date" value={to} onChange={event => setTo(event.target.value)} /></label>
        <p className="pb-2 text-muted-foreground">{rows.length} {t('req.count')}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b"><tr><th className="py-3">{t('security.date')}</th><th>{t('req.status')}</th><th>{t('req.device')}</th><th>{t('work.city')}</th><th>{t('req.reference')}</th></tr></thead>
          <tbody>{rows.map(row => <tr key={row.id} className="border-b"><td className="whitespace-nowrap py-3 pr-3">{new Date(row.at).toLocaleString(locale)}</td><td className="pr-3">{label(row.status)}</td><td className="pr-3">{row.category} · {row.brand} {row.model}</td><td className="pr-3">{row.city}</td><td className="font-mono">{row.id.slice(0, 8)}</td></tr>)}</tbody>
        </table>
        {!rows.length && <p className="py-8 text-muted-foreground">{t('req.empty')}</p>}
      </div>
    </section>
  );
}
