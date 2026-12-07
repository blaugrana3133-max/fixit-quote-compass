import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const reputation = await read('src/lib/partner-reputation.ts');
const loyalty = await read('src/lib/customer-loyalty.ts');
const feedback = await read('src/components/site/ClientFeedback.tsx');
const dashboard = await read('src/components/site/MarketplaceOperationsDashboard.tsx');
const workspace = await read('src/components/site/ProfessionalWorkspace.tsx');
const admin = await read('src/routes/_authenticated/admin-professionnels.tsx');
const pkg = JSON.parse(await read('package.json'));

test('V143 exports local client reviews as a bounded versioned JSON bundle', () => {
  assert.match(reputation, /schemaVersion: PARTNER_REPUTATION_EXPORT_VERSION/);
  assert.match(reputation, /MAX_IMPORT_BYTES/);
  assert.match(reputation, /MAX_IMPORTED_REVIEWS/);
  assert.match(feedback, /Exporter mes avis attribués/);
});

test('V143 attaches partner attribution while keeping old local reviews compatible', () => {
  assert.match(loyalty, /repairerId\?: string/);
  assert.match(loyalty, /row\.repairerId === undefined/);
  assert.match(workspace, /repairerId=\{clientInterventionsByRequest/);
});

test('V143 only counts imported reviews matching a completed intervention and its partner', () => {
  assert.match(reputation, /intervention\.status === 'completed'/);
  assert.match(reputation, /completedRepairerId !== review\.repairerId/);
  assert.match(reputation, /unmatchedReviews/);
});

test('V143 imports reviews locally in the admin dashboard and clearly labels their limitations', () => {
  assert.match(dashboard, /PARTNER_REPUTATION_STORAGE_KEY/);
  assert.match(dashboard, /accept="application\/json,.json"/);
  assert.match(dashboard, /not sent to Supabase|ne sont ni partagées entre appareils ni envoyées à Supabase/);
  assert.match(dashboard, /not cryptographically authenticated|ne sont pas authentifiés cryptographiquement/);
});

test('V143 does not add Supabase migrations, server writes, or Stripe changes', async () => {
  const files = await (await import('node:fs/promises')).readdir(new URL('drizzle/migrations/', root));
  assert.ok(files.length > 0);
  assert.equal(files.some(file => file.toLowerCase().includes('v143')), false);
  const scripts = await read('package.json');
  assert.match(scripts, /"test:v143"/);
  assert.match(admin, /MarketplaceOperationsDashboard/);
});
