import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Smartphone, Tablet, Laptop, Monitor, Gamepad2, Tv, WashingMachine, Bike, Zap, Battery, PlugZap, Droplets, Power, Wrench, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageShell } from "@/components/site/PageShell";
import { matchesSearchQuery } from "@/lib/search";
import { CATEGORIES as DEVICE_CATEGORIES } from "@/lib/catalog";
import { siteUrl } from "@/lib/site-url";

const REPAIR_FAQ = [
  { question: "La demande de devis est-elle payante ?", answer: "Non. La demande de devis sur RepairNow est gratuite et sans engagement. Les réparateurs définissent leurs propres tarifs." },
  { question: "Dois-je connaître précisément la panne ?", answer: "Non. Décrivez simplement les symptômes observés, ce qui s'est passé et depuis quand. Le diagnostic définitif peut nécessiter l'examen de l'appareil." },
  { question: "Puis-je ajouter des photos ?", answer: "Oui. Des photos nettes peuvent aider à comprendre l'état extérieur de l'appareil. Évitez de montrer des données personnelles, numéros de série ou informations sensibles." },
  { question: "Suis-je obligé d'accepter un devis ?", answer: "Non. Vous restez libre d'étudier les propositions et de décider si vous souhaitez donner suite." },
] as const;

const QUICK_SEARCHES = ["iPhone", "PS5", "Batterie", "Écran", "Lave-linge"];

export const Route = createFileRoute("/reparations")({
  head: () => ({
    links: [{ rel: "canonical", href: siteUrl("/reparations") }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl("/") },
              { "@type": "ListItem", position: 2, name: "Réparations", item: siteUrl("/reparations") },
            ],
          },
          {
            "@type": "FAQPage",
            mainEntity: REPAIR_FAQ.map(({ question, answer }) => ({
              "@type": "Question",
              name: question,
              acceptedAnswer: { "@type": "Answer", text: answer },
            })),
          },
          {
            "@type": "ItemList",
            name: "Catégories de réparation RepairNow",
            itemListOrder: "https://schema.org/ItemListUnordered",
            numberOfItems: DEVICE_CATEGORIES.length,
            itemListElement: DEVICE_CATEGORIES.map((category, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: category.name,
            })),
          },
        ],
      }),
    }],
    meta: [
    { title: "Réparation de vos appareils électroniques — Catégories | RepairNow" },
    { name: "description", content: "Trouvez une solution pour votre smartphone, iPhone, Samsung, ordinateur, console, TV ou électroménager. Choisissez votre appareil et demandez un devis gratuit sans engagement." },
    { property: "og:title", content: "Nos catégories de réparation — RepairNow" },
    { property: "og:description", content: "Smartphone, ordinateur, console, télévision, électroménager et mobilité électrique : trouvez votre catégorie et préparez votre demande." },
    { property: "og:type", content: "website" },
    { property: "og:image", content: siteUrl("/repairnow-logo.webp") },
    { property: "og:image:alt", content: "Logo RepairNow" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: siteUrl("/repairnow-logo.webp") },
  ]}),
  component: PReparations,
});

