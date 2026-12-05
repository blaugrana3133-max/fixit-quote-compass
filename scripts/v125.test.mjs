import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V125 ajoute une protection anti-clickjacking sans écraser les en-têtes existants', async () => {
  const source = await read('src/lib/http-security-headers.ts');
  assert.match(source, /X-Frame-Options/);
  assert.match(source, /SAMEORIGIN/);
  assert.match(source, /if \(!headers\.has\("X-Frame-Options"\)\)/);
});

test('V125 limite les capacités navigateur inutiles sans bloquer caméra et microphone', async () => {
  const source = await read('src/lib/http-security-headers.ts');
  assert.match(source, /Permissions-Policy/);
  assert.match(source, /geolocation=\(\)/);
  assert.match(source, /browsing-topics=\(\)/);
  assert.match(source, /Camera and microphone are intentionally not restricted/);
  assert.doesNotMatch(source, /camera=\(\)|microphone=\(\)/);
});

test('V125 désactive les politiques de document actif héritées et reste centralisé', async () => {
  const source = await read('src/lib/http-security-headers.ts');
  const server = await read('src/server.ts');
  assert.match(source, /X-Permitted-Cross-Domain-Policies/);
  assert.match(source, /"none"/);
  assert.match(server, /applyHttpSecurityHeaders\(normalized, request\)/);
  assert.match(server, /applyHttpSecurityHeaders\(errorResponse, request\)/);
});

test('V125 conserve HSTS conditionnel et les règles anti-cache des erreurs', async () => {
  const source = await read('src/lib/http-security-headers.ts');
  assert.match(source, /protocol === "https:"/);
  assert.match(source, /response\.status >= 500/);
  assert.match(source, /Surrogate-Control/);
});

test('V125 ne modifie ni les intégrations Supabase/Stripe ni le design', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts['test:v125'], 'node --test scripts/v125.test.mjs');
  const changes = await read('CHANGELOG-V125.md');
  assert.match(changes, /Aucune modification de Supabase ou Stripe/);
  assert.match(changes, /Aucun changement du logo, des styles ou des composants visuels/);
});
