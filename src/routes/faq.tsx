import { createFileRoute, Link } from '@tanstack/react-router';
import { PageShell } from '@/components/site/PageShell';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
export const Route = createFileRoute('/faq')({
  head: () => ({ meta: [
    { title: 'Questions fréquentes sur la réparation — RepairNow' },
    { name: 'description', content: 'Devis, réparateurs vérifiés, suivi et sécurité : les réponses à vos questions sur RepairNow.' },
    { property: 'og:title', content: 'Questions fréquentes — RepairNow' },
    { property: 'og:description', content: 'Comprendre votre demande de devis et le suivi de votre réparation.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }), component: FAQ,
});
function FAQ() {
  const { t } = useI18n();
  return <PageShell title={t('public.faq')} intro={t('faq.intro')}>
    <div className="divide-y">{([1,2,3,4,5,6] as const).map(number => <details key={number} className="py-5"><summary className="cursor-pointer pr-4 text-lg font-semibold">{t(`faq.${number}.q`)}</summary><p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">{t(`faq.${number}.a`)}</p></details>)}</div>
    <Button asChild className="mt-8"><Link to="/devis">{t('nav.quote')}</Link></Button>
  </PageShell>;
}