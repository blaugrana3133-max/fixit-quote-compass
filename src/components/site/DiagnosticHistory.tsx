import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { History, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { diagnosticHistory, reviewDiagnostic } from '@/lib/diagnostic.functions';
import { checkVerdicts, type DiagnosticRecord, type DiagnosticReview } from '@/lib/diagnostic-rules';
import { useI18n } from '@/lib/i18n';

export const diagnosticHistoryKey = (id: string) => ['diagnostic-history', id] as const;

function Review({ record, interventionId }: { record: DiagnosticRecord; interventionId: string }) {
  const { t, locale } = useI18n();
  const save = useServerFn(reviewDiagnostic);
  const cache = useQueryClient();
  const [checks, setChecks] = useState<DiagnosticReview['checks']>(record.review?.checks ?? record.result.checks.map(() => 'not_done'));
  const [hypothesis, setHypothesis] = useState<DiagnosticReview['hypothesis'] | ''>(record.review?.hypothesis ?? '');
  const [note, setNote] = useState(record.review?.note ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!hypothesis || busy) return;
    setBusy(true); setError(''); setSaved(false);
    try {
      await save({ data: { id: record.id, checks, hypothesis, note } });
      await cache.invalidateQueries({ queryKey: diagnosticHistoryKey(interventionId) });
      setSaved(true);
    } catch { setError(t('work.error')); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-5 space-y-4 border-t pt-4">
    <h4 className="font-semibold">{t('ai.verifyTitle')}</h4>
    {record.result.checks.map((check, index) => <label key={index} className="grid gap-2 text-sm sm:grid-cols-2">
      <span>{check}</span>
      <select className="min-w-0 rounded-md border bg-background p-2" value={checks[index] ?? 'not_done'} disabled={busy} onChange={event => {
        const value = checkVerdicts.find(v => v === event.target.value);
        if (value) setChecks(current => current.map((v, i) => i === index ? value : v));
      }}>{checkVerdicts.map(value => <option key={value} value={value}>{t(`ai.v.${value}`)}</option>)}</select>
    </label>)}
    <label className="block space-y-2 text-sm"><span>{t('ai.hypothesis')}</span><select required className="block w-full rounded-md border bg-background p-2" value={hypothesis} disabled={busy} onChange={event => {
      const value = event.target.value;
      if (value === 'confirmed' || value === 'partly' || value === 'rejected' || value === '') setHypothesis(value);
    }}><option value="">{t('ai.pending')}</option>{(['confirmed', 'partly', 'rejected'] as const).map(value => <option key={value} value={value}>{t(`ai.h.${value}`)}</option>)}</select></label>
    <label className="block space-y-2 text-sm"><span>{t('ai.note')}</span><Textarea value={note} maxLength={1000} disabled={busy} onChange={e => setNote(e.target.value)} /></label>
    {record.reviewedAt && <p className="text-sm text-muted-foreground">{t('ai.reviewed')} {new Date(record.reviewedAt).toLocaleString(locale)}</p>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {saved && <p role="status" className="text-primary">{t('ai.reviewSaved')}</p>}
    <Button type="submit" disabled={busy || !hypothesis}>{busy && <LoaderCircle className="animate-spin" />}{t('ai.saveReview')}</Button>
  </form>;
}

export function DiagnosticHistory({ interventionId }: { interventionId: string }) {
  const { t, locale } = useI18n();
  const load = useServerFn(diagnosticHistory);
  const [open, setOpen] = useState(false);
  const query = useQuery({ queryKey: diagnosticHistoryKey(interventionId), queryFn: () => load({ data: { interventionId } }), enabled: open });
  const money = (cents: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(cents / 100);
  return <details className="border-t py-4" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary className="flex cursor-pointer items-center gap-2 font-semibold"><History className="size-5 text-primary" />{t('ai.history')}</summary>
    {open && <div className="mt-4 space-y-5">
      {query.isPending && <LoaderCircle className="animate-spin" aria-label={t('ai.loading')} />}
      {query.isError && <div role="alert"><p className="text-destructive">{t('work.error')}</p><Button variant="outline" onClick={() => void query.refetch()}>{t('security.refresh')}</Button></div>}
      {query.data?.length === 0 && <p className="text-muted-foreground">{t('ai.historyEmpty')}</p>}
      {query.data?.map(record => <details key={record.id} className="border-b pb-4">
        <summary className="cursor-pointer text-sm font-medium">{new Date(record.at).toLocaleString(locale)} · {t(record.review ? 'ai.verifyTitle' : 'ai.pending')}</summary>
        <div className="mt-4 space-y-4">
          <section><h4 className="font-semibold">{t('ai.provided')}</h4><p className="whitespace-pre-wrap text-sm">{record.description}</p><p className="text-sm text-muted-foreground">{record.photoCount} {t('ai.photoCount')}</p></section>
          <p className="whitespace-pre-wrap">{record.result.diagnosis}</p>
          <p className="text-sm text-primary">{t('ai.review')}</p>
          {record.result.warnings.length > 0 && <section><h4 className="font-semibold text-destructive">{t('ai.warnings')}</h4><ul className="list-disc pl-5 text-sm">{record.result.warnings.map((warning, i) => <li key={i}>{warning}</li>)}</ul></section>}
          <section><h4 className="font-semibold">{t('work.details')}</h4><p className="whitespace-pre-wrap text-sm">{record.result.quoteDescription}</p><p className="mt-2 text-sm">{t('ai.estimate')} : {record.result.minCents === null || record.result.maxCents === null ? t('ai.unknown') : `${money(record.result.minCents)} – ${money(record.result.maxCents)}`}</p><p className="text-sm text-muted-foreground">{t('ai.noGuarantee')}</p></section>
          <Review record={record} interventionId={interventionId} />
        </div>
      </details>)}
    </div>}
  </details>;
}