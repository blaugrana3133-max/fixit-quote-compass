import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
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
      <div className="max-w-3xl space-y-5 text-base leading-7 text-muted-foreground">
        <p>À la date de cette version, RepairNow n’intègre pas de traceur publicitaire ou de mesure d’audience tiers. Le site utilise toutefois le stockage local du navigateur pour certaines fonctions.</p>
        <h2 className="text-xl font-bold text-foreground">Stockage local du navigateur</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>La préférence de langue (français ou anglais) est mémorisée dans le navigateur.</li>
          <li>Le parcours de demande de devis peut enregistrer automatiquement un brouillon sur votre appareil. Celui-ci peut contenir la catégorie, la marque, le modèle, la description de la panne, vos coordonnées et les références des photos ajoutées.</li>
          <li>La checklist de préparation peut mémoriser les éléments cochés sur votre appareil.</li>
        </ul>
        <p>Le brouillon reste dans le stockage du navigateur jusqu’à son envoi, sa suppression depuis le formulaire ou l’effacement des données du site dans votre navigateur. Si vous utilisez un appareil partagé, pensez à supprimer votre brouillon après utilisation. Les photos ajoutées au formulaire sont téléversées dans l’espace de stockage RepairNow avant l’envoi définitif de la demande.</p>
        <h2 className="text-xl font-bold text-foreground">Cookies</h2>
        <p>Cette version ne dépose pas volontairement de cookie publicitaire. Des cookies ou mécanismes techniques peuvent néanmoins être nécessaires aux services d’authentification et aux composants tiers activés. Leur inventaire doit être confirmé dans l’environnement de production.</p>
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-foreground">Cette page décrit les mécanismes identifiés dans le code fourni. L’inventaire réel des cookies, durées, fournisseurs et bases légales doit être vérifié en production et validé avant la mise en ligne.</p>
      </div>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
