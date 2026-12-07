import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V131 définit des zones tactiles confortables sur petit écran', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /@media \(max-width: 640px\)/);
  assert.match(css, /button, \[role="button"\][\s\S]*?min-height: 44px/);
});

test('V131 évite le zoom automatique iOS sur les champs de formulaire', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\):not\(\[type="range"\]\),[\s\S]*?font-size: 16px/);
});

test('V131 permet de consulter les tableaux et blocs de code étroits par défilement horizontal', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /table \{[\s\S]*?overflow-x: auto/);
  assert.match(css, /pre, \.overflow-x-auto[\s\S]*?overscroll-behavior-inline: contain/);
});

test('V131 adapte les boîtes de dialogue à la hauteur réelle du mobile', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /max-height: calc\(100dvh - 1rem\)/);
  assert.match(css, /overflow-y: auto/);
});

test('V131 prévoit une zone de sécurité pour les barres d’action proches du bord inférieur', async () => {
  const css = await read('src/styles.css');
  assert.match(css, /\.mobile-safe-bottom \{ padding-bottom: max\(1rem, env\(safe-area-inset-bottom\)\)/);
});

test('V131 conserve le thème et les intégrations du projet', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts['test:v131'], 'node --test scripts/v131.test.mjs');
  const css = await read('src/styles.css');
  assert.match(css, /--primary: oklch\(0\.69 0\.225 48\)/);
  assert.match(css, /--gradient-primary:/);
  const { readdir } = await import('node:fs/promises');
  const migrations = await readdir(new URL('../drizzle/migrations/', import.meta.url));
  assert.equal(migrations.some(name => /v131/i.test(name)), false);
});
