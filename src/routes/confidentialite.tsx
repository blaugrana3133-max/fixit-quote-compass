import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Politique de confidentialité — RepairNow" },
      { name: "description", content: "Document à compléter et à faire valider avant la mise en ligne." },
      { property: "og:title", content: "Politique de confidentialité — RepairNow" },
      { property: "og:description", content: "Document à compléter et à faire valider avant la mise en ligne." },
    ],
  }),
  component: PConfidentialite,
});

function PConfidentialite() {
  return (
    <PageShell eyebrow='Politique de confidentialité' title='Politique de confidentialité' intro='Document à compléter et à faire valider avant la mise en ligne.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"Données collectées lors d'une demande : catégorie, marque, modèle, panne, description, photos, nom, e-mail, téléphone, ville, code postal. Finalité : transmettre votre demande aux réparateurs concernés. Responsable de traitement : [à compléter]. Vous disposez d'un droit d'accès, de rectification et de suppression : [contact à compléter]."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
