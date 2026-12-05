import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useState, type ReactNode } from "react";
import { BookOpen, ClipboardList, ShieldCheck, Gauge, Users, Clock3, ReceiptText, ChartNoAxesCombined } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
// Heavy training tools are split into independent chunks and mounted only
// after the visitor explicitly opens the corresponding panel.
const RepairKnowledgeBase = lazy(() => import("@/components/site/RepairKnowledgeBase").then(module => ({ default: module.RepairKnowledgeBase })));
const ScientificFoundations = lazy(() => import("@/components/site/ScientificFoundations").then(module => ({ default: module.ScientificFoundations })));
const RepairAcademy = lazy(() => import("@/components/site/RepairAcademy").then(module => ({ default: module.RepairAcademy })));
const InteractiveElectronicsLab = lazy(() => import("@/components/site/InteractiveElectronicsLab").then(module => ({ default: module.InteractiveElectronicsLab })));
const DeviceDiagnosticSimulator = lazy(() => import("@/components/site/DeviceDiagnosticSimulator").then(module => ({ default: module.DeviceDiagnosticSimulator })));
const ExpertRepairAssistant = lazy(() => import("@/components/site/ExpertRepairAssistant").then(module => ({ default: module.ExpertRepairAssistant })));

function DeferredToolPanel({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <section className="space-y-3 rounded-xl border bg-card p-5" aria-labelledby={`${id}-title`}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0"><h2 id={`${id}-title`} className="text-xl font-semibold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>
      <button type="button" className="shrink-0 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted" aria-expanded={open} aria-controls={`${id}-content`} onClick={() => setOpen(value => !value)}>{open ? "Masquer l’outil" : "Ouvrir l’outil"}</button>
    </div>
    {open && <div id={`${id}-content`} className="border-t pt-4"><Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Chargement du module…</p>}>{children}</Suspense></div>}
  </section>;
}
import { siteUrl } from "@/lib/site-url";

const pillars = [
  { icon: Users, title: "Clients et dossiers", text: "Centralisez les demandes, les échanges, les devis et l’historique des interventions dans les espaces client et réparateur existants.", href: "/connexion", action: "Accéder aux espaces" },
  { icon: ReceiptText, title: "Devis et facturation", text: "Le parcours de devis et les paiements configurés restent la référence. Une facture ne doit être considérée comme émise qu’après confirmation du processus de facturation connecté.", href: "/tarifs", action: "Voir les informations tarifaires" },
  { icon: ClipboardList, title: "Rapports et interventions", text: "Utilisez les rapports d’intervention et les statuts de suivi pour documenter les opérations réalisées et leur évolution.", href: "/connexion", action: "Ouvrir mon espace" },
  { icon: Clock3, title: "Temps passé", text: "Un chronomètre permet de relever des sessions par intervention et d’exporter les durées en CSV. Les relevés restent locaux à cet appareil et ne sont pas des temps officiels synchronisés.", href: "/connexion", action: "Accéder aux espaces" },
  { icon: ShieldCheck, title: "Sécurité et fiabilité", text: "Les contrôles d’accès, les règles serveur, le journal de sécurité et les protections existantes sont conservés. Les sauvegardes doivent être configurées et testées côté projet Supabase.", href: "/connexion", action: "Consulter l’espace sécurisé" },
  { icon: Gauge, title: "Performance et pilotage", text: "La recherche locale différée, les indicateurs calculés à partir des données réelles et l’interface responsive soutiennent le pilotage. Aucun chiffre commercial fictif n’est affiché.", href: "/reparations", action: "Explorer les réparations" },
];

