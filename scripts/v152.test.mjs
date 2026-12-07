import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from '/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js';

const source = fs.readFileSync(new URL('../src/lib/partner-quality.ts', import.meta.url), 'utf8');
const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const sandbox = { exports: {}, TextEncoder, Date, JSON, Set, Object, Array, Number, Math, String, RegExp };
vm.runInNewContext(js, sandbox);
const rules = sandbox.exports;

test('profil incomplet et partenaire non vérifié déclenchent des alertes', () => {
  const result = rules.assessPartnerQuality({ company: 'Atelier', verified: false, specialties: [] }, undefined, new Date('2026-12-05T12:00:00Z'));
  assert.equal(result.level, 'critical');
  assert.ok(result.missingProfileFields.includes('email'));
  assert.ok(result.alerts.some(item => item.includes('non vérifié')));
});

test('quatre documents vérifiés et profil complet donnent un état complet', () => {
  const profile = { company: 'Atelier', city: 'Limoges', postal_code: '87000', phone: '0600000000', email: 'a@example.fr', specialties: ['Téléphone'], description: 'Réparation électronique et diagnostic à distance pour appareils mobiles.', verified: true };
  const documents = Object.fromEntries(rules.PARTNER_DOCUMENT_TYPES.map(type => [type, { status: 'verified', expiresAt: null, updatedAt: '2026-12-01' }]));
  const result = rules.assessPartnerQuality(profile, { documents, note: '', updatedAt: '' }, new Date('2026-12-05T12:00:00Z'));
  assert.equal(result.level, 'complete');
  assert.equal(result.verifiedDocuments, 4);
});

test('un document expiré est prioritaire même s’il est marqué vérifié', () => {
  const profile = { company: 'Atelier', city: 'Limoges', postal_code: '87000', phone: '0600000000', email: 'a@example.fr', specialties: ['Téléphone'], description: 'Réparation électronique et diagnostic à distance pour appareils mobiles.', verified: true };
  const documents = Object.fromEntries(rules.PARTNER_DOCUMENT_TYPES.map(type => [type, { status: 'verified', expiresAt: type === 'insurance' ? '2026-01-01' : null, updatedAt: '' }]));
  const result = rules.assessPartnerQuality(profile, { documents, note: '', updatedAt: '' }, new Date('2026-12-05T12:00:00Z'));
  assert.equal(result.level, 'critical');
  assert.equal(result.expiredDocuments, 1);
});

test('import JSON filtre les statuts invalides et borne les notes', () => {
  const parsed = rules.parsePartnerQualityStore(JSON.stringify({ p1: { note: 'x'.repeat(1200), documents: { insurance: { status: 'fake', expiresAt: '2026-01-01' }, identity: { status: 'received', expiresAt: '2027-01-01' } } } }));
  assert.equal(parsed.p1.note.length, 1000);
  assert.equal(parsed.p1.documents.insurance, undefined);
  assert.equal(parsed.p1.documents.identity.status, 'received');
});

test('mise à jour document et note conserve les autres données', () => {
  const one = rules.updatePartnerDocument({}, 'p1', 'insurance', 'received', '2027-05-01', new Date('2026-12-05T00:00:00Z'));
  const two = rules.updatePartnerQualityNote(one, 'p1', 'À contrôler', new Date('2026-12-05T00:00:00Z'));
  assert.equal(two.p1.documents.insurance.status, 'received');
  assert.equal(two.p1.note, 'À contrôler');
});

test('intégration admin présente le centre de qualité sans requête ni migration', () => {
  const route = fs.readFileSync(new URL('../src/routes/_authenticated/admin-professionnels.tsx', import.meta.url), 'utf8');
  const component = fs.readFileSync(new URL('../src/components/site/PartnerQualityCenter.tsx', import.meta.url), 'utf8');
  assert.match(route, /PartnerQualityCenter partners=\{data\.profiles\}/);
  assert.match(component, /localStorage/);
  assert.doesNotMatch(source, /supabase|\.from\(/i);
});
