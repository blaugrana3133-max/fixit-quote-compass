import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [
      { title: "Se connecter — RepairNow" },
      { name: "description", content: "Espace client, espace réparateur." },
      { property: "og:title", content: "Se connecter — RepairNow" },
      { property: "og:description", content: "Espace client, espace réparateur." },
    ],
  }),
  component: PConnexion,
});

function PConnexion() {
  return (
    <PageShell eyebrow='Connexion' title='Se connecter' intro='Espace client, espace réparateur.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"La connexion et les espaces personnels sont en cours de mise en place. Votre demande de devis est déjà enregistrée et sera rattachée à votre compte via votre adresse e-mail."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
