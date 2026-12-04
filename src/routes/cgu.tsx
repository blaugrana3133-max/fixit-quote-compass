import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/cgu")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Conditions générales d'utilisation — RepairNow" },
      { name: "description", content: "Document à compléter et à faire valider avant la mise en ligne." },
      { property: "og:title", content: "Conditions générales d'utilisation — RepairNow" },
      { property: "og:description", content: "Document à compléter et à faire valider avant la mise en ligne." },
    ],
  }),
  component: PCgu,
});

function PCgu() {
  return (
    <PageShell eyebrow="Conditions générales d'utilisation" title="Conditions générales d'utilisation" intro='Document à compléter et à faire valider avant la mise en ligne.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"[Objet, accès au service, comptes, obligations des utilisateurs et réparateurs, responsabilité, propriété intellectuelle, droit applicable — à rédiger avec un professionnel du droit.]"}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