const CATEGORY_PRESENTATION: Record<string, { detail: string; icon: typeof Smartphone; issues: string }> = {
  smartphones: { detail: "Téléphones portables iPhone, Android et autres marques", icon: Smartphone, issues: "Écran · Batterie · Charge · Réseau" },
  iphone: { detail: "Smartphones Apple iPhone", icon: Smartphone, issues: "Écran · Batterie · Charge · Face ID" },
  samsung: { detail: "Smartphones Samsung Galaxy", icon: Smartphone, issues: "Écran · Batterie · Charge · Connectivité" },
  tablettes: { detail: "iPad et tablettes tactiles Android", icon: Tablet, issues: "Écran · Connecteur · Batterie · Logiciel" },
  wearables: { detail: "Smartwatches et bracelets d'activité", icon: Zap, issues: "Écran · Capteurs · Batterie · Synchronisation" },
  liseuses: { detail: "Liseuses e-book et lecteurs numériques", icon: Tablet, issues: "Écran e-ink · Batterie · Charge · Logiciel" },
  "audio-portable": { detail: "Casques audio et écouteurs Bluetooth", icon: PlugZap, issues: "Son · Batterie · Bluetooth · Microphone" },
  televisions: { detail: "TV LED, OLED, QLED et Smart TV", icon: Tv, issues: "Image · Son · Démarrage · Connectivité" },
  "video-projection": { detail: "Vidéoprojecteurs domestiques et professionnels", icon: Monitor, issues: "Image · Lampe/laser · Ventilation · HDMI" },
  "audio-domestique": { detail: "Barres de son, enceintes, Hi-Fi et platines vinyle", icon: PlugZap, issues: "Son · Amplification · Connectique · Réseau" },
  "lecteurs-video": { detail: "Lecteurs Blu-ray, DVD et lecteurs multimédias", icon: Monitor, issues: "Lecture · Mécanique · HDMI · Alimentation" },
  "photo-video-drones": { detail: "Appareils photo, caméscopes, action cams et drones", icon: Monitor, issues: "Optique · Capteur · Stabilisation · Batterie" },
  "ordinateurs-portables": { detail: "PC portables et MacBook", icon: Laptop, issues: "Écran · Clavier · Batterie · Surchauffe" },
  "ordinateurs-fixes": { detail: "PC de bureau, tours et stations de travail", icon: Monitor, issues: "Démarrage · Composants · Ventilation · Logiciel" },
  moniteurs: { detail: "Écrans PC et moniteurs", icon: Monitor, issues: "Dalle · Pixels · Rétroéclairage · Connectique" },
  "nas-serveurs": { detail: "NAS, serveurs domestiques et stockage réseau", icon: Monitor, issues: "Disques · Réseau · RAID · Alimentation" },
  "imprimantes-scanners": { detail: "Imprimantes jet d'encre, laser et scanners", icon: Monitor, issues: "Bourrage · Impression · Tête · Réseau" },
  "stockage-externe": { detail: "Disques durs externes, SSD et stockage USB", icon: Monitor, issues: "Détection · Connectique · Données · Alimentation" },
  "reseau-internet": { detail: "Routeurs, box Internet, modems et Wi-Fi mesh", icon: PlugZap, issues: "Connexion · Wi-Fi · Ports · Alimentation" },
  consoles: { detail: "PlayStation, Xbox, Nintendo et consoles portables", icon: Gamepad2, issues: "HDMI · Surchauffe · Lecture · Alimentation" },
  "vr-ar": { detail: "Casques VR et équipements de réalité augmentée", icon: Monitor, issues: "Affichage · Capteurs · Tracking · Connectivité" },
  "electromenager-cuisine": { detail: "Robots cuiseurs, Air Fryer, café, blenders, micro-ondes et fours", icon: WashingMachine, issues: "Chauffe · Moteur · Électronique · Commandes" },
  "electromenager-entretien": { detail: "Aspirateurs, purificateurs, déshumidificateurs et confort thermique", icon: WashingMachine, issues: "Moteur · Batterie · Filtration · Capteurs" },
  domotique: { detail: "Thermostats, serrures, caméras, sonnettes, éclairages et alarmes", icon: Zap, issues: "Réseau · Capteurs · Alimentation · Appairage" },
  "soin-personnel": { detail: "Brosses à dents, rasoirs, tondeuses, sèche-cheveux et appareils coiffants", icon: Zap, issues: "Moteur · Batterie · Chauffe · Commandes" },
  "appareils-sante": { detail: "Tensiomètres, thermomètres et balances connectées", icon: Zap, issues: "Capteurs · Mesures · Écran · Étalonnage" },
  "jardin-electrique": { detail: "Tondeuses électriques, robots tondeuses et taille-haies", icon: Zap, issues: "Moteur · Batterie · Capteurs · Sécurité" },
  "outillage-electroportatif": { detail: "Perceuses et visseuses sans fil", icon: Wrench, issues: "Moteur · Batterie · Chargeur · Mandrin" },
  "nettoyeurs-haute-pression": { detail: "Nettoyeurs haute pression électriques", icon: Wrench, issues: "Pompe · Moteur · Fuite · Commande" },
  "instruments-electroniques": { detail: "Synthétiseurs, claviers et batteries électroniques", icon: PlugZap, issues: "Touches · Audio · MIDI · Alimentation" },
  "trottinettes-electriques": { detail: "Trottinettes électriques et scooters de mobilité", icon: Zap, issues: "Batterie · Contrôleur · Roue · Freinage" },
  "velos-electriques": { detail: "Vélos à assistance électrique (VAE)", icon: Bike, issues: "Batterie · Assistance · Capteurs · Électronique" },
  "mobilite-personnelle": { detail: "Gyropodes, Segway, hoverboards, monoroues et skateboards", icon: Bike, issues: "Batterie · Contrôleur · Équilibrage · Moteur" },
  "vehicules-electriques": { detail: "Voitures électriques/hybrides, motos, quads et karts", icon: Bike, issues: "Diagnostic électronique · Recharge · Batterie · Sécurité HV" },
  electromenager: { detail: "Lave-linge, lave-vaisselle, réfrigérateurs et gros électroménager", icon: WashingMachine, issues: "Panne électrique · Fuite · Bruit · Fonctionnement" },
  autres: { detail: "Un appareil qui n'est pas dans la liste ?", icon: Wrench, issues: "Décrivez simplement votre problème" },
};

const CATEGORIES = DEVICE_CATEGORIES.map((category) => ({
  ...category,
  detail: CATEGORY_PRESENTATION[category.slug]?.detail ?? "Appareil électronique et connecté",
  icon: CATEGORY_PRESENTATION[category.slug]?.icon ?? Wrench,
  issues: CATEGORY_PRESENTATION[category.slug]?.issues ?? "Diagnostic · Alimentation · Connectique · Fonctionnement",
  keywords: `${category.name} ${category.keywords?.join(" ") ?? ""}`,
}));

