import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from '@/integrations/supabase/client';
import { useRouter } from '@tanstack/react-router';
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "./Logo";
import { useI18n } from "@/lib/i18n";

const NAV = [
  { to: "/", key: "nav.home" },
  { to: "/reparations", key: "nav.repairs" },
  { to: "/comment-ca-marche", key: "nav.how" },
  { to: "/trouver-un-reparateur", key: "nav.find" },
  { to: "/tarifs", key: "nav.pricing" },
  { to: "/a-propos", key: "nav.about" },
  { to: "/contact", key: "nav.contact" },
] as const;

export function SiteHeader() {
  const { t, locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const router=useRouter(); const [signedIn,setSignedIn]=useState(false);
  useEffect(()=>{void supabase.auth.getUser().then(r=>setSignedIn(!!r.data.user));},[router.state.location.href]);
  const other = locale === "fr" ? "en" : "fr";
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Navigation principale">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[status=active]:text-primary">
              {t(n.key)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={() => setLocale(other)} className="rounded-md px-2 py-1 text-xs font-bold uppercase text-muted-foreground hover:text-foreground" aria-label="Changer de langue">
            {other}
          </button>
          <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link to="/connexion">{signedIn?t('security.admin'):t("nav.login")}</Link></Button>
          <Button asChild className="hidden bg-gradient-primary shadow-elegant transition-transform hover:-translate-y-0.5 sm:inline-flex"><Link to="/devis">{t("nav.quote")}</Link></Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="xl:hidden" aria-label="Ouvrir le menu"><Menu /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-8 flex flex-col gap-1" aria-label="Navigation mobile">
                {NAV.map((n) => (
                  <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-base font-medium hover:bg-muted">{t(n.key)}</Link>
                ))}
                <div className="mt-4 grid gap-2">
                  <Button asChild variant="outline" size="lg"><Link to="/connexion" onClick={() => setOpen(false)}>{signedIn?t('security.admin'):t("nav.login")}</Link></Button>
                  <Button asChild size="lg" className="bg-gradient-primary"><Link to="/devis" onClick={() => setOpen(false)}>{t("nav.quote")}</Link></Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
