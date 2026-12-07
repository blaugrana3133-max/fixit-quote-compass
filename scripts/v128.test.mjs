import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const root = fileURLToPath(new URL('..', import.meta.url));
function runModule(code) {
  return execFileSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', code], { cwd: root, encoding: 'utf8' }).trim();
}

test('V128 reconnaît uniquement les mêmes chemins de photos, dans le même ordre', () => {
  const result = JSON.parse(runModule(`import { areRepairRequestPhotoPathsEqual as same } from './src/lib/repair-request-rules.ts'; const a=['requests/a/one.jpg','requests/a/two.png']; console.log(JSON.stringify([same(a,a),same(a,[...a].reverse()),same(a,['requests/a/one.jpg']),same(null,[]),same('not-an-array',[])]));`));
  assert.deepEqual(result, [true, false, false, false, false]);
});

test('V128 recherche un doublon exact récent avant de créer une nouvelle demande', async () => {
  const source = await read('src/lib/repair-requests.functions.ts');
  const handler = source.slice(source.indexOf('.handler(async ({ data }) =>'));
  assert.match(handler, /10 \* 60 \* 1000/);
  for (const field of ['category', 'brand', 'model', 'issue', 'description', 'full_name', 'email', 'city', 'postal_code']) {
    assert.ok(handler.includes(`.eq("${field}"`), `missing duplicate filter for ${field}`);
  }
  assert.match(handler, /\.gte\("created_at", duplicateSince\)/);
  assert.match(handler, /areRepairRequestPhotoPathsEqual\(candidate\.photo_paths, data\.photoPaths\)/);
  assert.ok(handler.indexOf('if (duplicate)') < handler.indexOf('.insert({'));
  assert.match(handler, /return \{ id: duplicate\.id \}/);
});

test('V128 garde la création disponible si la recherche de doublon échoue', async () => {
  const source = await read('src/lib/repair-requests.functions.ts');
  assert.match(source, /if \(duplicateLookupError\)[\s\S]*?console\.warn\("repair_request duplicate lookup unavailable"/);
  assert.match(source, /\.insert\(\{/);
  assert.match(source, /repair_request insert failed/);
});

test('V128 conserve la validation serveur des photos, les champs et le consentement', async () => {
  const source = await read('src/lib/repair-requests.functions.ts');
  assert.match(source, /getPhotoValidationError\(mime, file\.size/);
  assert.match(source, /MAX_PHOTO_BYTES/);
  assert.match(source, /consent: z\.literal\(true\)/);
  assert.match(source, /photoPaths: z\.array/);
});

test('V128 ne modifie ni migrations, ni intégrations, ni identité visuelle', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts['test:v128'], 'node --test scripts/v128.test.mjs');
  const changelog = await read('CHANGELOG-V128.md');
  assert.match(changelog, /Aucune migration/);
  assert.match(changelog, /Supabase et Stripe ne sont pas reconfigurés/);
  assert.match(changelog, /logo, des styles ou de l'identité visuelle/);
});
