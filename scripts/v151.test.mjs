import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import ts from '/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const compile = async (path) => {
  const source = await read(path);
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
};

test('V151 builds accurate breadcrumb structured data from public route paths', async () => {
  const compiled = await compile('src/lib/seo-structured-data.ts');
  const sandbox = { exports: {}, require: (id) => id === '@/lib/site-url' ? { siteUrl: (path = '/') => `https://example.test${path}` } : {} };
  vm.runInNewContext(compiled, sandbox);
  const data = sandbox.exports.breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: 'Tarifs', path: '/tarifs' }]);
  assert.equal(data['@type'], 'BreadcrumbList');
  assert.equal(data.itemListElement[1].item, 'https://example.test/tarifs');
  assert.equal(data.itemListElement[1].position, 2);
});

test('V151 describes RepairNow as a remote platform and not as the physical repairer', async () => {
  const compiled = await compile('src/lib/seo-structured-data.ts');
  const sandbox = { exports: {}, require: (id) => id === '@/lib/site-url' ? { siteUrl: (path = '/') => `https://example.test${path}` } : {} };
  vm.runInNewContext(compiled, sandbox);
  const service = sandbox.exports.repairPlatformServiceJsonLd();
  assert.equal(service['@type'], 'Service');
  assert.match(service.description, /réparateurs partenaires/);
  assert.match(service.description, /examen physique/);
  assert.equal(service.availableChannel.serviceUrl, 'https://example.test/devis');
});

test('V151 adds breadcrumb metadata to key public conversion pages', async () => {
  for (const route of ['comment-ca-marche', 'tarifs', 'devis', 'contact', 'a-propos']) {
    const source = await read(`src/routes/${route}.tsx`);
    assert.match(source, /breadcrumbJsonLd/);
    assert.match(source, /application\/ld\+json/);
  }
});

test('V151 improves local directory guidance without fabricating city landing pages', async () => {
  const source = await read('src/routes/trouver-un-reparateur.tsx');
  assert.match(source, /commune ou un code postal/);
  assert.match(source, /professionnels actuellement référencés/);
  assert.doesNotMatch(source, /\bParis\b|\bLyon\b|\bMarseille\b/);
});

test('V151 adds the service graph to the homepage without changing the existing brand identity', async () => {
  const source = await read('src/routes/index.tsx');
  assert.match(source, /repairPlatformServiceJsonLd/);
  assert.match(source, /repairnow-logo\.webp/);
  const packageJson = JSON.parse(await read('package.json'));
  assert.equal(packageJson.scripts['test:v151'], 'node --test scripts/v151.test.mjs');
});
