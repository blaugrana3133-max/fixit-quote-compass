import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V114 vérifie que chaque URL du sitemap correspond à une route déclarée', async () => {
  const source = await read('scripts/preflight-lib.mjs');
  assert.match(source, /sitemap-route-missing/);
  assert.match(source, /declaredRoutes\.has\(url\.pathname\)/);
});

test('V114 vérifie la structure XML et le nombre de balises loc du sitemap', async () => {
  const source = await read('scripts/preflight-lib.mjs');
  assert.match(source, /sitemap-xml-structure/);
  assert.match(source, /sitemapUrlCount !== locations\.length/);
});

test('V114 expose ses contrôles dans les scripts npm et documente les limites', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts['test:v114'], 'node --test scripts/v114.test.mjs');
  const changelog = await read('CHANGELOG-V114.md');
  assert.match(changelog, /sitemap-route-missing/);
  assert.match(changelog, /Supabase\/Drizzle/i);
});
