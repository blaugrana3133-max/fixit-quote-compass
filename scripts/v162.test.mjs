import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/components/site/ClientProgressGuide.tsx', import.meta.url), 'utf8');
const rules = await readFile(new URL('../src/lib/client-progress-guidance.ts', import.meta.url), 'utf8');
const workspace = await readFile(new URL('../src/components/site/ProfessionalWorkspace.tsx', import.meta.url), 'utf8');
const route = await readFile(new URL('../src/routes/_authenticated/mes-devis.tsx', import.meta.url), 'utf8');

test('V162 explains the current client repair stage and practical next steps', () => {
  for (const phrase of ['Prochaine étape possible', 'Ce que vous pouvez faire', 'ne constituent ni un délai garanti']) assert.ok(ui.includes(phrase));
  for (const status of ['nouvelle', 'assigned', 'accepted', 'in_progress', 'completed', 'declined']) assert.match(rules, new RegExp(`${status}:`));
});
test('V162 guidance is displayed on each client request without changing data loading', () => {
  assert.match(workspace, /<ClientProgressGuide status=\{progress\.status\}\/>/);
  assert.match(workspace, /clientRequestProgress\(/);
  assert.match(route, /ProfessionalWorkspace client/);
});
test('V162 is informational only and does not add database, payment, or messaging mutations', () => {
  assert.doesNotMatch(ui + rules, /supabase|\.from\(|\.rpc\(|stripe|fetch\(/i);
  assert.match(rules, /n’est pas garantie/);
});
