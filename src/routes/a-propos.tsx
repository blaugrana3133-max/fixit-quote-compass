import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { siteUrl } from "@/lib/site-url";
import { breadcrumbJsonLd } from "@/lib/seo-structured-data";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    links: [{ rel: "canonical", href: siteUrl("/a-propos") }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: 'À propos', path: '/a-propos' }])) }],
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: siteUrl("/repairnow-logo.webp") },
      { property: "og:image:alt", content: "Logo RepairNow : panthère blanche et clé orange" },
      { name: "twitter:image", content: siteUrl("/repairnow-logo.webp") },
      { title: "À propos de RepairNow — RepairNow" },
      { name: "description", content: "RepairNow aide à décrire une panne et à préparer une demande de devis pour réparer vos appareils plutôt que les remplacer." },
      { property: "og:title", content: "À propos de RepairNow — RepairNow" },
      { property: "og:description", content: "RepairNow aide à décrire une panne et à préparer une demande de devis pour réparer vos appareils plutôt que les remplacer." },
    ],
  }),
  component: PAPropos,
});

function PAPropos() {
  return (
    <PageShell eyebrow='À propos' title='À propos de RepairNow' intro='Votre réparation, notre priorité.'>
      <div className="grid gap-5 md:grid-cols-3">
        <article className="brand-card p-6"><h2 className="text-lg font-bold">Réparer plutôt que remplacer</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">RepairNow défend une approche plus durable : comprendre la panne avant de décider de remplacer un appareil.</p></article>
        <article className="brand-card p-6"><h2 className="text-lg font-bold">Un parcours plus clair</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">La plateforme aide à structurer la demande et à transmettre les informations nécessaires pour obtenir une proposition.</p></article>
        <article className="brand-card p-6"><h2 className="text-lg font-bold">Le choix reste au client</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Vous pouvez comparer les propositions reçues et décider librement de donner suite ou non.</p></article>
      </div>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Commencer ma demande</Link></Button>
    </PageShell>
  );
}
