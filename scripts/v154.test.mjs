import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from '/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js';
const source = fs.readFileSync(new URL('../src/lib/dispute-management.ts', import.meta.url), 'utf8');
const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const sandbox = { exports: {}, Date, Math, JSON, Number, String, Array };
vm.runInNewContext(js, sandbox);
const api = sandbox.exports;
const now = '2026-12-05T12:00:00.000Z';
function make() { return api.createDispute({ requestId: 'req-123', type: 'quality', severity: 'high', title: 'Réparation non concluante', description: 'Le client signale une panne persistante.' }, now, 'disp-1'); }

test('creates a dispute linked to an existing request with a first timeline event', () => {
  const item = make();
  assert.equal(item.requestId, 'req-123');
  assert.equal(item.status, 'open');
  assert.equal(item.events.length, 1);
  assert.equal(item.events[0].kind, 'created');
});
test('rejects a dispute without required reference, title or factual description', () => {
  assert.throws(() => api.createDispute({ requestId: '', type: 'other', severity: 'low', title: 'x', description: 'y' }, now), /obligatoires/);
  assert.throws(() => api.createDispute({ requestId: 'r', type: 'other', severity: 'low', title: '', description: 'y' }, now), /obligatoires/);
});
test('updates status and records an auditable event without mutating prior store', () => {
  const initial = api.addDispute(api.emptyDisputeStore(), make());
  const updated = api.updateDispute(initial, 'disp-1', { status: 'awaiting_partner', partnerResponse: 'Le partenaire demande les photos.' }, '2026-12-05T13:00:00.000Z');
  assert.equal(initial.cases[0].status, 'open');
  assert.equal(updated.cases[0].status, 'awaiting_partner');
  assert.ok(updated.cases[0].events.some(event => event.kind === 'status'));
  assert.ok(updated.cases[0].events.some(event => event.kind === 'partner_response'));
});
test('summarizes open, critical, waiting-partner and resolved cases', () => {
  let store = api.emptyDisputeStore();
  store = api.addDispute(store, make());
  store = api.updateDispute(store, 'disp-1', { status: 'awaiting_partner', severity: 'critical' }, now);
  const second = api.createDispute({ requestId: 'req-2', type: 'delay', severity: 'low', title: 'Retard', description: 'Retard annoncé.' }, now, 'disp-2');
  store = api.addDispute(store, second);
  store = api.updateDispute(store, 'disp-2', { status: 'resolved', resolution: 'Accord trouvé.' }, now);
  assert.deepEqual(JSON.parse(JSON.stringify(api.summarizeDisputes(store))), { total: 2, open: 1, critical: 1, awaitingPartner: 1, resolved: 1 });
});
test('parses untrusted imports defensively and merges without duplicate ids', () => {
  const item = make();
  const imported = api.parseDisputeStore(JSON.stringify({ version: 1, cases: [item, { id: 2 }, { ...item, severity: 'made-up', status: 'nope' }] }));
  assert.equal(imported.cases.length, 2);
  assert.equal(imported.cases[0].severity, 'high');
  assert.equal(api.addDispute(imported, item).cases.length, 2);
  assert.equal(api.parseDisputeStore('{bad json').cases.length, 0);
});
test('export round-trips through the validated import parser', () => {
  const store = api.addDispute(api.emptyDisputeStore(), make());
  const roundTrip = api.parseDisputeStore(api.exportDisputeStore(store));
  assert.equal(roundTrip.cases[0].id, 'disp-1');
  assert.equal(roundTrip.cases[0].description, store.cases[0].description);
});
test('admin route mounts the dispute center without introducing a database migration', () => {
  const route = fs.readFileSync(new URL('../src/routes/_authenticated/admin-demandes.tsx', import.meta.url), 'utf8');
  const component = fs.readFileSync(new URL('../src/components/site/AdminDisputeCenter.tsx', import.meta.url), 'utf8');
  assert.match(route, /<AdminDisputeCenter requests=/);
  assert.match(component, /localStorage/);
  assert.match(component, /Importer et fusionner/);
  assert.doesNotMatch(source, /supabase|\.from\(/i);
});
