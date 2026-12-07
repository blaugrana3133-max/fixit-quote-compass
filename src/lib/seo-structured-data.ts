import { siteUrl } from "@/lib/site-url";

export type BreadcrumbEntry = { name: string; path: string };

/** JSON-LD BreadcrumbList built only from real public routes. */
export function breadcrumbJsonLd(entries: BreadcrumbEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: entries.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: siteUrl(path),
    })),
  };
}

/** RepairNow is a remote platform connecting customers with independent repair partners. */
export function repairPlatformServiceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Orientation et mise en relation pour le diagnostic et la réparation à distance",
    "serviceType": "Préparation de demande de diagnostic et mise en relation avec des réparateurs partenaires",
    "description": "RepairNow aide les particuliers à décrire une panne, à transmettre une demande et à échanger avec des réparateurs partenaires. Certaines situations nécessitent un examen physique de l’appareil.",
    "url": siteUrl("/"),
    "provider": { "@id": siteUrl("/#organization") },
    "availableChannel": {
      "@type": "ServiceChannel",
      "serviceUrl": siteUrl("/devis"),
      "availableLanguage": "fr-FR",
    },
  };
}
