import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const simulator = readFileSync('src/components/site/DeviceDiagnosticSimulator.tsx', 'utf8');
const route = readFileSync('src/routes/formation.tsx', 'utf8');

test('V106 intègre le simulateur multi-appareils dans la page Formation', () => {
  assert.match(route, /import\("@\/components\/site\/DeviceDiagnosticSimulator"\)/);
  assert.match(route, /<DeviceDiagnosticSimulator\s*\/>/);
});
test('V106 couvre les cinq familles d’appareils demandées', () => {
  for (const id of ["'phone'", "'computer'", "'tv'", "'console'", "'mobility'"]) assert.ok(simulator.includes(`id: ${id}`));
});
test('V106 utilise des scénarios à embranchements avec hypothèses et corrections', () => {
  assert.match(simulator, /type Step =/);
  assert.match(simulator, /type Choice =/);
  assert.match(simulator, /Hypothèses à départager/);
  assert.match(simulator, /Contrôles prudents et non invasifs/);
});
test('V106 mémorise localement les résultats et permet de recommencer', () => {
  assert.match(simulator, /repairnow-v106-diagnostic-history/);
  assert.match(simulator, /Recommencer ce scénario/);
  assert.match(simulator, /Effacer/);
});
test('V106 affiche les limites et précautions adaptées aux batteries et appareils électriques', () => {
  for (const phrase of ['ne pas charger, utiliser, ouvrir', 'fumée', 'aucun test sous tension', 'diagnostic professionnel']) assert.ok(simulator.toLowerCase().includes(phrase));
});
test('V106 distingue les hypothèses plausibles des diagnostics confirmés', () => {
  assert.match(simulator, /Piste plausible/);
  assert.match(simulator, /Données insuffisantes/);
  assert.match(simulator, /confirmation nécessaire/);
});
