import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/components/site/ProfessionalWorkspace.tsx', import.meta.url), 'utf8');

test('V134 client portal summarizes only the signed-in client request collection', () => {
  assert.match(source, /total: clientRequestViews\.length/);
  assert.match(source, /active: clientRequestViews\.filter\(\(\{ progress \}\) => !\['completed', 'declined'\]\.includes\(progress\.status\)\)\.length/);
  assert.match(source, /completed: clientRequestViews\.filter\(\(\{ progress \}\) => progress\.status === 'completed'\)\.length/);
  assert.match(source, /data\.clientRequests\.map\(request => \(\{/);
});

test('V134 client request search covers useful public request fields and ignores accents', () => {
  assert.match(source, /request\.id, request\.brand, request\.model, request\.category, request\.issue, request\.city/);
  assert.match(source, /normalize\('NFD'\)/);
  assert.match(source, /0300-\\u036f/);
  assert.match(source, /aria-label="Rechercher dans mes demandes de réparation"/);
  assert.match(source, /filteredClientRequestViews\.length===0/);
});

test('V134 client request cards are sorted newest first and preserve the existing progress history', () => {
  assert.match(source, /return \(Number\.isFinite\(bAt\) \? bAt : 0\) - \(Number\.isFinite\(aAt\) \? aAt : 0\)/);
  assert.match(source, /progress\.events\.map\(\(event,index\)/);
  assert.match(source, /ClientFeedback requestId=\{r\.id\}/);
});

test('V134 does not add database, payment-provider, or schema changes', async () => {
  const { readdir } = await import('node:fs/promises');
  const migrations = await readdir(new URL('../supabase/migrations/', import.meta.url)).catch(() => []);
  assert.equal(migrations.length, 0, 'V134 should not add Supabase migrations');
  assert.doesNotMatch(source, /createClient\(|stripe\.charges|stripe\.paymentIntents/);
});
