import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('la page Formation ne crée pas de second élément main imbriqué', async () => {
  const source = await read('src/routes/formation.tsx');
  assert.doesNotMatch(source, /<main\b/i);
  assert.match(source, /<div className="container mx-auto max-w-6xl/);
});

test('la page Formation possède une URL canonique et des métadonnées de partage', async () => {
  const source = await read('src/routes/formation.tsx');
  assert.match(source, /siteUrl\("\/formation"\)/);
  assert.match(source, /property: "og:title"/);
  assert.match(source, /property: "og:description"/);
  assert.match(source, /name: "twitter:card"/);
});

test('la route Formation est déclarée et présente dans le sitemap public', async () => {
  const routeTree = await read('src/routeTree.gen.ts');
  const sitemap = await read('public/sitemap.xml');
  assert.match(routeTree, /path: '\/formation'/);
  assert.match(sitemap, /<loc>https:\/\/fixfinder-repair-network\.lovable\.app\/formation<\/loc>/);
});

test('les pages privées et le parcours de reprise ne sont pas ajoutés au sitemap', async () => {
  const sitemap = await read('public/sitemap.xml');
  for (const path of ['/espace-reparateur', '/mes-devis', '/admin-demandes', '/reprendre-devis']) {
    assert.ok(!sitemap.includes(path), `${path} ne doit pas être indexée`);
  }
});
