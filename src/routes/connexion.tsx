import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { lovable } from '@/integrations/lovable';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useI18n } from '@/lib/i18n';
import { UserRound, Wrench, ArrowRight } from 'lucide-react';
import { loginDestination, type LoginDestination } from '@/lib/login-destination';

export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Se connecter — RepairNow" },
      { name: "description", content: "Espace client, espace réparateur." },
      { property: "og:title", content: "Se connecter — RepairNow" },
      { property: "og:description", content: "Espace client, espace réparateur." },
    ],
  }),
  component: PConnexion,
});

function PConnexion() {
  const {t}=useI18n(); const navigate=useNavigate(); const cache=useQueryClient();
  const [signedIn,setSignedIn]=useState(false);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  useEffect(()=>{
    async function finish() {
      const { data } = await supabase.auth.getUser();
      setSignedIn(Boolean(data.user));
      if (!data.user) return;
      let destination: LoginDestination | null = null;
      try { destination = loginDestination(sessionStorage.getItem('rn-login-destination')); sessionStorage.removeItem('rn-login-destination'); } catch { /* Storage can be disabled. */ }
      if (destination) await navigate({ to: destination, replace: true });
    }
    void finish();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session?.user));
      if (session?.user) setTimeout(() => void finish(), 0);
    });
    return () => listener.subscription.unsubscribe();
  },[navigate]);
  async function enter(destination: LoginDestination) {
    if (busy) return;
    setError('');setBusy(true);
    try {
      const { data } = await supabase.auth.getUser();
      if (data.user) { await navigate({ to: destination }); return; }
      try { sessionStorage.setItem('rn-login-destination', destination); } catch { /* The workspace links remain available after sign-in. */ }
      const response = await lovable.auth.signInWithOAuth('google', { redirect_uri: window.location.origin + '/connexion' });
      if (response.error) { try { sessionStorage.removeItem('rn-login-destination'); } catch {} setError(t('security.error')); }
    } catch { setError(t('security.error')); }
    finally { setBusy(false); }
  }
  return (
    <PageShell eyebrow={t('nav.login')} title={t('nav.login')} intro={t('login.intro')}>
      {error&&<p role="alert" className="text-destructive">{error}</p>}
      <div className="mb-8 grid max-w-3xl gap-5 sm:grid-cols-2">
        <article className="flex flex-col gap-4 rounded-lg border bg-card p-6"><UserRound className="size-8 text-primary" /><h2 className="text-xl font-semibold">{t('login.client')}</h2><p className="flex-1 text-sm text-muted-foreground">{t('login.clientText')}</p><Button disabled={busy} onClick={() => void enter('/mes-devis')}>{t('login.clientEnter')}<ArrowRight /></Button></article>
        <article className="flex flex-col gap-4 rounded-lg border bg-card p-6"><Wrench className="size-8 text-accent" /><h2 className="text-xl font-semibold">{t('work.title')}</h2><p className="flex-1 text-sm text-muted-foreground">{t('login.proText')}</p><Button disabled={busy} variant="outline" onClick={() => void enter('/espace-reparateur')}>{t('login.proEnter')}<ArrowRight /></Button></article>
      </div>
      <div className="flex flex-wrap gap-3">{signedIn&&<><Button asChild><Link to="/admin-securite">{t('security.admin')}</Link></Button><Button variant="outline" onClick={async()=>{await cache.cancelQueries();cache.clear();await supabase.auth.signOut();setSignedIn(false);await navigate({to:'/connexion',replace:true});}}>{t('security.logout')}</Button></>}</div>
      {signedIn&&<div className="flex flex-wrap gap-3 mt-6"><Button asChild variant="outline"><Link to="/espace-reparateur">{t('work.title')}</Link></Button><Button asChild variant="outline"><Link to="/mes-devis">{t('work.client')}</Link></Button><Button asChild variant="outline"><Link to="/admin-demandes">{t('req.title')}</Link></Button><Button asChild variant="outline"><Link to="/admin-professionnels">{t('work.admin')}</Link></Button><Button asChild variant="outline"><Link to="/activer-administration">{t('work.initial')}</Link></Button></div>}
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">{t('nav.quote')}</Link></Button>
    </PageShell>
  );
}
