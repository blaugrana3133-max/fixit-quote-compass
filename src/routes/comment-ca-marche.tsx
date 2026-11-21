import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/comment-ca-marche")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Comment ça marche — RepairNow" },
      { name: "description", content: "Décrivez votre panne, recevez des devis de réparateurs vérifiés, choisissez librement." },
      { property: "og:title", content: "Comment ça marche — RepairNow" },
      { property: "og:description", content: "Décrivez votre panne, recevez des devis de réparateurs vérifiés, choisissez librement." },
    ],
  }),
  component: PCommentCaMarche,
});

function PCommentCaMarche() {
  return (
    <PageShell eyebrow='Comment ça marche' title='Comment ça marche' intro='Décrivez votre panne, recevez des devis de réparateurs vérifiés, choisissez librement.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"1. Décrivez votre appareil et la panne. 2. Les réparateurs vérifiés de votre zone vous envoient un devis. 3. Vous comparez et choisissez. 4. Vous suivez la réparation depuis votre espace."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
