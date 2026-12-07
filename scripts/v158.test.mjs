import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from '/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js';
const source = readFileSync(new URL('../src/lib/quality-message-sync.ts', import.meta.url), 'utf8');
const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const z = { string: () => ({ uuid: () => ({}), max: () => ({}) }), literal: () => ({}), enum: () => ({}), object: () => ({ parse: value => value }) };
// Exercise the pure prefix/parser helpers without depending on the runtime Zod package.
const sandbox = { exports: {}, Date, JSON, require: () => ({ z }) };
vm.runInNewContext(js, sandbox);
const { QUALITY_PARTNER_PREFIX, QUALITY_ADMIN_PREFIX, parsePartnerQualityMessage, parseQualityAdminDecision, createQualityAdminMessage } = sandbox.exports;
const admin = readFileSync(new URL('../src/components/site/LiveQualitySyncPanel.tsx', import.meta.url), 'utf8');
const partner = readFileSync(new URL('../src/components/site/PartnerQualitySubmission.tsx', import.meta.url), 'utf8');
const center = readFileSync(new URL('../src/components/site/RemoteRepairQualityCenter.tsx', import.meta.url), 'utf8');
const route = readFileSync(new URL('../src/routes/_authenticated/admin-professionnels.tsx', import.meta.url), 'utf8');

test('V158 détecte automatiquement les messages de dossier qualité partenaire', () => {
  const payload = { version: 1, reviews: [{ interventionId: '00000000-0000-4000-8000-000000000001' }] };
  assert.equal(QUALITY_PARTNER_PREFIX, 'REPAIRNOW_QC_V157\n');
  assert.deepEqual(parsePartnerQualityMessage(`${QUALITY_PARTNER_PREFIX}${JSON.stringify(payload)}`), payload);
  assert.equal(parsePartnerQualityMessage('message normal'), null);
});
test('V158 encode les décisions administratives dans la conversation existante', () => {
  const interventionId = '00000000-0000-4000-8000-000000000001';
  const message = createQualityAdminMessage({ interventionId, status: 'correction_requested', note: 'Photo après réparation manquante' });
  assert.ok(message.startsWith(QUALITY_ADMIN_PREFIX));
  const parsed = parseQualityAdminDecision(message);
  assert.equal(parsed.status, 'correction_requested');
  assert.equal(parsed.interventionId, interventionId);
  assert.equal(parsed.note, 'Photo après réparation manquante');
});
test('V158 ajoute une actualisation administrative automatique toutes les 20 secondes', () => {
  assert.match(admin, /adminConversationInbox/);
  assert.match(admin, /setInterval/);
  assert.match(admin, /20000/);
  assert.match(admin, /REPAIRNOW_QC_ADMIN_V158|createQualityAdminMessage/);
});
test('V158 fusionne automatiquement les dossiers entrants dans le centre qualité existant', () => {
  assert.match(admin, /QUALITY_REVIEW_STORAGE_KEY/);
  assert.match(admin, /updateQualityReview/);
  assert.match(admin, /repairnow-quality-sync/);
  assert.match(center, /repairnow-quality-sync/);
});
test('V158 renvoie les décisions à l’espace partenaire via la messagerie sécurisée', () => {
  assert.match(partner, /getInterventionMessages/);
  assert.match(partner, /parseQualityAdminDecision/);
  assert.match(partner, /setInterval/);
  assert.match(partner, /20000/);
});
test('V158 reste monté dans la page d’administration sans nouvelle table ni migration', () => {
  assert.match(route, /<LiveQualitySyncPanel\s*\/>/);
  assert.match(admin, /sendAdminConversationMessage/);
  assert.doesNotMatch(admin, /supabase\.from\(['"][^'"]+['"]\)\.insert/);
});
