import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from '/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js';
const source = fs.readFileSync(new URL('../src/lib/warranty-management.ts', import.meta.url), 'utf8');
const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const sandbox = { exports: {}, Date, Math, JSON, Number, String, Array };
vm.runInNewContext(js, sandbox);
const api = sandbox.exports;
const now = '2026-12-05T12:00:00.000Z';
function make() { return api.createWarranty({ requestId: 'req-1', interventionId: 'int-1', partnerId: 'partner-1', partnerName: 'Atelier partenaire', device: 'Téléphone · ACME X · Pau', completedAt: '2026-12-05T12:00:00.000Z', durationMonths: 3, originalIssue: 'Écran noir' }, now, 'war-1'); }

test('creates a warranty linked to a completed intervention and computes its end date', () => {
  const item = make();
  assert.equal(item.startsAt, '2026-12-05T12:00:00.000Z');
  assert.equal(item.endsAt, '2027-03-05T12:00:00.000Z');
  assert.equal(item.partnerName, 'Atelier partenaire');
});
test('calendar-month arithmetic clamps month ends and leap days safely', () => {
  assert.equal(api.addCalendarMonths('2026-01-31T00:00:00.000Z', 1), '2026-02-28T00:00:00.000Z');
  assert.equal(api.addCalendarMonths('2024-02-29T00:00:00.000Z', 12), '2025-02-28T00:00:00.000Z');
  assert.throws(() => api.addCalendarMonths(now, 0), /invalide/);
  assert.throws(() => api.addCalendarMonths(now, 37), /invalide/);
});
test('requires linked records, partner and a valid completion date', () => {
  assert.throws(() => api.createWarranty({ requestId: '', interventionId: 'i', partnerId: 'p', partnerName: 'P', device: '', completedAt: now, durationMonths: 3 }, now), /obligatoires/);
  assert.throws(() => api.createWarranty({ requestId: 'r', interventionId: 'i', partnerId: 'p', partnerName: 'P', device: '', completedAt: 'bad-date', durationMonths: 3 }, now), /obligatoires/);
});
test('prevents duplicate warranties for the same intervention', () => {
  const item = make();
  const store = api.addWarranty(api.emptyWarrantyStore(), item);
  assert.equal(api.addWarranty(store, { ...item, id: 'war-duplicate' }).warranties.length, 1);
});
test('records recurrence claims and their initial timeline event', () => {
  const store = api.addWarranty(api.emptyWarrantyStore(), make());
  const next = api.addWarrantyClaim(store, 'war-1', { type: 'same_failure', description: 'La même panne réapparaît.' }, now, 'claim-1');
  assert.equal(next.warranties[0].claims[0].type, 'same_failure');
  assert.equal(next.warranties[0].claims[0].events[0].kind, 'created');
  assert.equal(store.warranties[0].claims.length, 0);
  assert.throws(() => api.addWarrantyClaim(next, 'war-1', { type: 'other', description: ' ' }, now), /obligatoire/);
});
test('tracks claim status and outcome changes as events', () => {
  let store = api.addWarranty(api.emptyWarrantyStore(), make());
  store = api.addWarrantyClaim(store, 'war-1', { type: 'same_failure', description: 'Panne récurrente' }, now, 'claim-1');
  const changed = api.updateWarrantyClaim(store, 'war-1', 'claim-1', { status: 'corrective_repair', outcome: 'Retour demandé au partenaire.' }, '2026-12-06T12:00:00.000Z');
  assert.equal(changed.warranties[0].claims[0].status, 'corrective_repair');
  assert.ok(changed.warranties[0].claims[0].events.some(e => e.kind === 'status'));
  assert.ok(changed.warranties[0].claims[0].events.some(e => e.kind === 'note'));
});
test('evaluates the recorded date window without making legal eligibility claims', () => {
  const item = make();
  assert.equal(api.isWarrantyInPeriod(item, Date.parse('2027-01-01T00:00:00.000Z')), true);
  assert.equal(api.isWarrantyInPeriod(item, Date.parse('2027-04-01T00:00:00.000Z')), false);
});
test('summarizes active periods, open claims and recurrent reports', () => {
  let store = api.addWarranty(api.emptyWarrantyStore(), make());
  store = api.addWarrantyClaim(store, 'war-1', { type: 'same_failure', description: 'Retour de panne' }, now, 'claim-1');
  const summary = JSON.parse(JSON.stringify(api.summarizeWarranties(store, Date.parse(now))));
  assert.deepEqual(summary, { total: 1, inPeriod: 1, outOfPeriod: 0, openClaims: 1, recurrent: 1, resolvedClaims: 0 });
});
test('validates imports defensively and round-trips the export', () => {
  const store = api.addWarranty(api.emptyWarrantyStore(), make());
  const exported = api.exportWarrantyStore(store);
  const parsed = api.parseWarrantyStore(exported);
  assert.equal(parsed.warranties[0].interventionId, 'int-1');
  assert.equal(api.parseWarrantyStore('{broken').warranties.length, 0);
  const untrusted = api.parseWarrantyStore(JSON.stringify({ version: 1, warranties: [{ id: 'bad' }, { ...store.warranties[0], durationMonths: 900 }] }));
  assert.equal(untrusted.warranties.length, 1);
  assert.equal(untrusted.warranties[0].durationMonths, 36);
});
test('admin requests route mounts the warranty center without a schema migration', () => {
  const route = fs.readFileSync(new URL('../src/routes/_authenticated/admin-demandes.tsx', import.meta.url), 'utf8');
  const component = fs.readFileSync(new URL('../src/components/site/AdminWarrantyCenter.tsx', import.meta.url), 'utf8');
  assert.match(route, /<AdminWarrantyCenter requests=/);
  assert.match(component, /localStorage/);
  assert.match(component, /aucun message n’est envoyé/i);
  assert.doesNotMatch(source, /supabase|\.from\(/i);
});
