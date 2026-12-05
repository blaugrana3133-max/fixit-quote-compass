import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V121 détecte les devis envoyés proches de leur expiration et les devis expirés', async () => {
  const rules = await read('src/lib/automation-rules.ts');
  assert.match(rules, /buildQuoteFollowUpQueue/);
  assert.match(rules, /quote\.status !== 'sent'/);
  assert.match(rules, /hoursRemaining <= windowHours/);
  assert.match(rules, /kind: 'expired'/);
  assert.match(rules, /invalidDates/);
});

test('V121 prépare des messages de suivi contextualisés sans envoyer de message', async () => {
  const rules = await read('src/lib/automation-rules.ts');
  const dashboard = await read('src/components/site/InterventionSlaDashboard.tsx');
  assert.match(rules, /quoteFollowUpSubject/);
  assert.match(rules, /quoteFollowUpBody/);
  assert.match(dashboard, /window\.location\.href = `mailto:/);
  assert.match(dashboard, /Détection des devis envoyés arrivant à expiration sous 48 h/);
  assert.match(dashboard, /brouillon non envoyé/);
});

test('V121 ne relance pas les devis expirés et ne modifie aucun statut ni paiement', async () => {
  const dashboard = await read('src/components/site/InterventionSlaDashboard.tsx');
  assert.match(dashboard, /item\.kind === 'expires_soon'/);
  assert.match(dashboard, /Devis expiré · renouvellement à examiner/);
  assert.match(dashboard, /aucun statut ni paiement n’est modifié/);
  assert.doesNotMatch(dashboard, /updateQuote|sendAutomaticEmail|chargePayment/);
});

test('V121 alimente le moteur avec les devis déjà limités à l’espace du réparateur', async () => {
  const workspace = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(workspace, /<InterventionSlaDashboard[\s\S]*?quotes=\{quotes\}/);
  assert.match(workspace, /data\.quotes\.filter\(quote => interventionIds\.has\(quote\.intervention_id\)\)/);
});
