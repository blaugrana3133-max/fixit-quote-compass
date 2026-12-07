import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { siteUrl } from "@/lib/site-url";
import { breadcrumbJsonLd } from "@/lib/seo-structured-data";

export const Route = createFileRoute("/contact")({
  head: () => ({
    links: [{ rel: "canonical", href: siteUrl("/contact") }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: 'Contact', path: '/contact' }])) }],
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: siteUrl("/repairnow-logo.webp") },
      { property: "og:image:alt", content: "Logo RepairNow : panthère blanche et clé orange" },
      { name: "twitter:image", content: siteUrl("/repairnow-logo.webp") },
      { title: "Nous contacter — RepairNow" },
      { name: "description", content: "Besoin d’aide pour préparer une demande de réparation ? Retrouvez les étapes et accédez au formulaire de devis RepairNow." },
      { property: "og:title", content: "Nous contacter — RepairNow" },
      { property: "og:description", content: "Préparez votre demande de réparation et retrouvez les informations utiles sur RepairNow." },
    ],
  }),
  component: PContact,
});

function PContact() {
  return (
    <PageShell eyebrow='Contact' title='Nous contacter' intro='Une question sur la plateforme ?'>
      <div className="grid gap-5 md:grid-cols-2">
        <article className="brand-card p-6"><p className="text-xs font-bold uppercase tracking-widest text-primary">Pour une réparation</p><h2 className="mt-3 text-xl font-bold">Décrivez votre appareil et sa panne</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">La demande de devis est le moyen prévu pour transmettre les informations utiles aux réparateurs concernés.</p><Button asChild size="lg" className="mt-5 bg-gradient-primary"><Link to="/devis">Faire une demande de devis</Link></Button></article>
        <article className="brand-card p-6"><p className="text-xs font-bold uppercase tracking-widest text-primary">Besoin d'informations ?</p><h2 className="mt-3 text-xl font-bold">Consultez le fonctionnement de la plateforme</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Retrouvez les étapes, les catégories prises en charge et les informations sur les tarifs avant de commencer.</p><div className="mt-5 flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/comment-ca-marche">Comment ça marche</Link></Button><Button asChild variant="outline"><Link to="/tarifs">Voir les tarifs</Link></Button></div></article>
      </div>
      <section className="mt-8 rounded-2xl border border-border bg-muted/50 p-6 sm:p-8" aria-labelledby="contact-help-title">
        <h2 id="contact-help-title" className="text-xl font-bold">Vous ne savez pas par où commencer ?</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          <li className="rounded-xl bg-background p-4"><span className="text-sm font-extrabold text-primary">01</span><p className="mt-2 text-sm font-semibold">Choisissez votre appareil</p><p className="mt-1 text-sm text-muted-foreground">Sélectionnez sa catégorie, sa marque et son modèle.</p></li>
          <li className="rounded-xl bg-background p-4"><span className="text-sm font-extrabold text-primary">02</span><p className="mt-2 text-sm font-semibold">Expliquez la panne</p><p className="mt-1 text-sm text-muted-foreground">Décrivez les symptômes et ajoutez des photos facultatives.</p></li>
          <li className="rounded-xl bg-background p-4"><span className="text-sm font-extrabold text-primary">03</span><p className="mt-2 text-sm font-semibold">Étudiez les propositions</p><p className="mt-1 text-sm text-muted-foreground">Comparez les informations reçues avant de vous engager.</p></li>
        </ol>
        <Button asChild size="lg" className="mt-6 bg-gradient-primary"><Link to="/devis">Commencer ma demande</Link></Button>
      </section>
      <p className="mt-6 rounded-xl border border-border bg-muted/50 p-4 text-sm leading-6 text-muted-foreground">À savoir : le formulaire de contact direct n'est pas activé actuellement. Pour une réparation, utilisez le formulaire de devis. Pour une question générale, consultez d'abord les étapes et les informations tarifaires disponibles sur le site.</p>
    </PageShell>
  );
}
