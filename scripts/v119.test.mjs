import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V119 relie chaque bouton de panneau à sa région accessible', async () => {
  const source = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(source, /const panelId = useId\(\)/);
  assert.match(source, /aria-controls=\{panelId\}/);
  assert.match(source, /id=\{panelId\} role="region" aria-label=\{title\}/);
  assert.match(source, /hidden=\{!open\}/);
});

test('V119 conserve le chargement à la demande et son retour de chargement accessible', async () => {
  const source = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(source, /\{open && <div className="mt-4 border-t pt-4">/);
  assert.match(source, /Chargement du module…/);
  assert.match(source, /role="status"/);
});

test('V119 ne retire pas la protection contre les erreurs des modules différés', async () => {
  const source = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(source, /class LazyModuleBoundary extends Component/);
  assert.match(source, /reportLovableError\(error/);
  assert.match(source, /<LazyModuleBoundary moduleName=\{title\}>/);
});
