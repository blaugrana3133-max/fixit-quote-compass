import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from '/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js';

const source = fs.readFileSync(new URL('../src/lib/partner-performance.ts', import.meta.url), 'utf8');
const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const sandbox = { exports: {}, Date, Map, Math, Number, String, Array };
vm.runInNewContext(js, sandbox);
const { summarizePartnerPerformance } = sandbox.exports;
const now = Date.parse('2026-12-05T12:00:00Z');
const profiles = [{ id: 'p1', company: 'Atelier A' }, { id: 'p2', company: 'Atelier B' }];

test('calculates completion, refusal and active counts on the rolling period', () => {
  const interventions = [
    { id: 'i1', repairer_id: 'p1', status: 'completed', created_at: '2026-11-01T10:00:00Z' },
    { id: 'i2', repairer_id: 'p1', status: 'declined', created_at: '2026-11-02T10:00:00Z' },
    { id: 'i3', repairer_id: 'p1', status: 'in_progress', created_at: '2026-11-03T10:00:00Z' },
  ];
  const result = summarizePartnerPerformance({ profiles, interventions, history: [] }, now);
  const partner = result.partners.find(row => row.partnerId === 'p1');
  assert.equal(partner.assigned, 3);
  assert.equal(partner.completed, 1);
  assert.equal(partner.declined, 1);
  assert.equal(partner.active, 1);
  assert.equal(partner.completionRate, 50);
  assert.equal(partner.declineRate, 33);
});

test('raises refusal alert only when minimum sample and threshold are met', () => {
  const interventions = ['declined', 'declined', 'declined', 'completed'].map((status, index) => ({ id: `i${index}`, repairer_id: 'p1', status, created_at: '2026-11-01T10:00:00Z' }));
  const result = summarizePartnerPerformance({ profiles, interventions, history: [] }, now);
  assert.ok(result.partners.find(row => row.partnerId === 'p1').alerts.includes('Taux de refus élevé'));
});

test('completion duration is derived only from a matching completed history event', () => {
  const interventions = [{ id: 'i1', repairer_id: 'p1', status: 'completed', created_at: '2026-11-01T10:00:00Z' }];
  const history = [{ intervention_id: 'i1', status: 'completed', created_at: '2026-11-03T10:00:00Z' }];
  const result = summarizePartnerPerformance({ profiles, interventions, history }, now);
  const partner = result.partners.find(row => row.partnerId === 'p1');
  assert.equal(partner.averageCompletionHours, 48);
  assert.equal(partner.timedCompletions, 1);
});

test('reviews are attributed by partner id and low ratings are surfaced', () => {
  const reviews = [1, 2, 2].map((rating, index) => ({ repairerId: 'p1', rating, createdAt: `2026-11-0${index + 1}T10:00:00.000Z`, requestId: `r${index}` }));
  const result = summarizePartnerPerformance({ profiles, interventions: [], history: [], reviews }, now);
  const partner = result.partners.find(row => row.partnerId === 'p1');
  assert.equal(partner.averageRating, 1.7);
  assert.equal(partner.negativeReviews, 3);
  assert.ok(partner.alerts.includes('Satisfaction client faible'));
});

test('excludes records outside the 90-day window and future records', () => {
  const interventions = [
    { id: 'old', repairer_id: 'p1', status: 'declined', created_at: '2026-07-01T10:00:00Z' },
    { id: 'future', repairer_id: 'p1', status: 'declined', created_at: '2027-01-01T10:00:00Z' },
  ];
  const result = summarizePartnerPerformance({ profiles, interventions, history: [] }, now);
  assert.equal(result.totals.assigned, 0);
});

test('admin integration uses existing profiles, interventions and history without schema changes', () => {
  const route = fs.readFileSync(new URL('../src/routes/_authenticated/admin-professionnels.tsx', import.meta.url), 'utf8');
  const component = fs.readFileSync(new URL('../src/components/site/PartnerPerformanceMonitor.tsx', import.meta.url), 'utf8');
  assert.match(route, /PartnerPerformanceMonitor profiles=\{data\.profiles\} interventions=\{data\.interventions\} history=\{data\.history\}/);
  assert.match(component, /CUSTOMER_FEEDBACK_STORAGE_KEY/);
  assert.doesNotMatch(source, /supabase|\.from\(/i);
});
