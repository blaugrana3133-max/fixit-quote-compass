import { useState } from 'react';
import { Download, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import { filterRequests, requestsCsv, requestStatuses, summarizeRequests, type DashboardRequest } from '@/lib/operations-rules';

export function RepairerActivity({ requests }: { requests: DashboardRequest[] }) {
  const { t } = useI18n();
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const rows = filterRequests(requests, status, from, to);
  const summary = summarizeRequests(rows);
  const label = (value: string) => {
    const found = requestStatuses.find(s => s === value);
    return found ? t(`req.${found}`) : value;
  };
  const period = { total: t('req.total'), day: t('req.last24'), week: t('req.last7'), month: t('req.last30') };
  function download() {
    const url = URL.createObjectURL(new Blob([requestsCsv(rows, { status: label, period })], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `repairnow-activite-${new Date().toISOString().slice(0, 10)}.csv`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className="space-y-5 border-b pb-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-xl font-semibold"><BarChart3 className="text-primary" />{t('req.title')}</h2><Button variant="outline" onClick={download}><Download />{t('req.export')}</Button></div>
    <div className="flex flex-wrap items-end gap-4"><label className="space-y-2 text-sm">{t('req.status')}<select className="block h-10 rounded-md border bg-background px-3" value={status} onChange={e => setStatus(e.target.value)}><option value="">{t('req.all')}</option>{requestStatuses.filter(s => s !== 'nouvelle').map(s => <option key={s} value={s}>{label(s)}</option>)}</select></label><label className="space-y-2 text-sm">{t('req.from')}<Input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label><label className="space-y-2 text-sm">{t('req.to')}<Input type="date" value={to} onChange={e => setTo(e.target.value)} /></label></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{(['total','day','week','month'] as const).map(key => <article key={key} className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">{period[key]}</p><p className="mt-2 text-2xl font-bold">{summary.periods[key]}</p></article>)}</div>
    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">{requestStatuses.filter(s => s !== 'nouvelle').map(s => <p key={s}>{label(s)} : <strong>{summary.byStatus[s]}</strong></p>)}</div>
  </section>;
}