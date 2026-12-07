import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from '/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js';
const source = readFileSync(new URL('../src/lib/quality-review-management.ts', import.meta.url), 'utf8');
const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const sandbox = { exports: {}, Date, Math, JSON, Number, String, Array };
vm.runInNewContext(js, sandbox);
const { QUALITY_REVIEW_CHECKS, assessQualityReview, parseQualityReviewStore } = sandbox.exports;

const component = readFileSync(new URL('../src/components/site/PartnerQualitySubmission.tsx', import.meta.url), 'utf8');
const workspace = readFileSync(new URL('../src/components/site/ProfessionalWorkspace.tsx', import.meta.url), 'utf8');
const rpc = readFileSync(new URL('../src/lib/remote-portal.functions.ts', import.meta.url), 'utf8');

test('V157 utilise la liste de contrôle qualité existante complète', () => {
  assert.equal(QUALITY_REVIEW_CHECKS.length, 16);
  assert.match(component, /QUALITY_REVIEW_CHECKS\.map/);
});
test('V157 transmet un dossier au format importable par le centre administratif V156', () => {
  assert.match(component, /JSON\.stringify\(\{ version: 1, reviews: \[review\] \}\)/);
  const review = { id: 'qc-test', interventionId: '00000000-0000-4000-8000-000000000001', requestId: '00000000-0000-4000-8000-000000000002', partnerId: '00000000-0000-4000-8000-000000000003', partnerName: 'Atelier', device: 'Téléphone', status: 'under_review', beforeEvidence: 'Constat initial documenté', afterEvidence: 'Tests après réparation documentés', checks: Object.fromEntries(QUALITY_REVIEW_CHECKS.map(c => [c.id, 'pass'])), notes: 'Dossier transmis', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), events: [] };
  const imported = parseQualityReviewStore(JSON.stringify({ version: 1, reviews: [review] }));
  assert.equal(imported.reviews.length, 1);
  assert.equal(imported.reviews[0].status, 'under_review');
  assert.equal(assessQualityReview(imported.reviews[0]).ready, true);
});
test('V157 envoie via la messagerie sécurisée existante, sans table ni migration', () => {
  assert.match(component, /sendInterventionMessage/);
  assert.match(component, /REPAIRNOW_QC_V157/);
  assert.match(rpc, /repairnow_send_message/);
  assert.match(rpc, /p_user: context\.userId/);
});
test('V157 est monté uniquement dans les interventions partenaires actives et vérifiées', () => {
  assert.match(workspace, /data\.profile\?\.verified&&\['assigned','accepted','in_progress'\]/);
  assert.match(workspace, /<PartnerQualitySubmission/);
});
test('V157 limite les messages au plafond de 4000 caractères du RPC', () => {
  assert.match(component, /message\.length > 4000/);
  assert.match(component, /message\.length\}\/4000/);
});

test('le centre administratif peut actualiser un dossier existant avec une nouvelle soumission partenaire', () => {
  const admin = readFileSync(new URL('../src/components/site/RemoteRepairQualityCenter.tsx', import.meta.url), 'utf8');
  assert.match(admin, /byIntervention\.set\(review\.interventionId,review\)/);
  assert.match(admin, /importé\(s\) ou actualisé\(s\)/);
});
