import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, ClipboardList, MessageSquare, ShieldCheck, Smartphone, Wrench, Laptop, Gamepad2, Tv, WashingMachine, Bike } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [
      { rel: "canonical", href: "https://fixfinder-repair-network.lovable.app/" },
      { rel: "preload", as: "image", href: "/repairnow-logo.webp", fetchPriority: "high" },
    ],
    meta: [{ property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { title: "RepairNow — Diagnostic et réparation à distance de vos appareils" },
      { name: "description", content: "Un problème avec votre appareil ? Demandez un premier diagnostic à distance et trouvez une solution adaptée. Demande gratuite et sans engagement." },
      { property: "og:title", content: "RepairNow — Votre réparation commence à distance" },
      { property: "og:description", content: "Décrivez votre panne en ligne pour être orienté vers une solution adaptée, à distance lorsque cela est possible." },
      { property: "og:image", content: "https://fixfinder-repair-network.lovable.app/repairnow-logo.webp" },
      { property: "og:image:alt", content: "Logo RepairNow : panthère blanche et clé orange sur fond noir" },
      { name: "twitter:image", content: "https://fixfinder-repair-network.lovable.app/repairnow-logo.webp" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "WebSite", "name": "RepairNow", "url": "https://fixfinder-repair-network.lovable.app/", "inLanguage": "fr-FR", "publisher": { "@id": "https://fixfinder-repair-network.lovable.app/#organization" } },
        { "@type": "Organization", "@id": "https://fixfinder-repair-network.lovable.app/#organization", "name": "RepairNow", "url": "https://fixfinder-repair-network.lovable.app/", "slogan": "Don’t replace, repair.", "logo": { "@type": "ImageObject", "url": "https://fixfinder-repair-network.lovable.app/repairnow-logo.webp" } },
        { "@type": "FAQPage", "mainEntity": [
          { "@type": "Question", "name": "La demande de devis est-elle payante ?", "acceptedAnswer": { "@type": "Answer", "text": "Non. La demande de devis sur RepairNow est gratuite et sans engagement. Les réparateurs définissent leurs propres tarifs." } },
          { "@type": "Question", "name": "Dois-je connaître précisément la panne ?", "acceptedAnswer": { "@type": "Answer", "text": "Non. Décrivez simplement les symptômes observés, ce qui s'est passé et depuis quand. Le diagnostic définitif peut nécessiter l'examen de l'appareil." } },
          { "@type": "Question", "name": "Puis-je ajouter des photos ?", "acceptedAnswer": { "@type": "Answer", "text": "Oui. Des photos nettes peuvent aider à comprendre l'état extérieur de l'appareil. Évitez de montrer des données personnelles ou informations sensibles." } },
          { "@type": "Question", "name": "Suis-je obligé d'accepter un devis ?", "acceptedAnswer": { "@type": "Answer", "text": "Non. Vous restez libre d'étudier les propositions et de décider si vous souhaitez donner suite." } }
        ] }
      ]
    }) }], 
  }),
  component: Home,
});

const CATS = [
  { icon: Smartphone, label: "Smartphones" }, { icon: Laptop, label: "Ordinateurs" },
  { icon: Gamepad2, label: "Consoles" }, { icon: Tv, label: "Télévisions" },
  { icon: WashingMachine, label: "Électroménager" }, { icon: Bike, label: "Mobilité électrique" },
];

const TRUST = [
  { icon: ClipboardList, title: "Un premier échange à distance", text: "Décrivez votre appareil et ses symptômes depuis chez vous pour préparer un diagnostic plus utile." },
  { icon: BadgeCheck, title: "Sans engagement", text: "Commencez votre demande gratuitement et prenez le temps d’étudier les solutions proposées." },
  { icon: Smartphone, title: "Plusieurs appareils", text: "Smartphones, ordinateurs, consoles, télévisions et mobilité électrique." },
  { icon: MessageSquare, title: "Un diagnostic mieux préparé", text: "Ajoutez des photos si nécessaire : elles peuvent aider à comprendre les symptômes avant de vous orienter." },
];

