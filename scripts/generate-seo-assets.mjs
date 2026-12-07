import { writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SEO_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/reparations', changefreq: 'monthly', priority: '0.9' },
  { path: '/comment-ca-marche', changefreq: 'monthly', priority: '0.8' },
  { path: '/devis', changefreq: 'monthly', priority: '0.8' },
  { path: '/trouver-un-reparateur', changefreq: 'weekly', priority: '0.85' },
  { path: '/tarifs', changefreq: 'monthly', priority: '0.8' },
  { path: '/a-propos', changefreq: 'yearly', priority: '0.5' },
  { path: '/contact', changefreq: 'yearly', priority: '0.5' },
  { path: '/formation', changefreq: 'monthly', priority: '0.7' },
];

const FALLBACK_ORIGIN = 'https://fixfinder-repair-network.lovable.app';

export function resolveSiteOrigin(value = process.env.VITE_SITE_URL) {
  const raw = (value || FALLBACK_ORIGIN).trim().replace(/\/+$/, '');
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error('VITE_SITE_URL doit être une URL absolue valide.');
  }
  const localHost = ['localhost', '127.0.0.1'].includes(parsed.hostname);
  if (!['https:', ...(localHost ? ['http:'] : [])].includes(parsed.protocol)) {
    throw new Error('VITE_SITE_URL doit utiliser HTTPS (sauf en développement local).');
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== '/') {
    throw new Error('VITE_SITE_URL doit contenir uniquement l’origine, sans identifiants, chemin, paramètres ni fragment.');
  }
  return parsed.origin;
}

const xmlEscape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');

export function buildSitemap(origin, lastmod = new Date().toISOString().slice(0, 10)) {
  const entries = SEO_ROUTES.map(({ path, changefreq, priority }) =>
    `  <url><loc>${xmlEscape(`${origin}${path}`)}</loc><lastmod>${lastmod}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}

export function buildRobots(origin) {
  return `User-agent: *\nAllow: /\n\n# Les pages privées déclarent noindex dans leurs métadonnées.\n# robots.txt ne remplace jamais les contrôles d’accès de l’application.\nSitemap: ${origin}/sitemap.xml\n`;
}

async function main() {
  const origin = resolveSiteOrigin();
  await Promise.all([
    writeFile(new URL('../public/sitemap.xml', import.meta.url), buildSitemap(origin)),
    writeFile(new URL('../public/robots.txt', import.meta.url), buildRobots(origin)),
  ]);
  process.stdout.write(`SEO assets generated for ${origin}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(fileURLToPath(new URL(`file://${process.argv[1]}`))).href) {
  await main();
}
