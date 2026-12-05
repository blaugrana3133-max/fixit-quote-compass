import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from '@/integrations/supabase/client';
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
  { to: "/formation", key: "nav.training" },
  { to: "/a-propos", key: "nav.about" },
  { to: "/contact", key: "nav.contact" },
] as const;

export function SiteHeader() {
  const { t, locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let active = true;
    // A newer auth event must win over a slower initial getUser() response.
    let receivedAuthEvent = false;

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      receivedAuthEvent = true;
      setSignedIn(Boolean(session?.user));
    });

    void supabase.auth.getUser().then(({ data: userData }) => {
      if (active && !receivedAuthEvent) {
        setSignedIn(Boolean(userData.user));
      }
    }).catch(() => {
      if (active && !receivedAuthEvent) setSignedIn(false);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);
  const other = locale === "fr" ? "en" : "fr";
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 shadow-[0_8px_30px_-24px_rgba(0,0,0,.45)] backdrop-blur-xl">
      <div className="mx-auto flex min-h-[92px] max-w-[1440px] items-center justify-between gap-3 px-3 py-1.5 sm:px-6 lg:gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 2xl:flex" aria-label="Navigation principale">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="rounded-xl px-2.5 py-2 text-[12px] font-bold text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground data-[status=active]:bg-primary/10 data-[status=active]:text-primary" activeProps={{ "aria-current": "page" }}>
              {t(n.key)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setLocale(other)} className="rounded-md px-2 py-1 text-xs font-bold uppercase text-muted-foreground hover:text-foreground" aria-label={`Passer en ${other === "fr" ? "français" : "anglais"}`}>
            {other}
          </button>
          <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link to={signedIn ? "/mes-devis" : "/connexion"}>{signedIn ? "Mon espace client" : t("nav.login")}</Link></Button>
          <Button asChild className="hidden bg-gradient-primary font-bold text-white shadow-elegant transition-transform hover:-translate-y-0.5 hover:brightness-105 sm:inline-flex"><Link to="/devis">{t("nav.quote")}</Link></Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="2xl:hidden" aria-label="Ouvrir le menu"><Menu /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-8 flex flex-col gap-1" aria-label="Navigation mobile">
                {NAV.map((n) => (
                  <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-base font-medium hover:bg-muted" activeProps={{ className: "bg-primary/10 text-primary", "aria-current": "page" }}>{t(n.key)}</Link>
                ))}
                <div className="mt-4 grid gap-2">
                  <Button asChild variant="outline" size="lg"><Link to={signedIn ? "/mes-devis" : "/connexion"} onClick={() => setOpen(false)}>{signedIn ? "Mon espace client" : t("nav.login")}</Link></Button>
                  <Button asChild size="lg" className="bg-gradient-primary font-bold text-white shadow-elegant"><Link to="/devis" onClick={() => setOpen(false)}>{t("nav.quote")}</Link></Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
