import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/tarifs")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Tarifs — RepairNow" },
      { name: "description", content: "La demande de devis est gratuite et sans engagement." },
      { property: "og:title", content: "Tarifs — RepairNow" },
      { property: "og:description", content: "La demande de devis est gratuite et sans engagement." },
    ],
  }),
  component: PTarifs,
});

function PTarifs() {
  return (
    <PageShell eyebrow='Tarifs' title='Tarifs' intro='La demande de devis est gratuite et sans engagement.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"Chaque réparateur fixe son propre prix dans son devis. Vous comparez les propositions avant d'accepter."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
