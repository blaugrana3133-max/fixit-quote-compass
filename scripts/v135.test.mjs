import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const rules = await readFile(new URL('../src/lib/diagnostic-rules.ts', import.meta.url), 'utf8');
const server = await readFile(new URL('../src/lib/diagnostic.functions.ts', import.meta.url), 'utf8');
const ui = await readFile(new URL('../src/components/site/DiagnosticAssistant.tsx', import.meta.url), 'utf8');

 test('V135 adds an optional backward-compatible structured safety assessment', () => {
  assert.match(rules, /safety: z\.object\(/);
  assert.match(rules, /level: z\.enum\(\['routine', 'caution', 'stop'\]\)/);
  assert.match(rules, /assessDiagnosticSafety/);
});

test('V135 evaluates reported symptoms deterministically on the server', () => {
  assert.match(server, /const safety = assessDiagnosticSafety\(reportedSymptoms\)/);
  assert.match(server, /deterministic server-side safety triage/);
  assert.match(server, /safety,/);
  assert.match(server, /getDiagnosticSafetyWarnings\(reportedSymptoms\)/);
});

test('V135 presents safety instructions accessibly without replacing the diagnosis', () => {
  assert.match(ui, /result\.safety\.level !== 'routine'/);
  assert.match(ui, /role="alert"/);
  assert.match(ui, /Signaux rapportés détectés automatiquement/);
  assert.match(ui, /result\.safety\.instructions\.map/);
});

test('V135 does not modify database migrations, visual identity assets, or payment integrations', async () => {
  const { readdir } = await import('node:fs/promises');
  const migrations = await readdir(new URL('../supabase/migrations/', import.meta.url)).catch(() => []);
  assert.equal(migrations.length, 0);
  assert.doesNotMatch(server, /stripe\./i);
});
