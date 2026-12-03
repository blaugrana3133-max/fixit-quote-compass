import { Link, type LinkProps } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="bg-night text-night-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="space-y-3">
          <Logo inverted />
          <p className="text-sm opacity-70">Votre réparation, notre priorité.</p>
        </div>
        <FooterCol title="Plateforme" links={[["/reparations","Nos réparations"],["/trouver-un-reparateur","Trouver un réparateur"],["/devis","Demander un devis"],["/tarifs","Tarifs"]] as [NonNullable<LinkProps["to"]>, string][]} />
        <FooterCol title="Entreprise" links={[["/a-propos","À propos"],["/comment-ca-marche","Comment ça marche"],["/faq","Questions fréquentes"],["/contact","Contact"]] as [NonNullable<LinkProps["to"]>, string][]} />
        <FooterCol title="Informations légales" links={[["/mentions-legales","Mentions légales"],["/confidentialite","Confidentialité"],["/cookies","Cookies"],["/cgu","CGU"]] as [NonNullable<LinkProps["to"]>, string][]} />
      </div>
      <div className="border-t border-night-foreground/10 py-6 text-center text-xs opacity-60">© {new Date().getFullYear()} RepairNow</div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [NonNullable<LinkProps["to"]>, string][] }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <ul className="space-y-2 text-sm opacity-75">
        {links.map(([to, label]) => (
          <li key={to}><Link to={to} className="transition-opacity hover:opacity-100 hover:text-accent">{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
