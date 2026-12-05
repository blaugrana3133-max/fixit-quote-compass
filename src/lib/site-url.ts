/**
 * Origine publique utilisée par les métadonnées SEO et les données structurées.
 * VITE_SITE_URL est une URL publique (jamais un secret) définie au moment du build.
 * Le domaine Lovable reste un secours de préproduction tant que le domaine définitif
 * n'a pas été configuré.
 */
const configuredOrigin = import.meta.env.VITE_SITE_URL?.trim();
const fallbackOrigin = "https://fixfinder-repair-network.lovable.app";

export const SITE_ORIGIN = (configuredOrigin || fallbackOrigin).replace(/\/+$/, "");

export function siteUrl(path = "/"): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_ORIGIN}${normalizedPath}`;
}
