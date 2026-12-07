import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/components/site/OperationalAnomalyCenter.tsx', import.meta.url), 'utf8');
const report = await readFile(new URL('../src/lib/operational-report.ts', import.meta.url), 'utf8');
const route = await readFile(new URL('../src/routes/_authenticated/admin-professionnels.tsx', import.meta.url), 'utf8');

test('V161 adds a user-triggered copy action for the currently filtered alerts', () => {
  assert.match(ui, /Copier le rapport/);
  assert.match(ui, /buildOperationalReport\(visible\)/);
  assert.match(ui, /navigator\.clipboard\?\.writeText/);
  assert.match(ui, /role="status"/);
});
test('V161 report includes alert counts, details and recommended next steps', () => {
  for (const phrase of ['Alertes affichées', 'Priorité élevée', 'DÉTAIL DES ALERTES', 'Prochaine étape proposée']) assert.ok(report.includes(phrase));
  for (const code of ['stale_assigned', 'stale_accepted', 'stale_progress', 'status_churn', 'partner_backlog']) assert.ok(report.includes(code));
});
test('V161 keeps the report presentation-only and preserves existing admin integration', () => {
  assert.match(route, /OperationalAnomalyCenter/);
  assert.doesNotMatch(report, /supabase|\.from\(|\.rpc\(|stripe/i);
  assert.match(report, /aucune action automatique n’est déclenchée/);
});
