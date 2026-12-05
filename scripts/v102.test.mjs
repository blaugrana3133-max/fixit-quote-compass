import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V102 adds a client-facing activity feed to the authenticated client workspace', () => {
  const workspace = read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(workspace, /ClientActivityNotifications/);
  assert.match(workspace, /quotes=\{data\.clientQuotes\}/);
  assert.match(workspace, /interventions=\{data\.clientInterventions\}/);
});

test('V102 surfaces received quotes with their amount and creation date', () => {
  const component = read('src/components/site/ClientActivityNotifications.tsx');
  assert.match(component, /Nouveau devis reçu/);
  assert.match(component, /quote\.amount_cents/);
  assert.match(component, /quote\.created_at/);
});

test('V102 surfaces repair progress and completion events only for the signed-in client interventions', () => {
  const component = read('src/components/site/ClientActivityNotifications.tsx');
  assert.match(component, /const interventionIds = new Set/);
  assert.match(component, /interventionIds\.has\(event\.intervention_id\)/);
  assert.match(component, /Intervention terminée/);
  assert.match(component, /statusCopy\[event\.status\]/);
});

test('V102 sorts newest events first, limits the feed and states the delivery limitation honestly', () => {
  const component = read('src/components/site/ClientActivityNotifications.tsx');
  assert.match(component, /sort\(\(a, b\) => new Date\(b\.at\)/);
  assert.match(component, /slice\(0, 12\)/);
  assert.match(component, /ne remplace pas les e-mails, SMS ou notifications push/);
});
