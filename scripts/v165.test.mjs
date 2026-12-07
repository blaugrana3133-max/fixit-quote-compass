import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const route = await readFile(new URL('../src/routes/devis.tsx', import.meta.url), 'utf8');

test('V165 provides contextual guidance throughout the seven-step quote journey', () => {
  assert.match(route, /const STEP_GUIDANCE = \[/);
  assert.match(route, /data-testid="quote-step-guidance"/);
  assert.match(route, /aria-live="polite"/);
  assert.match(route, /STEP_GUIDANCE\[step\]/);
});

test('V165 helps customers provide useful diagnostic details without making them mandatory', () => {
  for (const phrase of ['Depuis quand le problème existe', 'Ce qui se passe exactement', 'Les circonstances d\'apparition', 'Les messages ou codes d\'erreur']) assert.ok(route.includes(phrase));
  assert.match(route, /Photos facultatives/);
  assert.match(route, /MAX_PHOTOS = 5/);
});

test('V165 adds a final review checklist and keeps explicit consent before submission', () => {
  assert.match(route, /data-testid="quote-review-checklist"/);
  assert.match(route, /Votre demande ne part qu'après votre confirmation/);
  assert.match(route, /checked=\{consent\}/);
  assert.match(route, /disabled=\{!consent \|\| submitting\}/);
});

test('V165 preserves the existing remote quote submission function and Supabase integration', () => {
  assert.match(route, /submitRepairRequest\(\{ data: r\.data \}\)/);
  assert.match(route, /from\("repair-photos"\)/);
  assert.doesNotMatch(route, /\.from\(['"](?:new_|quote_reviews|repair_reviews)/);
});
