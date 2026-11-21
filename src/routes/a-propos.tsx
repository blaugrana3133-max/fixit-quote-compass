import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "À propos de RepairNow — RepairNow" },
      { name: "description", content: "Votre réparation, notre priorité." },
      { property: "og:title", content: "À propos de RepairNow — RepairNow" },
      { property: "og:description", content: "Votre réparation, notre priorité." },
    ],
  }),
  component: PAPropos,
});

function PAPropos() {
  return (
    <PageShell eyebrow='À propos' title='À propos de RepairNow' intro='Votre réparation, notre priorité.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"RepairNow met en relation particuliers et réparateurs professionnels vérifiés, pour prolonger la vie des appareils plutôt que les remplacer."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
