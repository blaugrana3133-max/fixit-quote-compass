import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildRobots, buildSitemap, resolveSiteOrigin, SEO_ROUTES } from './generate-seo-assets.mjs';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V132 construit le sitemap pour le domaine réellement configuré', () => {
  const origin = resolveSiteOrigin('https://www.repairnow.fr/');
  const sitemap = buildSitemap(origin, '2026-12-05');
  assert.match(sitemap, /https:\/\/www\.repairnow\.fr\//);
  assert.equal([...sitemap.matchAll(/<loc>/g)].length, SEO_ROUTES.length);
  assert.doesNotMatch(sitemap, /connexion|reprendre-devis|paiement-confirme|_authenticated/);
});

test('V132 refuse une URL publique invalide ou non sécurisée', () => {
  assert.throws(() => resolveSiteOrigin('not-a-url'), /URL absolue valide/);
  assert.throws(() => resolveSiteOrigin('http://repairnow.fr'), /HTTPS/);
  assert.throws(() => resolveSiteOrigin('https://repairnow.fr/sous-chemin'), /uniquement l’origine/);
  assert.equal(resolveSiteOrigin('http://localhost:3000'), 'http://localhost:3000');
});

test('V132 aligne robots.txt sur le même domaine que le sitemap', () => {
  const robots = buildRobots('https://www.repairnow.fr');
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Sitemap: https:\/\/www\.repairnow\.fr\/sitemap\.xml/);
});

test('V132 conserve une URL canonique sur chaque page indexable du sitemap', async () => {
  for (const { path } of SEO_ROUTES) {
    const routeFile = path === '/' ? 'src/routes/index.tsx' : `src/routes/${path.slice(1)}.tsx`;
    const source = await read(routeFile);
    assert.match(source, /rel:\s*["']canonical["']/,
      `canonical manquante sur ${path}`);
    assert.doesNotMatch(source, /name:\s*["']robots["'],\s*content:\s*["']noindex/,
      `${path} ne doit pas être noindex dans le sitemap`);
  }
});

test('V132 génère des URL absolues uniques et un lastmod valide', () => {
  const sitemap = buildSitemap('https://repairnow.example', '2026-12-05');
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.every((url) => url.startsWith('https://')));
  assert.equal([...sitemap.matchAll(/<lastmod>2026-12-05<\/lastmod>/g)].length, SEO_ROUTES.length);
});
