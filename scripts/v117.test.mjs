import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V117 découpe les outils lourds de l’espace professionnel en modules différés', async () => {
  const source = await read('src/components/site/ProfessionalWorkspace.tsx');
  for (const moduleName of ['PartsInventory', 'ProfessionalBusinessTools', 'SuppliersProfitability', 'InterventionSlaDashboard', 'AppointmentPlanner', 'RepairKnowledgeBase']) {
    assert.ok(source.includes(`const ${moduleName} = lazy(() =>`), `${moduleName} doit être chargé via lazy()`);
    assert.ok(!source.includes(`import { ${moduleName} } from`), `${moduleName} ne doit pas être importé statiquement`);
  }
  assert.match(source, /function DeferredWorkspacePanel/);
  assert.match(source, /const \[open, setOpen\] = useState\(false\)/);
  assert.match(source, /\{open && <div/);
  assert.match(source, /aria-expanded=\{open\}/);
});

test('V117 ne monte pas les panneaux professionnels avant ouverture explicite', async () => {
  const source = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(source, /DeferredWorkspacePanel title="Stock et réservations de pièces"/);
  assert.match(source, /DeferredWorkspacePanel title="Rentabilité fournisseurs"/);
  assert.match(source, /DeferredWorkspacePanel title="Outils commerciaux et planning"/);
  assert.match(source, /DeferredWorkspacePanel title="Planification des rendez-vous"/);
  assert.match(source, /DeferredWorkspacePanel title="Suivi des délais et SLA"/);
  assert.match(source, /Suspense fallback=/);
});

test('V117 conserve la révocation différée de l’URL Blob lors de l’export activité', async () => {
  const source = await read('src/components/site/ProfessionalWorkspace.tsx');
  assert.match(source, /setTimeout\(\(\) => URL\.revokeObjectURL\(url\), 1000\)/);
  assert.doesNotMatch(source, /URL\.revokeObjectURL\(url\);/);
});
