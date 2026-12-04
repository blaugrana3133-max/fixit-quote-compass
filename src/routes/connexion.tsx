import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { lovable } from '@/integrations/lovable';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useI18n } from '@/lib/i18n';

export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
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
  const [signedIn,setSignedIn]=useState(false);const [error,setError]=useState('');
  useEffect(()=>{void supabase.auth.getUser().then(r=>setSignedIn(!!r.data.user));},[]);
  return (
    <PageShell eyebrow='Connexion' title='Se connecter' intro='Accédez au suivi de vos demandes, échangez avec votre réparateur et consultez vos devis. Pour retrouver une demande existante, utilisez l’adresse e-mail vérifiée saisie lors de la demande.'>
      {error&&<p role="alert" className="text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-3">{signedIn?<><Button asChild><Link to="/admin-securite">{t('security.admin')}</Link></Button><Button variant="outline" onClick={async()=>{await cache.cancelQueries();cache.clear();await supabase.auth.signOut();setSignedIn(false);await navigate({to:'/connexion',replace:true});}}>{t('security.logout')}</Button></>:<Button onClick={async()=>{const r=await lovable.auth.signInWithOAuth('google',{redirect_uri:window.location.origin+'/connexion'});if(r.error)setError(t('security.error'));else {const u=await supabase.auth.getUser();setSignedIn(!!u.data.user);}}}>{t('security.login')}</Button>}</div>
      {signedIn&&<div className="flex flex-wrap gap-3 mt-6"><Button asChild variant="outline"><Link to="/espace-reparateur">{t('work.title')}</Link></Button><Button asChild variant="outline"><Link to="/mes-devis">{t('work.client')}</Link></Button><Button asChild variant="outline"><Link to="/admin-demandes">{t('req.title')}</Link></Button><Button asChild variant="outline"><Link to="/admin-professionnels">{t('work.admin')}</Link></Button><Button asChild variant="outline"><Link to="/activer-administration">{t('work.initial')}</Link></Button></div>}
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
