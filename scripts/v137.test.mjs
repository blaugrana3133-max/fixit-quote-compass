import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const copilot = await read('src/lib/repair-copilot.ts');
const rules = await read('src/lib/diagnostic-rules.ts');
const server = await read('src/lib/diagnostic.functions.ts');
const ui = await read('src/components/site/DiagnosticAssistant.tsx');

test('V137 records the declared device identity without breaking old diagnostic records', () => {
  assert.match(rules, /deviceReference: z\.object/);
  assert.match(rules, /modelSpecificProcedureVerified: z\.literal\(false\)/);
  assert.match(server, /request\.data\.brand\?\.trim\(\)/);
  assert.match(server, /request\.data\.model\?\.trim\(\)/);
});

test('V137 distinguishes a complete model label from a verified manufacturer procedure', () => {
  assert.match(copilot, /status: brand && model \? 'complete' : 'incomplete'/);
  assert.match(rules, /modelSpecificProcedureVerified/);
  assert.match(copilot, /catalogue fabricant certifié/);
});

test('V137 includes a practical part and revision compatibility checklist', () => {
  assert.match(copilot, /révision matérielle/);
  assert.match(copilot, /référence fabricant de la pièce/);
  assert.match(copilot, /calibration, d’appairage/);
  assert.match(copilot, /étanchéité/);
});

test('V137 displays model validation in the repairer copilot', () => {
  assert.match(ui, /Identification et compatibilité modèle/);
  assert.match(ui, /modelValidation\.checks/);
  assert.match(ui, /modelValidation\.limitation/);
});
