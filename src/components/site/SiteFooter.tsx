import { Link, type LinkProps } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-night text-night-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-4">
        <div className="space-y-3">
          <Logo inverted />
          <p className="max-w-[230px] text-sm leading-6 text-white/65">Décrivez votre panne, obtenez une demande claire et étudiez les solutions de réparation avant de prendre votre décision.</p>
        </div>
        <FooterCol title="Plateforme" links={[["/reparations","Nos réparations"],["/trouver-un-reparateur","Trouver un réparateur"],["/devis","Demander un devis"],["/tarifs","Tarifs"]] as [NonNullable<LinkProps["to"]>, string][]} />
        <FooterCol title="Entreprise" links={[["/a-propos","À propos"],["/comment-ca-marche","Comment ça marche"],["/contact","Contact"]] as [NonNullable<LinkProps["to"]>, string][]} />
        <FooterCol title="Informations légales" links={[["/mentions-legales","Mentions légales"],["/confidentialite","Confidentialité"],["/cookies","Cookies"],["/cgu","CGU"]] as [NonNullable<LinkProps["to"]>, string][]} />
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-white/45">© {new Date().getFullYear()} RepairNow</div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [NonNullable<LinkProps["to"]>, string][] }) {
  return (
    <div>
      <h3 className="mb-4 text-xs font-extrabold uppercase tracking-[0.16em] text-primary">{title}</h3>
      <ul className="space-y-3 text-sm text-white/65">
        {links.map(([to, label]) => (
          <li key={to}><Link to={to} className="transition-colors hover:text-white">{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