const COMMON = [
  { icon: Smartphone, title: "Écran endommagé", text: "Fissure, tactile qui répond mal ou affichage anormal." },
  { icon: Battery, title: "Batterie ou autonomie", text: "Appareil qui se décharge vite, ne tient plus la charge ou s'éteint." },
  { icon: Power, title: "Ne s'allume plus", text: "Panne au démarrage, arrêt soudain ou alimentation défaillante." },
  { icon: Droplets, title: "Dommage lié à un liquide", text: "Décrivez les circonstances et évitez de rallumer l'appareil." },
];

function PReparations() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => CATEGORIES.filter((item) => matchesSearchQuery(`${item.name} ${item.detail} ${item.issues} ${item.keywords ?? ""}`, query)), [query]);
  return (
    <PageShell eyebrow="Nos réparations" title="Un appareil en panne ? Trouvons la bonne solution." intro="Choisissez votre appareil, décrivez les symptômes et préparez votre diagnostic depuis chez vous. Selon la panne, une aide à distance ou une intervention physique pourra être nécessaire.">
      <section className="space-y-7">
        <div className="mx-auto max-w-xl">
          <label htmlFor="repair-search" className="mb-2 block text-sm font-semibold">Rechercher un appareil</label>
          <div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input id="repair-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex. iPhone, PS5, batterie, lave-linge…" className="h-12 rounded-xl pl-10" aria-controls="repair-category-results" /></div>
          <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Recherches rapides">
            <span className="text-xs font-medium text-muted-foreground">Recherches rapides :</span>
            {QUICK_SEARCHES.map((term) => (
              <Button key={term} type="button" size="sm" variant={query.toLocaleLowerCase("fr-FR") === term.toLocaleLowerCase("fr-FR") ? "default" : "outline"} aria-pressed={query.toLocaleLowerCase("fr-FR") === term.toLocaleLowerCase("fr-FR")} onClick={() => setQuery(term)}>{term}</Button>
            ))}
            {query && <Button type="button" size="sm" variant="ghost" onClick={() => setQuery("")}>Tout afficher</Button>}
          </div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? "catégorie trouvée" : "catégories trouvées"}</p>
        <div id="repair-category-results" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({slug, name, detail, icon: Icon, issues}) => (
            <article key={name} className="brand-card group flex h-full flex-col p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon className="size-6"/></span><ArrowRight className="mt-1 size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"/></div>
              <h2 className="mt-4 text-lg font-bold">{name}</h2><p className="mt-1 text-sm text-muted-foreground">{detail}</p>
              <p className="mt-4 border-t pt-3 text-xs leading-6 text-muted-foreground">{issues}</p>
              <Button asChild variant="outline" className="mt-5 w-full border-primary/25 hover:border-primary hover:bg-primary/5"><Link to="/devis" search={{ category: slug }}>Choisir cette catégorie <ArrowRight className="ml-1 size-4"/></Link></Button>
            </article>
          ))}
        </div>
        {filtered.length === 0 && <div className="rounded-2xl border border-dashed p-8 text-center"><p className="font-semibold">Aucun appareil trouvé</p><p className="mt-1 text-sm text-muted-foreground">Essayez un terme plus général (ex. téléphone, batterie, écran) ou affichez toutes les catégories.</p><Button variant="link" onClick={() => setQuery("")}>Afficher toutes les catégories</Button></div>}
      </section>
      <section className="mt-16 rounded-3xl bg-muted/60 p-6 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Pannes fréquentes</p><h2 className="mt-2 text-2xl font-bold">Quel que soit le symptôme, commencez par le décrire.</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {COMMON.map(({icon: Icon,title,text}) => <div key={title} className="flex gap-3 rounded-2xl border bg-card p-4"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5"/></span><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{text}</p></div></div>)}
        </div>
      </section>
      <section className="mt-14 rounded-3xl border bg-card p-6 sm:p-8" aria-labelledby="repair-faq-title">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Questions fréquentes</p>
        <h2 id="repair-faq-title" className="mt-2 text-2xl font-bold">Avant de demander votre devis</h2>
        <div className="mt-5 divide-y divide-border">
          {REPAIR_FAQ.map(({ question, answer }) => (
            <details key={question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:content-none">
                <span>{question}</span><span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary" aria-hidden="true">+</span>
              </summary>
              <p className="pt-3 text-sm leading-7 text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="mt-12 rounded-3xl bg-gradient-night p-7 text-center text-white sm:p-10"><h2 className="text-2xl font-bold">Vous ne savez pas d'où vient la panne ?</h2><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-white/70">Expliquez ce que vous observez. Plus votre description est précise, plus les réparateurs pourront vous répondre utilement.</p><Button asChild size="lg" className="mt-6 bg-gradient-primary font-bold text-white"><Link to="/devis">Décrire mon problème <ArrowRight className="ml-2 size-4"/></Link></Button></section>
    </PageShell>
  );
}
