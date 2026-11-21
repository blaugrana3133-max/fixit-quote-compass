import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, ClipboardList, Lock, MapPin, MessageSquare, ShieldCheck, Smartphone, Laptop, Gamepad2, Tv, WashingMachine, Bike } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero-repair.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "RepairNow — Réparation smartphone, ordinateur, console en France" },
      { name: "description", content: "Un problème avec votre appareil ? Décrivez la panne et recevez des devis gratuits de réparateurs vérifiés près de chez vous." },
      { property: "og:title", content: "RepairNow — Votre réparation, notre priorité" },
      { property: "og:description", content: "Trouvez rapidement un professionnel pour réparer vos appareils." },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "RepairNow", slogan: "Votre réparation, notre priorité." }) }],
  }),
  component: Home,
});

const CATS = [
  { icon: Smartphone, label: "Smartphones" }, { icon: Laptop, label: "Ordinateurs" },
  { icon: Gamepad2, label: "Consoles" }, { icon: Tv, label: "Télévisions" },
  { icon: WashingMachine, label: "Électroménager" }, { icon: Bike, label: "Mobilité électrique" },
];

const TRUST = [
  { icon: BadgeCheck, title: "Professionnels vérifiés", text: "Chaque réparateur est contrôlé avant d'être mis en avant." },
  { icon: ClipboardList, title: "Devis gratuit", text: "Décrivez votre panne et comparez les propositions, sans engagement." },
  { icon: Lock, title: "Données protégées", text: "Vos informations ne sont partagées qu'avec les réparateurs concernés." },
  { icon: MessageSquare, title: "Suivi transparent", text: "Suivez chaque étape de votre réparation depuis votre espace." },
];

function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-night text-night-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="animate-rise">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-night-foreground/15 px-3 py-1 text-xs font-semibold text-accent">
              <ShieldCheck className="h-4 w-4" /> Votre réparation, notre priorité.
            </p>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Un problème avec votre appareil ? <span className="bg-gradient-to-r from-primary-glow to-accent bg-clip-text text-transparent">Nous avons la solution.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg opacity-80">
              Trouvez rapidement un professionnel pour réparer vos appareils électroniques, électroménagers et informatiques.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 bg-gradient-primary px-6 text-base shadow-elegant transition-transform hover:-translate-y-0.5">
                <Link to="/trouver-un-reparateur"><MapPin /> Trouver un réparateur</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-night-foreground/25 bg-transparent px-6 text-base text-night-foreground hover:bg-night-foreground/10 hover:text-night-foreground">
                <Link to="/devis">Demander un devis <ArrowRight /></Link>
              </Button>
            </div>
          </div>
          <img src={hero} alt="Smartphone, ordinateur portable, manette, tablette et trottinette en cours de réparation" width={1408} height={1104} className="w-full rounded-3xl animate-rise" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-3xl font-bold">Pourquoi choisir RepairNow</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-elegant">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent"><Icon /></span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-muted/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-bold">Ce que nous réparons</h2>
            <Link to="/reparations" className="inline-flex items-center gap-1 font-semibold text-primary hover:gap-2 transition-all">Toutes les catégories <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {CATS.map(({ icon: Icon, label }) => (
              <Link key={label} to="/devis" className="group rounded-2xl border bg-card p-5 text-center transition-all hover:border-primary hover:shadow-elegant">
                <Icon className="mx-auto h-8 w-8 text-primary transition-transform group-hover:scale-110" />
                <p className="mt-3 text-sm font-semibold">{label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl bg-gradient-primary p-10 text-center text-primary-foreground shadow-elegant">
          <h2 className="text-3xl font-bold">Décrivez votre panne en 2 minutes</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-90">Gratuit et sans engagement. Les réparateurs vérifiés de votre zone vous répondent.</p>
          <Button asChild size="lg" variant="secondary" className="mt-6 h-12 px-6"><Link to="/devis">Demander un devis gratuit <ArrowRight /></Link></Button>
        </div>
      </section>
    </>
  );
}
