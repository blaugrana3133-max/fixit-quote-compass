import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/lib/operational-anomalies.ts', import.meta.url), 'utf8');
const route = await readFile(new URL('../src/routes/_authenticated/admin-professionnels.tsx', import.meta.url), 'utf8');

test('V159 alert engine uses only existing intervention, history and profile data', () => {
  assert.match(source, /interventions: AnomalyIntervention\[\]/);
  assert.match(source, /history: AnomalyHistory\[\]/);
  assert.match(source, /profiles: AnomalyProfile\[\]/);
  assert.doesNotMatch(source, /supabase|\.from\(|\.rpc\(/i);
});
test('V159 includes transparent thresholds for all active statuses', () => {
  assert.match(source, /assigned: 24/);
  assert.match(source, /accepted: 48/);
  assert.match(source, /in_progress: 72/);
  assert.match(source, /14 \* 24 \* HOUR/);
  assert.match(source, /rows.length < 3/);
});
test('V159 marks high severity only at twice the status threshold or backlog threshold', () => {
  assert.match(source, /ageHours >= threshold \* 2/);
  assert.match(source, /ageHours >= 7 \* 24/);
});
test('V159 dashboard is mounted in professional administration', () => {
  assert.match(route, /OperationalAnomalyCenter/);
  assert.match(route, /history=\{data\.history\}/);
});
test('V159 dashboard exposes severity filtering and human-review disclaimer', async () => {
  const ui = await readFile(new URL('../src/components/site/OperationalAnomalyCenter.tsx', import.meta.url), 'utf8');
  assert.match(ui, /Priorité élevée/);
  assert.match(ui, /À surveiller/);
  assert.match(ui, /vérification humaine/);
});
test('V159 adds no database migration or payment server function', async () => {
  const fs = await import('node:fs/promises');
  const migrationDir = new URL('../supabase/migrations/', import.meta.url);
  const files = await fs.readdir(migrationDir).catch(() => []);
  assert.equal(files.some(name => /v159|159.*operational/i.test(name)), false);
  const lib = await fs.readdir(new URL('../src/lib/', import.meta.url));
  assert.equal(lib.some(name => /v159.*payment|payment.*v159/i.test(name)), false);
});
