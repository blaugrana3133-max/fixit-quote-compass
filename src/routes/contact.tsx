import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Nous contacter — RepairNow" },
      { name: "description", content: "Une question sur la plateforme ?" },
      { property: "og:title", content: "Nous contacter — RepairNow" },
      { property: "og:description", content: "Une question sur la plateforme ?" },
    ],
  }),
  component: PContact,
});

function PContact() {
  return (
    <PageShell eyebrow='Contact' title='Nous contacter' intro='Une question sur la plateforme ?'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"Le formulaire de contact sera activé lors de la prochaine étape. Pour une réparation, utilisez la demande de devis."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
