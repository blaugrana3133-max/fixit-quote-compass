import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V118 isole les erreurs des modules chargés à la demande', async () => {
  const source = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(source, /class LazyModuleBoundary extends Component/);
  assert.match(source, /static getDerivedStateFromError/);
  assert.match(source, /componentDidCatch\(error: Error, info: ErrorInfo\)/);
  assert.match(source, /reportLovableError\(error/);
  assert.match(source, /boundary: 'professional_lazy_module'/);
});

test('V118 protège les panneaux différés et les outils interactifs', async () => {
  const source = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(source, /<LazyModuleBoundary moduleName=\{title\}>/);
  for (const moduleName of ['Assistant de diagnostic', 'Messagerie d’intervention', 'Paiement du devis']) {
    assert.ok(source.includes(`moduleName="${moduleName}"`), `${moduleName} doit avoir une frontière d’erreur`);
  }
  assert.match(source, /role="alert"/);
  assert.match(source, /window\.location\.reload\(\)/);
});

test('V118 conserve le chargement différé et son état de chargement accessible', async () => {
  const source = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(source, /const PartsInventory = lazy\(\(\) =>/);
  assert.match(source, /Chargement du module…/);
  assert.match(source, /aria-expanded=\{open\}/);
});