export const Route = createFileRoute("/formation")({
  head: () => ({
    links: [{ rel: "canonical", href: siteUrl("/formation") }],
    meta: [
      { title: "Formation et outils professionnels — RepairNow" },
      { name: "description", content: "Parcours de formation, exercices, cas pratiques et outils de qualité pour les professionnels de la réparation." },
      { name: "robots", content: "index, follow" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Formation et outils professionnels — RepairNow" },
      { property: "og:description", content: "Parcours de formation, exercices, cas pratiques et outils de qualité pour les professionnels de la réparation." },
      { property: "og:url", content: siteUrl("/formation") },
      { property: "og:image", content: siteUrl("/repairnow-logo.webp") },
      { property: "og:image:alt", content: "Logo RepairNow" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: siteUrl("/repairnow-logo.webp") },
    ],
  }),
  component: TrainingPage,
});

function TrainingPage() {
  return <PageShell eyebrow="RepairNow · Espace compétences" title="Formation et pilotage professionnel" intro="Progressez du diagnostic méthodique aux contrôles experts, puis retrouvez les outils de gestion, de sécurité et de suivi de l’activité.">
    <div className="container mx-auto max-w-6xl space-y-10 px-4 py-10">
      <div className="flex flex-wrap gap-3">
          <Link to="/connexion" className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Accéder à mon espace</Link>
          <Link to="/reparations" className="inline-flex items-center rounded-md border px-4 py-2 text-sm font-medium">Voir les catégories</Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Outils professionnels">
        {pillars.map(({icon: Icon, title, text, href, action}) => <article key={title} className="rounded-xl border bg-card p-5 shadow-sm">
          <Icon className="mb-3 size-6 text-primary" aria-hidden="true"/>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
          <Link to={href} className="mt-4 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline">{action}</Link>
        </article>)}
      </section>

      <section className="space-y-3 rounded-xl border p-5">
        <div className="flex items-center gap-2"><BookOpen className="size-5 text-primary"/><h2 className="text-xl font-semibold">Parcours débutant à expert</h2></div>
        <ol className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <li className="rounded-lg bg-muted/50 p-3"><strong>1. Fondamentaux</strong><p className="mt-1 text-muted-foreground">Sécurité, collecte d’observations et diagnostic méthodique.</p></li>
          <li className="rounded-lg bg-muted/50 p-3"><strong>2. Diagnostic</strong><p className="mt-1 text-muted-foreground">Alimentation, charge, écran, batterie et logiciel.</p></li>
          <li className="rounded-lg bg-muted/50 p-3"><strong>3. Pratique</strong><p className="mt-1 text-muted-foreground">Études de cas, quiz et simulateurs de triage.</p></li>
          <li className="rounded-lg bg-muted/50 p-3"><strong>4. Expertise</strong><p className="mt-1 text-muted-foreground">Compatibilité des pièces, contrôle qualité et traçabilité.</p></li>
        </ol>
      </section>

      <DeferredToolPanel id="fondamentaux-scientifiques" title="Fondamentaux scientifiques" description="Notions scientifiques et techniques pour consolider les bases."><ScientificFoundations /></DeferredToolPanel>
      <DeferredToolPanel id="academie-repairnow" title="RepairNow Academy — parcours de compétences" description="32 leçons, 24 questions et 8 études de cas, du diagnostic à la restitution client."><RepairAcademy /></DeferredToolPanel>
      <DeferredToolPanel id="laboratoire-electronique" title="Laboratoire électronique interactif" description="Simulations pédagogiques de circuits et de grandeurs électriques."><InteractiveElectronicsLab /></DeferredToolPanel>
      <DeferredToolPanel id="simulateur-diagnostic" title="Simulateur de diagnostic multi-appareils" description="Entraînez-vous à raisonner sur des scénarios de panne et leurs limites."><DeviceDiagnosticSimulator /></DeferredToolPanel>
      <DeferredToolPanel id="assistant-reparation" title="Assistant expert de réparation" description="Outils d’aide au diagnostic et à la préparation des contrôles."><ExpertRepairAssistant /></DeferredToolPanel>
      <DeferredToolPanel id="base-connaissances" title="Centre de connaissances réparation" description="Fiches techniques, contrôles, sécurité, compatibilité et références documentaires."><RepairKnowledgeBase locale="fr" /></DeferredToolPanel>
      <section className="rounded-xl border border-dashed p-5">
        <div className="flex items-center gap-2"><ChartNoAxesCombined className="size-5 text-primary"/><h2 className="font-semibold">Transparence des données</h2></div>
        <p className="mt-2 text-sm text-muted-foreground">Les statistiques de l’espace professionnel sont calculées depuis les dossiers accessibles au compte connecté. La recherche et le chronomètre s’appuient sur les interventions réelles visibles par le réparateur. Les relevés de temps sont conservés dans le navigateur et exportables, mais ne sont pas synchronisés, ne constituent pas une preuve opposable et ne sont pas ajoutés aux factures. Les sauvegardes automatiques et la facturation réglementaire restent à configurer et à valider avec les services de production.</p>
      </section>
    </div>
  </PageShell>;
}
