import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/trouver-un-reparateur")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "Trouver un réparateur près de chez vous — RepairNow" },
      { name: "description", content: "Recherche par ville, code postal, catégorie et marque." },
      { property: "og:title", content: "Trouver un réparateur près de chez vous — RepairNow" },
      { property: "og:description", content: "Recherche par ville, code postal, catégorie et marque." },
    ],
  }),
  component: PTrouverUnReparateur,
});

function PTrouverUnReparateur() {
  return (
    <PageShell eyebrow='Trouver un réparateur' title='Trouver un réparateur près de chez vous' intro='Recherche par ville, code postal, catégorie et marque.'>
      <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{"Les premiers réparateurs sont en cours de vérification. Aucun profil n'est affiché tant qu'il n'a pas été contrôlé. En attendant, déposez une demande de devis : elle sera transmise aux professionnels vérifiés de votre zone."}</p>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
