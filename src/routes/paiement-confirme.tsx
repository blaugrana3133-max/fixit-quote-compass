
import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { CheckCircle2, LoaderCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageShell } from '@/components/site/PageShell';
import { verifyQuoteCheckout } from '@/lib/remote-portal.functions';

export const Route = createFileRoute('/paiement-confirme')({
  validateSearch: (search: Record<string, unknown>) => ({
    session_id: typeof search['session_id'] === 'string' ? search['session_id'] : '',
  }),
  head: () => ({ meta: [{ title: 'Confirmation de paiement — RepairNow' }, { name: 'robots', content: 'noindex,nofollow' }] }),
  component: PaymentConfirmation,
});

function PaymentConfirmation() {
  const { session_id } = Route.useSearch();
  const verify = useServerFn(verifyQuoteCheckout);
  const [state, setState] = useState<'loading'|'paid'|'unconfirmed'>('loading');
  useEffect(() => {
    let active = true;
    if (!session_id) { setState('unconfirmed'); return; }
    void verify({ data: { sessionId: session_id } })
      .then(result => { if (active) setState(result.paid ? 'paid' : 'unconfirmed'); })
      .catch(() => { if (active) setState('unconfirmed'); });
    return () => { active = false; };
  }, [session_id, verify]);
  return <PageShell eyebrow="Paiement sécurisé" title="Confirmation de votre règlement" intro="RepairNow vérifie le statut de votre paiement auprès de Stripe.">
    <div className="mx-auto max-w-xl rounded-2xl border bg-card p-6 text-center shadow-sm">
      {state === 'loading' ? <><LoaderCircle className="mx-auto size-10 animate-spin text-primary"/><p className="mt-4">Vérification en cours…</p></> :
       state === 'paid' ? <><CheckCircle2 className="mx-auto size-12 text-primary"/><h2 className="mt-3 text-xl font-bold">Paiement confirmé</h2><p className="mt-2 text-muted-foreground">Votre règlement a bien été confirmé. Retrouvez le suivi de votre demande dans votre espace client.</p></> :
       <><AlertCircle className="mx-auto size-12 text-amber-600"/><h2 className="mt-3 text-xl font-bold">Paiement non confirmé</h2><p className="mt-2 text-muted-foreground">Le paiement n’a pas pu être confirmé automatiquement. Vérifiez votre espace client ou contactez RepairNow avant de recommencer un règlement.</p></>}
      <Button asChild className="mt-6"><Link to="/mes-devis">Accéder à mon espace client</Link></Button>
    </div>
  </PageShell>;
}
