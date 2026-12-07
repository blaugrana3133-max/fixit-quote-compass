import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workspace = await readFile(new URL('../src/components/site/ProfessionalWorkspace.tsx', import.meta.url), 'utf8');
const route = await readFile(new URL('../src/routes/_authenticated/mes-devis.tsx', import.meta.url), 'utf8');
const functions = await readFile(new URL('../src/lib/professional.functions.ts', import.meta.url), 'utf8');

test('V163 provides a consolidated customer overview from existing account data', () => {
  for (const phrase of ['Mon tableau de bord', 'Demandes', 'Réparations actives', 'Devis à examiner', 'Paiements confirmés']) assert.ok(workspace.includes(phrase));
  assert.match(workspace, /clientRequestSummary\.total/);
  assert.match(workspace, /clientActiveInterventions/);
  assert.match(workspace, /clientQuoteSummary\.awaitingResponse/);
  assert.match(workspace, /clientQuoteSummary\.paid/);
});

test('V163 offers actionable prioritization and working section shortcuts', () => {
  for (const id of ['client-requests', 'client-interventions', 'client-quotes']) assert.ok(workspace.includes(id));
  for (const phrase of ['Un paiement est à finaliser', 'Un devis attend votre réponse', 'Votre réparation avance', 'Tout est à jour']) assert.ok(workspace.includes(phrase));
  assert.match(workspace, /href=\{clientDashboardAction\.href\}/);
});

test('V163 reuses the authenticated customer workspace and existing payment status source', () => {
  assert.match(route, /ProfessionalWorkspace client/);
  assert.match(functions, /repairnow_client_payment_status/);
  assert.match(functions, /clientQuotes:/);
  assert.doesNotMatch(workspace.slice(workspace.indexOf('Mon tableau de bord'), workspace.indexOf('Mes demandes de réparation')), /supabase|\.from\(|\.rpc\(|stripe/i);
});
