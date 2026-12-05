import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V116 centralise les intervalles visibles et conserve un callback à jour', async () => {
  const hook = await read('src/hooks/use-visible-interval.ts');
  assert.match(hook, /useRef\(callback\)/);
  assert.match(hook, /document\.visibilityState === 'visible'/);
  assert.match(hook, /document\.visibilityState === 'hidden'/);
  assert.match(hook, /callbackRef\.current\(\)/);
  assert.match(hook, /removeEventListener\('visibilitychange'/);
  assert.match(hook, /clearInterval/);
});

test('V116 suspend le rafraîchissement du chronomètre et du tableau SLA en arrière-plan', async () => {
  const tracker = await read('src/components/site/InterventionTimeTracker.tsx');
  const sla = await read('src/components/site/InterventionSlaDashboard.tsx');
  assert.match(tracker, /useVisibleInterval\(\(\) => setNow\(Date\.now\(\)\), active \? 1000 : null\)/);
  assert.match(sla, /useVisibleInterval\(\(\) => setNow\(Date\.now\(\)\), 60_000\)/);
  assert.doesNotMatch(tracker, /setInterval\(/);
  assert.doesNotMatch(sla, /setInterval\(/);
});

test('V116 neutralise les cellules CSV pouvant être interprétées comme formules', async () => {
  const source = await read('src/lib/time-tracking.ts');
  assert.match(source, /neutralizeFormula/);
  assert.match(source, /\[=\+\\-@\]/);
  assert.match(source, /neutralizeFormula\(value\)/);
});

test('V116 laisse au navigateur le temps de démarrer le téléchargement CSV', async () => {
  const source = await read('src/components/site/InterventionTimeTracker.tsx');
  assert.match(source, /setTimeout\(\(\) => URL\.revokeObjectURL\(url\), 1000\)/);
});

test('V116 ne modifie pas le périmètre Academy', async () => {
  const academy = await read('src/components/site/RepairAcademy.tsx');
  assert.match(academy, /RepairNow Academy/);
  assert.match(academy, /function normalizeProgress/);
});
