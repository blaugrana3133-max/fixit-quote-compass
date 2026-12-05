import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V100 adds optional usage-impact and symptom-frequency fields to guided diagnostic data', () => {
  const intake = read('src/lib/diagnostic-intake.ts');
  assert.match(intake, /usageImpact\?: string/);
  assert.match(intake, /frequency\?: string/);
  assert.match(intake, /Impact sur l’utilisation/);
  assert.match(intake, /Fréquence/);
});

test('V100 exposes mobile-friendly selectors and includes both answers in the generated summary', () => {
  const component = read('src/components/site/GuidedDiagnostic.tsx');
  assert.match(component, /Quel est l’impact sur votre utilisation/);
  assert.match(component, /À quelle fréquence le problème apparaît-il/);
  assert.match(component, /usageImpact, frequency/);
  assert.match(component, /setApplied\(false\)/);
});

test('V100 keeps new questions optional and preserves the existing seven-step quote submission flow', () => {
  const component = read('src/components/site/GuidedDiagnostic.tsx');
  const quote = read('src/routes/devis.tsx');
  assert.match(component, /value="">Choisir \(facultatif\)/);
  assert.match(quote, /<GuidedDiagnostic onApply=/);
  assert.match(quote, /step === 6/);
  assert.match(quote, /submitRepairRequest/);
});
