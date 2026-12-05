import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('les URL SEO publiques sont centralisées et configurables', () => {
  const helper = read('src/lib/site-url.ts');
  assert.match(helper, /import\.meta\.env\.VITE_SITE_URL/);
  assert.match(helper, /export function siteUrl/);
  const routesDir = new URL('../src/routes/', import.meta.url);
  const routeFiles = readdirSync(routesDir).filter((name) => /\.tsx?$/.test(name));
  const hardcoded = routeFiles.filter((name) => /fixfinder-repair-network\.lovable\.app/.test(readFileSync(join(routesDir.pathname, name), 'utf8')));
  assert.deepEqual(hardcoded, []);
});

test('la configuration de préproduction exige une origine publique cohérente en production', () => {
  const preflight = read('scripts/preflight-lib.mjs');
  const example = read('.env.example');
  assert.match(preflight, /'VITE_SITE_URL'/);
  assert.match(preflight, /site-url-mismatch/);
  assert.match(example, /VITE_SITE_URL=https:\/\/votre-domaine\.fr/);
});
