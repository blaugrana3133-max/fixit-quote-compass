import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { directory } from '@/lib/professional.functions';
import { queryOptions,useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import { matchesSearchQuery } from '@/lib/search';
import { siteUrl } from "@/lib/site-url";
const directoryQuery=queryOptions({queryKey:['repairer-directory'],queryFn:()=>directory()});

export const Route = createFileRoute("/trouver-un-reparateur")({
  loader:({context})=>context.queryClient.ensureQueryData(directoryQuery),
  head: () => ({
    links: [{ rel: "canonical", href: siteUrl("/trouver-un-reparateur") }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Annuaire de réparateurs — RepairNow",
        description: "Recherchez un professionnel de la réparation par ville, code postal et spécialité.",
        url: siteUrl("/trouver-un-reparateur"),
        inLanguage: "fr-FR",
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Trouver un réparateur", item: siteUrl("/trouver-un-reparateur") },
          ],
        },
        about: { "@type": "Thing", name: "Services de réparation d'appareils électroniques et électroménagers" },
      }),
    }],
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: siteUrl("/repairnow-logo.webp") },
      { property: "og:image:alt", content: "Logo RepairNow : panthère blanche et clé orange" },
      { name: "twitter:image", content: siteUrl("/repairnow-logo.webp") },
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
  const hasFilters=Boolean(search.trim()||specialty);
  const resetFilters=()=>{setSearch('');setSpecialty('');};
  return (
    <PageShell eyebrow='Trouver un réparateur' title='Trouver un réparateur près de chez vous' intro='Recherche par ville, code postal, catégorie et marque.'>
      <div className="flex flex-wrap items-end gap-4 mb-4">
        <label className="grid gap-1 text-sm font-medium">Rechercher un professionnel
          <Input type="search" className="max-w-md" aria-label={t('work.search')} aria-controls="repairer-directory-results" placeholder="Entreprise, ville ou code postal" value={search} onChange={e=>setSearch(e.target.value)}/>
        </label>
        <label className="grid gap-1 text-sm font-medium">Spécialité
          <select className="h-10 border rounded-md bg-background px-3" aria-label={t('work.specialties')} value={specialty} onChange={e=>setSpecialty(e.target.value)}><option value="">{t('work.all')}</option>{[...new Set(data.flatMap(p=>p.specialties))].sort((a,b)=>a.localeCompare(b,'fr')).map(s=><option key={s} value={s}>{s}</option>)}</select>
        </label>
        {hasFilters&&<Button type="button" variant="outline" onClick={resetFilters}>Effacer les filtres</Button>}
      </div>
      <p className="mb-3 text-sm text-muted-foreground" role="status" aria-live="polite" aria-atomic="true">{visible.length} professionnel{visible.length>1?'s':''} trouvé{visible.length>1?'s':''} sur {data.length} référencé{data.length>1?'s':''}</p>
      <p className="mb-5 max-w-3xl text-sm leading-6 text-muted-foreground">Les profils affichés sont ceux des professionnels dont le profil est vérifié sur RepairNow. Cette vérification de profil ne constitue pas, à elle seule, une certification de diplôme, d’assurance ou de qualification. Les spécialités sont déclarées par les professionnels. La disponibilité et la prise en charge sont à confirmer directement avec eux.</p>
      <div id="repairer-directory-results" className="grid md:grid-cols-2 gap-6">
        {!visible.length&&<div className="md:col-span-2 rounded-md border p-6 space-y-3"><p className="font-medium">{t('work.noResults')}</p><p className="text-sm text-muted-foreground">Essayez une autre ville, un autre code postal ou une spécialité différente.</p>{hasFilters&&<Button type="button" variant="outline" onClick={resetFilters}>Afficher tous les professionnels</Button>}</div>}
        {visible.map(p=><article key={p.id} className="border rounded-md p-6 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="text-xl font-semibold">{p.company}</h2><span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"><span aria-hidden="true">✓</span>{t('work.verified')}</span></div>
          <p className="text-sm">{p.city} · {p.postal_code}</p>
          <div className="space-y-1"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Spécialités déclarées</p><div className="flex flex-wrap gap-2">{p.specialties.map(value=><span key={value} className="rounded-md bg-muted px-2 py-1 text-sm">{value}</span>)}</div></div>
          {p.description&&<p className="text-sm leading-6 text-muted-foreground">{p.description}</p>}
          <div className="flex flex-wrap gap-x-4 gap-y-2 border-t pt-3 text-sm">{p.phone&&<a className="text-primary underline-offset-4 hover:underline" href={`tel:${p.phone}`}>Appeler : {p.phone}</a>}{p.email&&<a className="text-primary break-all underline-offset-4 hover:underline" href={`mailto:${p.email}`}>Écrire : {p.email}</a>}</div>
        </article>)}
      </div>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
