import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Copy, LoaderCircle, MessageSquareText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/lib/i18n';
import { draftClientExplanation } from '@/lib/client-explanation.functions';

export function ClientExplanation({ interventionId, email }: { interventionId: string; email?: string | undefined }) {
  const { t, locale } = useI18n();
  const draft = useServerFn(draftClientExplanation);
  const [diagnosis, setDiagnosis] = useState('');
  const [repairPlan, setRepairPlan] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setCopied(false);
    try {
      const r = await draft({ data: { interventionId, diagnosis, repairPlan, locale: locale === 'fr' ? 'fr' : 'en' } });
      if (r.ok) setText(r.text); else setError(t(`explain.err.${r.reason}`));
    } catch (err) { setError(err instanceof Error ? err.message : t('explain.err.unavailable')); }
    finally { setBusy(false); }
  }
  return <details className="border-l-2 border-accent pl-4"><summary className="font-medium flex items-center gap-2 cursor-pointer"><MessageSquareText className="size-4 text-primary"/>{t('explain.title')}</summary>
    <form onSubmit={submit} className="space-y-3 mt-3">
      <p className="text-sm text-muted-foreground">{t('explain.intro')}</p>
      <label className="block space-y-1">{t('explain.diagnosis')}<Textarea required minLength={10} maxLength={3000} value={diagnosis} onChange={e=>setDiagnosis(e.target.value)}/></label>
      <label className="block space-y-1">{t('explain.plan')}<Textarea required minLength={10} maxLength={3000} value={repairPlan} onChange={e=>setRepairPlan(e.target.value)}/></label>
      <Button type="submit" disabled={busy}>{busy?<LoaderCircle className="animate-spin"/>:<MessageSquareText/>}{busy?t('explain.busy'):t('explain.generate')}</Button>
      {error&&<p role="alert" className="text-destructive text-sm">{error}</p>}
    </form>
    {text&&<div className="space-y-2 mt-4">
      <label className="block space-y-1 font-medium">{t('explain.result')}<Textarea rows={10} value={text} onChange={e=>setText(e.target.value)}/></label>
      <p className="text-sm text-muted-foreground">{t('explain.review')}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={()=>{void navigator.clipboard.writeText(text).then(()=>setCopied(true));}}><Copy/>{copied?t('explain.copied'):t('explain.copy')}</Button>
        {email&&<Button asChild variant="outline"><a href={`mailto:${email}?subject=${encodeURIComponent(t('explain.subject'))}&body=${encodeURIComponent(text)}`}>{t('explain.mail')}</a></Button>}
      </div>
    </div>}
  </details>;
}
