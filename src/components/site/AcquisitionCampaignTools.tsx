import { useEffect, useMemo, useState } from 'react';
import { Copy, Link2, Megaphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { buildCampaignUrl, readCampaignAttribution } from '@/lib/acquisition-campaigns';

export function AcquisitionCampaignTools({ locale }: { locale: 'fr' | 'en' }) {
  const fr = locale === 'fr';
  const [source, setSource] = useState('google');
  const [medium, setMedium] = useState('cpc');
  const [campaign, setCampaign] = useState('lancement-repairnow');
  const [destination, setDestination] = useState('');
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => {
    if (!destination.trim()) return '';
    try { return buildCampaignUrl({ destination, source, medium, campaign }); } catch { return ''; }
  }, [destination, source, medium, campaign]);
  const [current, setCurrent] = useState<ReturnType<typeof readCampaignAttribution> | null>(null);
  useEffect(() => { setCurrent(readCampaignAttribution(window.location.href)); }, []);
  async function copy() {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
  }
  return <section className="space-y-4 rounded-xl border p-4 sm:p-5" aria-labelledby="acquisition-tools-title">
    <div className="flex items-start gap-3"><Megaphone className="mt-1 size-5 text-primary"/><div><h3 id="acquisition-tools-title" className="text-lg font-semibold">{fr ? 'Campagnes & liens UTM' : 'Campaigns & UTM links'}</h3><p className="mt-1 text-sm text-muted-foreground">{fr ? 'Crée des liens distincts pour Google Ads, réseaux sociaux, e-mails et partenaires.' : 'Create distinct links for ads, social networks, emails and partners.'}</p></div></div>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-1 text-sm">{fr ? 'URL de destination' : 'Destination URL'}<Input type="url" placeholder="https://repairnow.fr/devis" value={destination} onChange={e=>setDestination(e.target.value)}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Source (utm_source)' : 'Source (utm_source)'}<Input value={source} onChange={e=>setSource(e.target.value)} maxLength={60}/></label>
      <label className="space-y-1 text-sm">{fr ? 'Support (utm_medium)' : 'Medium (utm_medium)'}<select className="h-10 w-full rounded-md border bg-background px-3" value={medium} onChange={e=>setMedium(e.target.value)}><option value="cpc">cpc — publicité payante</option><option value="organic">organic — référencement naturel</option><option value="social">social — réseaux sociaux</option><option value="email">email — e-mail</option><option value="referral">referral — partenaire</option></select></label>
      <label className="space-y-1 text-sm">{fr ? 'Nom de campagne' : 'Campaign name'}<Input value={campaign} onChange={e=>setCampaign(e.target.value)} maxLength={60}/></label>
    </div>
    <div className="flex flex-wrap items-center gap-2"><Button type="button" onClick={copy} disabled={!result}><Copy className="mr-2 size-4"/>{copied ? (fr ? 'Lien copié' : 'Copied') : (fr ? 'Copier le lien de campagne' : 'Copy campaign link')}</Button>{result && <span className="break-all text-xs text-muted-foreground">{result}</span>}</div>
    <div className="rounded-lg bg-muted/40 p-3 text-sm"><p className="flex items-center gap-2 font-medium"><Link2 className="size-4"/>{fr ? 'Contrôle du lien actuellement ouvert' : 'Current page campaign check'}</p>{current?.tagged ? <p className="mt-1 text-muted-foreground">{current.channel} · {current.source} · {current.campaign ?? 'campagne sans nom'}</p> : <p className="mt-1 text-muted-foreground">{fr ? 'Aucun paramètre UTM détecté dans cette page.' : 'No UTM parameters detected on this page.'}</p>}</div>
    <p className="text-xs text-muted-foreground">{fr ? 'Limite importante : les liens sont balisés et reconnus, mais les sources ne sont pas encore enregistrées avec les demandes. Le tableau ne peut donc pas calculer les conversions par canal. Cela nécessiterait un champ de stockage ou un outil analytics avec consentement. Aucune donnée marketing n’est inventée.' : 'Important: links are tagged and recognized, but sources are not yet stored with requests. Conversion by channel cannot be calculated yet. That requires a storage field or an analytics tool with consent. No marketing data is fabricated.'}</p>
  </section>;
}
