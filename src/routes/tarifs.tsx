import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, CircleHelp, FileText, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { siteUrl } from "@/lib/site-url";
import { breadcrumbJsonLd } from "@/lib/seo-structured-data";

export const Route = createFileRoute("/tarifs")({
  head: () => ({
    links: [{ rel: "canonical", href: siteUrl("/tarifs") }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: 'Tarifs', path: '/tarifs' }])) }],
    meta: [
      { title: "Tarifs et devis de réparation — RepairNow" },
      { name: "description", content: "La demande de devis RepairNow est gratuite et sans engagement. Découvrez comment les tarifs de réparation sont présentés avant de décider." },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Tarifs et devis de réparation — RepairNow" },
      { property: "og:description", content: "Demandez gratuitement un devis de réparation et étudiez les propositions sans engagement." },
      { property: "og:image", content: siteUrl("/repairnow-logo.webp") },
      { property: "og:image:alt", content: "Logo RepairNow : panthère blanche et clé orange" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: siteUrl("/repairnow-logo.webp") },
    ],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: PRICE_FAQ.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      }),
    }],
  }),
  component: PTarifs,
});

const PRICE_FAQ = [
  {
    question: "La demande de devis est-elle payante ?",
    answer: "Non. Envoyer une demande de devis sur RepairNow est gratuit et sans engagement.",
  },
  {
    question: "Pourquoi les prix ne sont-ils pas affichés à l'avance ?",
    answer: "Le coût dépend notamment de l'appareil, de la panne constatée et de la solution envisageable. Chaque réparateur fixe le prix indiqué dans sa proposition.",
  },
  {
    question: "Suis-je obligé d'accepter une proposition ?",
    answer: "Non. Vous pouvez prendre le temps d'étudier les informations reçues. Vous décidez librement de donner suite ou non.",
  },
  {
    question: "Que dois-je vérifier avant d'accepter ?",
    answer: "Lisez le détail de la prestation, le montant annoncé et les éventuelles conditions ou frais complémentaires indiqués par le réparateur. Demandez une précision si un point n'est pas clair.",
  },
];

function PTarifs() {
  return (
    <PageShell eyebrow="Tarifs" title="Tarifs" intro="La demande de devis est gratuite et sans engagement.">
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">
        Chaque réparateur fixe son propre prix dans sa proposition. Le montant dépend de la panne et de la solution envisagée : vous pouvez étudier les informations reçues avant de prendre votre décision.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <article className="brand-card p-6">
          <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary"><FileText aria-hidden="true" /></span>
          <h2 className="mt-4 font-bold">Demande gratuite</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Vous pouvez décrire votre appareil et sa panne sans payer pour envoyer une demande de devis.</p>
        </article>
        <article className="brand-card p-6">
          <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary"><Scale aria-hidden="true" /></span>
          <h2 className="mt-4 font-bold">Prix défini par le réparateur</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Le montant est communiqué dans la proposition du réparateur, selon la situation décrite et la prestation envisagée.</p>
        </article>
        <article className="brand-card p-6">
          <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary"><CheckCircle2 aria-hidden="true" /></span>
          <h2 className="mt-4 font-bold">Vous gardez le choix</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Vous restez libre d'examiner la proposition et de décider si vous souhaitez l'accepter.</p>
        </article>
      </div>

      <section className="mt-12" aria-labelledby="price-faq-title">
        <div className="flex items-center gap-3">
          <CircleHelp className="size-6 text-primary" aria-hidden="true" />
          <h2 id="price-faq-title" className="text-2xl font-bold">Questions sur les tarifs</h2>
        </div>
        <div className="mt-5 divide-y divide-border rounded-2xl border border-border bg-card px-5">
          {PRICE_FAQ.map(({ question, answer }) => (
            <details key={question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-1 font-semibold marker:content-none">
                <span>{question}</span>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="max-w-3xl pb-2 pr-8 pt-3 text-sm leading-7 text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-8 rounded-2xl border border-border bg-muted/50 p-5 sm:p-6">
        <h2 className="font-bold">Un doute sur une proposition ?</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Avant de vous engager, vérifiez que le montant, le contenu de la prestation et les conditions éventuelles sont clairement indiqués. Vous pouvez demander des précisions à votre interlocuteur.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild size="lg" className="bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
          <Button asChild variant="outline" size="lg"><Link to="/comment-ca-marche">Voir les étapes</Link></Button>
        </div>
      </div>
    </PageShell>
  );
}
