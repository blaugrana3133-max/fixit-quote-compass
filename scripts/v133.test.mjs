import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/routes/reparations.tsx', import.meta.url), 'utf8');

test('V133 exposes quick searches that update the existing category filter accessibly', () => {
  for (const term of ['iPhone', 'PS5', 'Batterie', 'Écran', 'Lave-linge']) {
    assert.ok(source.includes(`"${term}"`), `missing quick search ${term}`);
  }
  assert.match(source, /onClick=\{\(\) => setQuery\(term\)\}/);
  assert.match(source, /aria-pressed=\{/);
  assert.match(source, /onClick=\{\(\) => setQuery\(""\)\}/);
});

test('V133 FAQ structured data is generated from the same data rendered to visitors', () => {
  assert.match(source, /const REPAIR_FAQ = \[/);
  assert.match(source, /"@type": "FAQPage"/);
  assert.match(source, /mainEntity: REPAIR_FAQ\.map/);
  assert.match(source, /\{REPAIR_FAQ\.map\(\(\{ question, answer \}\)/);
  assert.equal((source.match(/\{ question: "/g) ?? []).length, 4);
});

test('V133 keeps category selection connected to the existing quote flow', () => {
  assert.match(source, /to="\/devis" search=\{\{ category: slug \}\}/);
  assert.match(source, /id="repair-category-results"/);
});

test('V133 updates page metadata without inventing local service coverage', () => {
  assert.match(source, /Réparation de vos appareils électroniques/);
  assert.match(source, /demandez un devis gratuit sans engagement/);
  assert.doesNotMatch(source, /Limoges|Paris|Bordeaux|réparateur à proximité immédiate/i);
});
