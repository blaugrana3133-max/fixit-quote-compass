import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ClipboardCheck, Info, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { readStringList, writeStringList } from "@/lib/local-preferences";
import { siteUrl } from "@/lib/site-url";
import { breadcrumbJsonLd } from "@/lib/seo-structured-data";

export const Route = createFileRoute("/comment-ca-marche")({
  head: () => ({
    links: [{ rel: "canonical", href: siteUrl("/comment-ca-marche") }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: 'Comment ça marche', path: '/comment-ca-marche' }])) }],
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: siteUrl("/repairnow-logo.webp") },
      { property: "og:image:alt", content: "Logo RepairNow : panthère blanche et clé orange" },
      { name: "twitter:image", content: siteUrl("/repairnow-logo.webp") },
      { title: "Comment ça marche — RepairNow" },
      { name: "description", content: "Préparez une demande claire, étudiez les propositions reçues et choisissez librement." },
      { property: "og:title", content: "Comment ça marche — RepairNow" },
      { property: "og:description", content: "Préparez une demande claire, étudiez les propositions reçues et choisissez librement." },
    ],
  }),
  component: PCommentCaMarche,
});

function PCommentCaMarche() {
  return (
    <PageShell eyebrow='Comment ça marche' title='Comment ça marche' intro='Décrivez la panne, échangez avec un réparateur à distance et suivez votre intervention depuis votre espace client.'>
      <ol className="grid gap-5 md:grid-cols-2">
        {[['01','Décrivez votre appareil','Indiquez sa catégorie, sa marque, son modèle et les symptômes observés. Le diagnostic guidé vous aide à structurer les informations.'],['02','Transmettez votre demande','Ajoutez les précisions utiles et envoyez votre demande depuis le formulaire.'],['03','Échangez à distance','Après affectation à un réparateur, retrouvez votre intervention dans votre espace client, envoyez des messages et créez un lien de visioconférence.'],['04','Étudiez et réglez le devis','Consultez les tarifs et conditions. Après acceptation, le paiement par carte est proposé si Stripe Checkout est configuré. Vous gardez la décision finale.']].map(([number,title,description]) => <li key={number} className="brand-card flex gap-4 p-6"><span className="font-display text-3xl font-extrabold text-primary">{number}</span><div><h2 className="font-bold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p></div></li>)}
      </ol>
      <PreparationChecklist />
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Commencer ma demande</Link></Button>
    </PageShell>
  );
}


const CHECKLIST_STORAGE_KEY = "repairnow-preparation-checklist-v1";

const CHECK_ITEMS = [
  { id: "model", label: "J’ai noté la marque et le modèle exacts." },
  { id: "symptoms", label: "J’ai décrit les symptômes et le moment où ils apparaissent." },
  { id: "history", label: "J’ai précisé les chutes, contacts avec un liquide ou réparations précédentes, si applicable." },
  { id: "photos", label: "J’ai préparé des photos nettes de l’appareil, sans données personnelles visibles." },
  { id: "accessories", label: "J’ai indiqué si le chargeur ou les accessoires sont concernés." },
] as const;

function PreparationChecklist() {
  const [checked, setChecked] = useState<string[]>([]);
  const [storageAvailable, setStorageAvailable] = useState(true);
  useEffect(() => {
    try {
      const saved = readStringList(window.localStorage, CHECKLIST_STORAGE_KEY);
      setChecked(saved.filter((id) => CHECK_ITEMS.some((item) => item.id === id)));
    } catch {
      setStorageAvailable(false);
    }
  }, []);
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      setStorageAvailable(writeStringList(window.localStorage, CHECKLIST_STORAGE_KEY, checked));
    } catch {
      setStorageAvailable(false);
    }
  }, [checked]);
  const progress = useMemo(() => Math.round((checked.length / CHECK_ITEMS.length) * 100), [checked.length]);
  const toggle = (id: string) => setChecked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  return (
    <section className="mt-12 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8" aria-labelledby="preparation-title">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><ClipboardCheck /></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold uppercase tracking-[.16em] text-primary">Avant d’envoyer</p>
          <h2 id="preparation-title" className="mt-1 text-xl font-bold sm:text-2xl">Votre demande est-elle prête ?</h2>
          <p className="mt-2 text-sm text-muted-foreground">Cochez les informations que vous avez déjà réunies. Votre progression est conservée uniquement dans le navigateur, sur cet appareil ; elle n’est pas envoyée à RepairNow.</p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold">Préparation</span><span className="tabular-nums text-muted-foreground">{checked.length}/{CHECK_ITEMS.length}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Progression de préparation" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground" role="status">{storageAvailable ? "Progression enregistrée sur cet appareil." : "Le stockage local est indisponible : la liste restera temporaire pendant cette visite."}</p>
        <Button type="button" variant="outline" size="sm" disabled={checked.length === 0} onClick={() => setChecked([])}>Réinitialiser la liste</Button>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {CHECK_ITEMS.map((item) => { const active = checked.includes(item.id); return (
          <li key={item.id}>
            <label className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-colors ${active ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/40"}`}>
              <input type="checkbox" checked={active} onChange={() => toggle(item.id)} className="mt-0.5 size-4 accent-orange-600" />
              <span className="flex-1">{item.label}</span>{active && <CheckCircle2 className="size-4 shrink-0 text-primary" aria-hidden="true" />}
            </label>
          </li>
        ); })}
      </ul>
      <div className="mt-5 grid gap-3 rounded-2xl bg-muted/70 p-4 sm:grid-cols-[auto_1fr]">
        <Info className="mt-0.5 size-5 text-primary" aria-hidden="true" />
        <p className="text-sm leading-6 text-muted-foreground">Ne communiquez jamais de mot de passe, code de déverrouillage, code bancaire ou document d’identité dans la description d’une panne. Pensez à sauvegarder vos données lorsque cela est possible.</p>
      </div>
      <div className="mt-4 flex flex-wrap items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden="true" />
        <p className="text-sm leading-6">En cas de batterie gonflée, fumée, odeur de brûlé, liquide dans un appareil branché ou échauffement anormal, cessez de l’utiliser et débranchez-le uniquement si cela peut être fait sans danger. Ne tentez pas de l’ouvrir.</p>
      </div>
      <p className="mt-4 text-xs text-muted-foreground" aria-live="polite">{progress === 100 ? "Parfait : vous avez réuni les principales informations." : `Encore ${CHECK_ITEMS.length - checked.length} élément(s) à vérifier, si cela s’applique à votre appareil.`}</p>
    </section>
  );
}
