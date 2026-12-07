import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/components/site/OperationalAnomalyCenter.tsx', import.meta.url), 'utf8');
const anomaly = await readFile(new URL('../src/lib/operational-anomalies.ts', import.meta.url), 'utf8');
const route = await readFile(new URL('../src/routes/_authenticated/admin-professionnels.tsx', import.meta.url), 'utf8');

test('V160 presents an operational action plan without automatic execution', () => {
  assert.match(ui, /Plan d’action recommandé/);
  assert.match(ui, /aucune action n’est exécutée automatiquement/);
  assert.match(ui, /Prochaine étape/);
});
test('V160 provides a distinct human-reviewed recommendation for each alert category', () => {
  for (const code of ['stale_assigned', 'stale_accepted', 'stale_progress', 'status_churn', 'partner_backlog']) {
    assert.match(ui, new RegExp(`case '${code}'`));
  }
});
test('V160 retains the V159 alert engine and existing admin integration', () => {
  assert.match(anomaly, /detectOperationalAnomalies/);
  assert.match(route, /OperationalAnomalyCenter/);
  assert.match(route, /history=\{data\.history\}/);
});
test('V160 recommendations remain presentation-only and do not add database or payment calls', () => {
  assert.doesNotMatch(ui, /supabase|\.from\(|\.rpc\(|stripe/i);
});