function Home() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-gradient-night text-night-foreground">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.02fr_.98fr] lg:gap-16 lg:py-24">
          <div className="animate-rise">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-4 py-2 text-xs font-bold tracking-wide text-primary-glow">
              <ShieldCheck className="h-4 w-4" /> Don’t replace, repair.
            </p>
            <h1 className="max-w-2xl text-[2.45rem] font-extrabold leading-[1.08] tracking-[-0.055em] sm:text-5xl lg:text-[3.45rem]">
              Votre appareil est en panne ? <span className="bg-gradient-to-r from-primary-glow to-accent bg-clip-text text-transparent">Commençons par un diagnostic à distance.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
              Depuis chez vous, décrivez votre panne et échangez avec RepairNow pour identifier les prochaines étapes. Selon le problème, obtenez une aide à distance ou soyez orienté vers une prise en charge adaptée.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 bg-gradient-primary px-6 text-base shadow-elegant transition-transform hover:-translate-y-0.5">
                <Link to="/devis"><Wrench /> Obtenir mon diagnostic</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-night-foreground/25 bg-transparent px-6 text-base text-night-foreground hover:bg-night-foreground/10 hover:text-night-foreground">
                <Link to="/comment-ca-marche">Comment ça marche <ArrowRight /></Link>
              </Button>
            </div>
          </div>
          <div className="relative animate-rise">
            <div className="pointer-events-none absolute -inset-5 rounded-[2.5rem] bg-primary/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#090a0d] p-5 shadow-[0_35px_100px_-38px_rgba(255,121,0,.55)] sm:p-8">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#ff7900] to-transparent" />
              <img src="/repairnow-logo.webp" alt="Logo officiel RepairNow : panthère blanche et clé orange" width={768} height={768} loading="eager" fetchPriority="high" decoding="async" className="mx-auto h-auto w-full max-w-[510px] object-contain" />
              <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-3 border-t border-white/10 pt-5">
                <div className="rounded-xl bg-white/[.06] p-3 text-center"><p className="text-sm font-extrabold text-white">À distance</p><p className="mt-1 text-xs text-white/55">Depuis chez vous</p></div>
                <div className="rounded-xl bg-white/[.06] p-3 text-center"><p className="text-sm font-extrabold text-white">Sans engagement</p><p className="mt-1 text-xs text-white/55">Vous gardez le choix</p></div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-3 hidden rounded-2xl border border-white/10 bg-[#17191e] px-4 py-3 text-white shadow-xl sm:block">
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-primary">RepairNow</p><p className="mt-1 text-sm font-semibold">Le bon diagnostic, au bon moment.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-labelledby="remote-title">
        <div className="rounded-3xl border border-primary/15 bg-primary/5 p-6 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-primary">Simple, depuis chez vous</p>
            <h2 id="remote-title" className="mt-2 text-2xl font-bold sm:text-3xl">Un premier diagnostic sans vous déplacer</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">Expliquez ce qui ne fonctionne plus, partagez les informations utiles et découvrez les prochaines étapes. Quand une réparation à distance est possible, vous pouvez être accompagné sans déplacement.</p>
          </div>
          <Button asChild size="lg" className="mt-6 shrink-0 bg-gradient-primary font-bold text-white shadow-elegant lg:mt-0">
            <Link to="/devis">Décrire mon problème <ArrowRight className="ml-2 size-4" /></Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-3xl font-bold">Pourquoi choisir RepairNow pour votre réparation à distance</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <div key={title} className="brand-card p-6">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon /></span>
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
              <Link key={label} to="/reparations" className="brand-card group p-5 text-center">
                <Icon className="mx-auto h-8 w-8 text-primary transition-transform group-hover:scale-110" />
                <p className="mt-3 text-sm font-semibold">{label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2">
          <article className="brand-card p-6 sm:p-7">
            <h2 className="text-xl font-bold">Comment se passe une réparation à distance ?</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">1. Décrivez votre appareil et les symptômes. 2. Ajoutez des photos si nécessaire. 3. Échangez avec les interlocuteurs concernés pour préciser la panne et connaître les possibilités de réparation.</p>
            <Link to="/comment-ca-marche" className="mt-4 inline-flex items-center gap-2 font-semibold text-primary">Voir les étapes <ArrowRight className="h-4 w-4" /></Link>
          </article>
          <article className="brand-card p-6 sm:p-7">
            <h2 className="text-xl font-bold">Toutes les pannes peuvent-elles être réparées à distance ?</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Pas nécessairement. Certaines pannes peuvent être diagnostiquées ou résolues à distance. D’autres nécessitent un examen physique, une intervention sur l’appareil ou son envoi à un professionnel. Les modalités sont précisées avant toute décision.</p>
            <Link to="/tarifs" className="mt-4 inline-flex items-center gap-2 font-semibold text-primary">Comprendre les tarifs <ArrowRight className="h-4 w-4" /></Link>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6" aria-labelledby="faq-title">
        <p className="text-center text-xs font-extrabold uppercase tracking-[.18em] text-primary">Questions fréquentes</p>
        <h2 id="faq-title" className="mt-2 text-center text-3xl font-bold">Avant de demander un devis</h2>
        <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-card px-5">
          {[
            ["La demande de devis est-elle payante ?", "Non. La demande de devis sur RepairNow est gratuite et sans engagement. Les réparateurs définissent leurs propres tarifs."],
            ["Dois-je connaître précisément la panne ?", "Non. Décrivez simplement les symptômes observés, ce qui s'est passé et depuis quand. Le diagnostic définitif peut nécessiter l'examen de l'appareil."],
            ["Puis-je ajouter des photos ?", "Oui. Des photos nettes peuvent aider à comprendre l'état extérieur de l'appareil. Évitez de montrer des données personnelles, numéros de série ou informations sensibles."],
            ["Suis-je obligé d'accepter un devis ?", "Non. Vous restez libre d'étudier les propositions et de décider si vous souhaitez donner suite."],
          ].map(([question, answer]) => (
            <details key={question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-1 font-semibold marker:content-none">
                <span>{question}</span><span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="max-w-3xl pb-2 pr-8 pt-3 text-sm leading-7 text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground">Une autre question ? <Link to="/comment-ca-marche" className="font-semibold text-primary underline-offset-4 hover:underline">Consultez les étapes de la demande</Link>.</p>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-night p-8 text-center text-white shadow-elegant sm:p-12">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[28px] border-primary/10" />
          <h2 className="text-3xl font-bold">Votre réparation commence ici, depuis chez vous</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-90">Lancez votre demande en ligne en quelques étapes. Vous pourrez ensuite étudier les possibilités de diagnostic et de réparation adaptées à votre situation.</p>
          <Button asChild size="lg" className="mt-6 h-12 bg-gradient-primary px-7 font-bold text-white shadow-elegant hover:brightness-105"><Link to="/devis">Commencer mon diagnostic <ArrowRight /></Link></Button>
        </div>
      </section>
    </>
  );
}
