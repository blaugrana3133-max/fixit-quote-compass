import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V126 empêche la mise en cache des réponses de fonctions authentifiées', async () => {
  const source = await read('src/integrations/supabase/auth-middleware.ts');
  assert.match(source, /setResponseHeader\('Cache-Control',\s*'private, no-store, max-age=0'\)/);
  assert.match(source, /setResponseHeader\('Pragma',\s*'no-cache'\)/);
  assert.match(source, /setResponseHeader\('Vary',\s*'Authorization, Cookie'\)/);
  assert.match(source, /requireSupabaseAuth/);
});

test('V126 applique aussi le contrôle anti-abus à la révocation des liens de reprise', async () => {
  const source = await read('src/lib/quote-resume.functions.ts');
  const revoke = source.slice(source.indexOf('export const revokeResumeLink'));
  assert.match(revoke, /const \{ resumeGuard \} = await import\('\.\/security\.server'\)/);
  assert.match(revoke, /await resumeGuard\(\)/);
  assert.ok(revoke.indexOf('await resumeGuard()') < revoke.indexOf('quote_revoke_atomic'));
});

test('V126 conserve le contrôle anti-abus sur création, consultation et renouvellement', async () => {
  const source = await read('src/lib/quote-resume.functions.ts');
  for (const name of ['createResumeLink', 'redeemResumeLink', 'renewResumeLink', 'revokeResumeLink']) {
    const start = source.indexOf(`export const ${name}`);
    const end = source.indexOf('\nexport ', start + 1);
    const block = source.slice(start, end === -1 ? undefined : end);
    assert.match(block, /resumeGuard/);
  }
});

test('V126 ne modifie ni Supabase/Stripe ni le design', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts['test:v126'], 'node --test scripts/v126.test.mjs');
  const middleware = await read('src/integrations/supabase/auth-middleware.ts');
  assert.doesNotMatch(middleware, /supabaseAdmin|STRIPE_SECRET_KEY/);
});
