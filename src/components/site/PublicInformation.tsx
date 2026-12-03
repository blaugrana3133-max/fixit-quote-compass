import { Link } from '@tanstack/react-router';
import { ClipboardList, Search, Wrench, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageShell } from './PageShell';
import { useI18n } from '@/lib/i18n';

export function PublicInformation({ page }: { page: 'how' | 'pricing' | 'about' }) {
  const { t } = useI18n();
  const icons = [ClipboardList, Search, Wrench, ShieldCheck];
  return <PageShell title={t(`public.${page}.title`)} intro={t(`public.${page}.intro`)}>
    <div className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
      {([1, 2, 3, 4] as const).map((number, index) => {
        const Icon = icons[index] ?? Wrench;
        return <section key={number} className="border-t pt-5"><Icon className="mb-4 size-7 text-primary" /><h2 className="text-xl font-semibold">{t(`public.${page}.${number}.title`)}</h2><p className="mt-3 leading-relaxed text-muted-foreground">{t(`public.${page}.${number}.text`)}</p></section>;
      })}
    </div>
    <div className="mt-10 flex flex-wrap gap-3"><Button asChild size="lg"><Link to="/devis">{t('nav.quote')}</Link></Button><Button asChild size="lg" variant="outline"><Link to="/faq">{t('public.faq')}</Link></Button></div>
  </PageShell>;
}