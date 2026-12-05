import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V115 étend le parcours de formation à huit domaines et 32 leçons', async () => {
  const source = await read('src/components/site/RepairAcademy.tsx');
  for (const id of ['diagnostic', 'measurement', 'battery', 'workflow']) assert.match(source, new RegExp(`id: '${id}'`));
  for (const id of ['g1', 'g2', 'g3', 'g4', 'r1', 'r2', 'r3', 'r4', 'b1', 'b2', 'b3', 'b4', 'q1', 'q2', 'q3', 'q4']) assert.match(source, new RegExp(`id: '${id}'`));
  assert.equal((source.match(/\{ id: '[padgmbqr][1-4]'/g) ?? []).length, 32);
  assert.equal((source.match(/\{ q: '/g) ?? []).length, 24);
  assert.equal((source.match(/\{ title: 'Cas /g) ?? []).length, 8);
  assert.match(source, /modules\.length} matières/);
  assert.match(source, /totalLessons} leçons · \{quiz\.length\} questions · \{cases\.length\} études de cas/);
});

test('V115 enrichit l’examen blanc et les études de cas', async () => {
  const source = await read('src/components/site/RepairAcademy.tsx');
  for (const phrase of ['défaut non reproduit', 'batteries de même tension', 'réinitialisation', 'diagnostic différentiel', 'contrôle final']) assert.ok(source.toLocaleLowerCase('fr').includes(phrase));
  for (const id of ['Cas 5 · Défaut intermittent', 'Cas 6 · Batterie non interchangeable', 'Cas 7 · Données à préserver', 'Cas 8 · Restitution avec réserve']) assert.ok(source.includes(id));
});

test('V115 valide et borne les données de progression locale', async () => {
  const source = await read('src/components/site/RepairAcademy.tsx');
  assert.match(source, /repairnow-academy-v104-progress/);
  assert.match(source, /function normalizeProgress\(value: unknown\)/);
  assert.match(source, /validLessonIds\.has\(id\)/);
  assert.match(source, /Math\.min\(100, Math\.round\(candidate\.bestScore\)\)/);
  assert.match(source, /Math\.min\(1_000_000, Math\.floor\(candidate\.attempts\)\)/);
  assert.match(source, /setProgress\(normalizeProgress\(JSON\.parse\(raw\)\)\)/);
  assert.match(source, /new Set\(curriculumIds\)/);
});

test('V115 expose son test dans npm et documente les limites pédagogiques', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts['test:v115'], 'node --test scripts/v115.test.mjs');
  const source = await read('src/components/site/RepairAcademy.tsx');
  assert.match(source, /pas une certification professionnelle/);
  assert.match(source, /aucun diplôme délivré/);
});


test('V115 diffère le téléchargement et le montage des six outils de formation', async () => {
  const source = await read('src/routes/formation.tsx');
  assert.match(source, /const RepairAcademy = lazy\(/);
  assert.match(source, /function DeferredToolPanel/);
  assert.match(source, /\{open && <div id=\{`\$\{id\}-content`\}/);
  assert.match(source, /<Suspense fallback=/);
  for (const id of ['fondamentaux-scientifiques', 'academie-repairnow', 'laboratoire-electronique', 'simulateur-diagnostic', 'assistant-reparation', 'base-connaissances']) assert.ok(source.includes(`id="${id}"`));
});
