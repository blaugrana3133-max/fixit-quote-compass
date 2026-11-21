import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/reparations")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Toutes les catégories de réparation — RepairNow" },
      { name: "description", content: "Smartphones, ordinateurs, consoles, télévisions, électroménager et mobilité électrique." },
      { property: "og:title", content: "Toutes les catégories de réparation — RepairNow" },
      { property: "og:description", content: "Smartphones, ordinateurs, consoles, télévisions, électroménager et mobilité électrique." },
    ],
  }),
  component: PReparations,
});

function PReparations() {
  return (
    <PageShell eyebrow='Nos réparations' title='Toutes les catégories de réparation' intro='Smartphones, ordinateurs, consoles, télévisions, électroménager et mobilité électrique.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"Les fiches détaillées de chaque catégorie (pannes fréquentes, conseils) arrivent très bientôt."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
