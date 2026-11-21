import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Politique relative aux cookies — RepairNow" },
      { name: "description", content: "Document à compléter et à faire valider avant la mise en ligne." },
      { property: "og:title", content: "Politique relative aux cookies — RepairNow" },
      { property: "og:description", content: "Document à compléter et à faire valider avant la mise en ligne." },
    ],
  }),
  component: PCookies,
});

function PCookies() {
  return (
    <PageShell eyebrow='Politique relative aux cookies' title='Politique relative aux cookies' intro='Document à compléter et à faire valider avant la mise en ligne.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"Le site utilise uniquement le stockage nécessaire à son fonctionnement (préférence de langue). Aucun cookie publicitaire n'est déposé à ce jour."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
