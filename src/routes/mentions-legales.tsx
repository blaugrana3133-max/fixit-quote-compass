import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/mentions-legales")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Mentions légales — RepairNow" },
      { name: "description", content: "Document à compléter et à faire valider avant la mise en ligne." },
      { property: "og:title", content: "Mentions légales — RepairNow" },
      { property: "og:description", content: "Document à compléter et à faire valider avant la mise en ligne." },
    ],
  }),
  component: PMentionsLegales,
});

function PMentionsLegales() {
  return (
    <PageShell eyebrow='Mentions légales' title='Mentions légales' intro='Document à compléter et à faire valider avant la mise en ligne.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"Éditeur : [raison sociale, forme, capital, siège, SIREN/RCS, TVA]. Directeur de la publication : [nom]. Hébergeur : [nom, adresse]. Contact : [e-mail]."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
