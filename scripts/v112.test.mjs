import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = async (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V112 vérifie que les quatre pages juridiques existent dans le projet', async () => {
  const preflight = await source('scripts/preflight-lib.mjs');
  for (const page of ['mentions-legales', 'confidentialite', 'cgu', 'cookies']) {
    assert.ok(preflight.includes(`src/routes/${page}.tsx`), `Le contrôle doit inclure ${page}`);
  }
  assert.match(preflight, /legal-file-missing/);
});

test('V112 protège le référencement contre un blocage global dans robots.txt', async () => {
  const preflight = await source('scripts/preflight-lib.mjs');
  assert.match(preflight, /robots-blocks-site/);
  assert.ok(preflight.includes('Disallow:'), 'Le contrôle doit analyser la directive Disallow');
});

test('V112 garde les contrôles de production stricts pour les documents juridiques absents', async () => {
  const preflight = await source('scripts/preflight-lib.mjs');
  assert.match(preflight, /add\(production \? 'error' : 'warning', 'legal-file-missing'/);
});
