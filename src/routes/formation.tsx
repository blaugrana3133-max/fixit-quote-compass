import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, ClipboardList, ShieldCheck, Gauge, Users, Clock3, ReceiptText, ChartNoAxesCombined } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { RepairKnowledgeBase } from "@/components/site/RepairKnowledgeBase";

const pillars = [
  { icon: Users, title: "Clients et dossiers", text: "Centralisez les demandes, les échanges, les devis et l’historique des interventions dans les espaces client et réparateur existants.", href: "/connexion", action: "Accéder aux espaces" },
  { icon: ReceiptText, title: "Devis et facturation", text: "Le parcours de devis et les paiements configurés restent la référence. Une facture ne doit être considérée comme émise qu’après confirmation du processus de facturation connecté.", href: "/tarifs", action: "Voir les informations tarifaires" },
  { icon: ClipboardList, title: "Rapports et interventions", text: "Utilisez les rapports d’intervention et les statuts de suivi pour documenter les opérations réalisées et leur évolution.", href: "/connexion", action: "Ouvrir mon espace" },
  { icon: Clock3, title: "Temps passé", text: "Un chronomètre permet de relever des sessions par intervention et d’exporter les durées en CSV. Les relevés restent locaux à cet appareil et ne sont pas des temps officiels synchronisés.", href: "/connexion", action: "Accéder aux espaces" },
  { icon: ShieldCheck, title: "Sécurité et fiabilité", text: "Les contrôles d’accès, les règles serveur, le journal de sécurité et les protections existantes sont conservés. Les sauvegardes doivent être configurées et testées côté projet Supabase.", href: "/connexion", action: "Consulter l’espace sécurisé" },
  { icon: Gauge, title: "Performance et pilotage", text: "La recherche locale différée, les indicateurs calculés à partir des données réelles et l’interface responsive soutiennent le pilotage. Aucun chiffre commercial fictif n’est affiché.", href: "/reparations", action: "Explorer les réparations" },
];

export const Route = createFileRoute("/formation")({
  head: () => ({ meta: [
    { title: "Formation et outils professionnels — RepairNow" },
    { name: "description", content: "Parcours de formation, exercices, cas pratiques et outils de qualité pour les professionnels de la réparation." },
    { name: "robots", content: "index, follow" },
  ]}),
  component: TrainingPage,
});

function TrainingPage() {
  return <PageShell eyebrow="RepairNow · Espace compétences" title="Formation et pilotage professionnel" intro="Progressez du diagnostic méthodique aux contrôles experts, puis retrouvez les outils de gestion, de sécurité et de suivi de l’activité.">
    <main className="container mx-auto max-w-6xl space-y-10 px-4 py-10">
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

      <RepairKnowledgeBase locale="fr" />
      <section className="rounded-xl border border-dashed p-5">
        <div className="flex items-center gap-2"><ChartNoAxesCombined className="size-5 text-primary"/><h2 className="font-semibold">Transparence des données</h2></div>
        <p className="mt-2 text-sm text-muted-foreground">Les statistiques de l’espace professionnel sont calculées depuis les dossiers accessibles au compte connecté. La recherche et le chronomètre s’appuient sur les interventions réelles visibles par le réparateur. Les relevés de temps sont conservés dans le navigateur et exportables, mais ne sont pas synchronisés, ne constituent pas une preuve opposable et ne sont pas ajoutés aux factures. Les sauvegardes automatiques et la facturation réglementaire restent à configurer et à valider avec les services de production.</p>
      </section>
    </main>
  </PageShell>;
}
