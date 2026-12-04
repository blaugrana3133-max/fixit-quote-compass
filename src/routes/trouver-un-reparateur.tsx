import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { directory } from '@/lib/professional.functions';
import { queryOptions,useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import { matchesSearchQuery } from '@/lib/search';
const directoryQuery=queryOptions({queryKey:['repairer-directory'],queryFn:()=>directory()});

export const Route = createFileRoute("/trouver-un-reparateur")({
  loader:({context})=>context.queryClient.ensureQueryData(directoryQuery),
  head: () => ({
    links: [{ rel: "canonical", href: "https://fixfinder-repair-network.lovable.app/trouver-un-reparateur" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Annuaire de réparateurs — RepairNow",
        description: "Recherchez un professionnel de la réparation par ville, code postal et spécialité.",
        url: "https://fixfinder-repair-network.lovable.app/trouver-un-reparateur",
        inLanguage: "fr-FR",
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Accueil", item: "https://fixfinder-repair-network.lovable.app/" },
            { "@type": "ListItem", position: 2, name: "Trouver un réparateur", item: "https://fixfinder-repair-network.lovable.app/trouver-un-reparateur" },
          ],
        },
        about: { "@type": "Thing", name: "Services de réparation d'appareils électroniques et électroménagers" },
      }),
    }],
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://fixfinder-repair-network.lovable.app/repairnow-logo.webp" },
      { property: "og:image:alt", content: "Logo RepairNow : panthère blanche et clé orange" },
      { name: "twitter:image", content: "https://fixfinder-repair-network.lovable.app/repairnow-logo.webp" },
      { title: "Annuaire de réparateurs près de chez vous | RepairNow" },
      { name: "description", content: "Trouvez un réparateur selon votre ville, code postal et spécialité. Consultez les professionnels référencés sur RepairNow et préparez votre demande de devis." },
      { property: "og:title", content: "Annuaire de réparateurs près de chez vous | RepairNow" },
      { property: "og:description", content: "Recherchez un professionnel par ville, code postal et spécialité avec l'annuaire RepairNow." },
    ],
  }),
  component: PTrouverUnReparateur,
});

function PTrouverUnReparateur() {
  const {data}=useSuspenseQuery(directoryQuery);const {t}=useI18n();const [search,setSearch]=useState('');const [specialty,setSpecialty]=useState('');
  const visible=data.filter(p=>(!search||matchesSearchQuery([p.company,p.city,p.postal_code,...p.specialties].join(' '),search))&&(!specialty||p.specialties.includes(specialty)));
  return (
    <PageShell eyebrow='Trouver un réparateur' title='Trouver un réparateur près de chez vous' intro='Recherche par ville, code postal, catégorie et marque.'>
      <div className="flex flex-wrap gap-4 mb-4"><Input type="search" className="max-w-md" aria-label={t('work.search')} aria-controls="repairer-directory-results" placeholder={t('work.search')} value={search} onChange={e=>setSearch(e.target.value)}/><select className="h-10 border rounded-md bg-background px-3" aria-label={t('work.specialties')} value={specialty} onChange={e=>setSpecialty(e.target.value)}><option value="">{t('work.all')}</option>{[...new Set(data.flatMap(p=>p.specialties))].sort().map(s=><option key={s} value={s}>{s}</option>)}</select></div>
      <p className="mb-5 text-sm text-muted-foreground" role="status" aria-live="polite" aria-atomic="true">{visible.length} professionnel{visible.length>1?'s':''} trouvé{visible.length>1?'s':''}</p>
      <div id="repairer-directory-results" className="grid md:grid-cols-2 gap-6">{!visible.length&&<p className="text-muted-foreground">{t('work.noResults')}</p>}{visible.map(p=><article key={p.id} className="border rounded-md p-6 space-y-3"><h2 className="text-xl font-semibold">{p.company}</h2><p className="text-primary">{t('work.verified')}</p><p>{p.city} · {p.postal_code}</p><p>{p.specialties.join(' · ')}</p><p className="text-muted-foreground">{p.description}</p><div className="flex flex-wrap gap-4"><a className="text-primary" href={`tel:${p.phone}`}>{p.phone}</a><a className="text-primary break-all" href={`mailto:${p.email}`}>{p.email}</a></div></article>)}</div>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
