import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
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
      <div className="max-w-3xl space-y-5 text-base leading-7 text-muted-foreground">
        <p>{"Données collectées lors d'une demande : catégorie, marque, modèle, panne, description, photos, nom, e-mail, téléphone, ville, code postal. Finalité : transmettre votre demande aux réparateurs concernés. Responsable de traitement : [à compléter]. Vous disposez d'un droit d'accès, de rectification et de suppression : [contact à compléter]."}</p>
        <h2 className="text-xl font-bold text-foreground">Espace client et échanges</h2>
        <p>Lorsque vous vous connectez avec une adresse e-mail vérifiée correspondant à une demande existante, RepairNow peut rattacher cette demande à votre compte afin d’afficher son suivi. Les messages échangés avec un réparateur sont conservés dans le dossier d’intervention et accessibles aux participants autorisés.</p>
        <h2 className="text-xl font-bold text-foreground">Visioconférence</h2>
        <p>La création d’un lien de visioconférence utilise le service tiers Jitsi Meet. Toute personne possédant le lien peut rejoindre la salle : ce lien n’est pas une authentification forte ni une salle privée contrôlée par RepairNow. En l’ouvrant, vous quittez le site RepairNow et les traitements de données du fournisseur tiers s’appliquent également. Ne transmettez le lien qu’à votre interlocuteur.</p>
        <h2 className="text-xl font-bold text-foreground">Paiement</h2>
        <p>Lorsqu’un paiement en ligne est activé, le règlement est traité par Stripe Checkout. RepairNow ne reçoit ni ne stocke le numéro complet de votre carte bancaire. Les données de paiement sont traitées par Stripe selon ses propres conditions et sa politique de confidentialité.</p>
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-foreground">Avant toute mise en production, le responsable de traitement, les coordonnées de contact, les durées de conservation, les sous-traitants, les transferts éventuels hors UE et les modalités d’exercice des droits doivent être complétés et validés juridiquement.</p>
      </div>
      <Button asChild size="lg" className="mt-8 bg-gradient-primary"><Link to="/devis">Demander un devis gratuit</Link></Button>
    </PageShell>
  );
}
