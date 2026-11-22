import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { directory } from '@/lib/professional.functions';
import { queryOptions,useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
const directoryQuery=queryOptions({queryKey:['repairer-directory'],queryFn:()=>directory()});

export const Route = createFileRoute("/trouver-un-reparateur")({
  loader:({context})=>context.queryClient.ensureQueryData(directoryQuery),
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Trouver un réparateur près de chez vous — RepairNow" },
      { name: "description", content: "Recherche par ville, code postal, catégorie et marque." },
      { property: "og:title", content: "Trouver un réparateur près de chez vous — RepairNow" },
      { property: "og:description", content: "Recherche par ville, code postal, catégorie et marque." },
    ],
  }),
  component: PTrouverUnReparateur,
});

function PTrouverUnReparateur() {
  const {data}=useSuspenseQuery(directoryQuery);const {t}=useI18n();const [search,setSearch]=useState('');const [specialty,setSpecialty]=useState('');
  const visible=data.filter(p=>(!search||[p.company,p.city,p.postal_code].some(v=>v.toLowerCase().includes(search.toLowerCase())))&&(!specialty||p.specialties.includes(specialty)));
  return (
    <PageShell eyebrow='Trouver un réparateur' title='Trouver un réparateur près de chez vous' intro='Recherche par ville, code postal, catégorie et marque.'>
      <div className="flex flex-wrap gap-4 mb-8"><Input className="max-w-md" aria-label={t('work.search')} placeholder={t('work.search')} value={search} onChange={e=>setSearch(e.target.value)}/><select className="h-10 border rounded-md bg-background px-3" aria-label={t('work.specialties')} value={specialty} onChange={e=>setSpecialty(e.target.value)}><option value="">{t('work.all')}</option>{[...new Set(data.flatMap(p=>p.specialties))].sort().map(s=><option key={s} value={s}>{s}</option>)}</select></div>
      {!visible.length&&<p className="text-muted-foreground">{t('work.noResults')}</p>}
      <div className="grid md:grid-cols-2 gap-6">{visible.map(p=><article key={p.id} className="border rounded-md p-6 space-y-3"><h2 className="text-xl font-semibold">{p.company}</h2><p className="text-primary">{t('work.verified')}</p><p>{p.city} · {p.postal_code}</p><p>{p.specialties.join(' · ')}</p><p className="text-muted-foreground">{p.description}</p><div className="flex flex-wrap gap-4"><a className="text-primary" href={`tel:${p.phone}`}>{p.phone}</a><a className="text-primary break-all" href={`mailto:${p.email}`}>{p.email}</a></div></article>)}</div>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
