// Minimal i18n layer: add a locale by adding a dictionary below; components read keys via useT().
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const LOCALES = ["fr", "en"] as const; // ready for: es, de, it, pt, ar
export type Locale = (typeof LOCALES)[number];

const dict = {
  fr: {
    "nav.home": "Accueil", "nav.repairs": "Nos réparations", "nav.how": "Comment ça marche",
    "nav.find": "Trouver un réparateur", "nav.pricing": "Tarifs", "nav.about": "À propos",
    "nav.contact": "Contact", "nav.login": "Se connecter", "nav.quote": "Obtenir un devis",
    "slogan": "Votre réparation, notre priorité.",
  },
  en: {
    "nav.home": "Home", "nav.repairs": "Repairs", "nav.how": "How it works",
    "nav.find": "Find a repairer", "nav.pricing": "Pricing", "nav.about": "About",
    "nav.contact": "Contact", "nav.login": "Sign in", "nav.quote": "Get a quote",
    "slogan": "Your repair, our priority.",
  },
} satisfies Record<Locale, Record<string, string>>;

type Key = keyof (typeof dict)["fr"];
const Ctx = createContext<{ locale: Locale; setLocale: (l: Locale) => void }>({ locale: "fr", setLocale: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fr");
  useEffect(() => {
    const saved = localStorage.getItem("rn-locale");
    if (saved === "en" || saved === "fr") setLocaleState(saved);
  }, []);
  const setLocale = (l: Locale) => { setLocaleState(l); localStorage.setItem("rn-locale", l); document.documentElement.lang = l; };
  return <Ctx.Provider value={{ locale, setLocale }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const { locale, setLocale } = useContext(Ctx);
  return { locale, setLocale, t: (k: Key) => dict[locale][k] ?? dict.fr[k] };
}
