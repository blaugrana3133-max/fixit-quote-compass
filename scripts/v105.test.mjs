import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lab = readFileSync('src/components/site/InteractiveElectronicsLab.tsx', 'utf8');
const route = readFileSync('src/routes/formation.tsx', 'utf8');

test('V105 intègre le banc de simulation dans la page Formation', () => {
  assert.match(route, /import\("@\/components\/site\/InteractiveElectronicsLab"\)/);
  assert.match(route, /<InteractiveElectronicsLab\s*\/>/);
});

test('V105 propose cinq simulateurs pédagogiques distincts', () => {
  for (const tab of ["'dc'", "'divider'", "'rc'", "'logic'", "'number'"]) assert.ok(lab.includes(tab));
  for (const phrase of ['Circuit résistif continu', 'Diviseur de tension', 'Constante de temps', 'Table de vérité', 'Convertisseur décimal']) assert.ok(lab.includes(phrase));
});

test('V105 calcule les associations résistives série et parallèle', () => {
  assert.match(lab, /a \+ b/);
  assert.match(lab, /\(a \* b\) \/ \(a \+ b\)/);
  assert.match(lab, /current \* current \* a/);
  assert.match(lab, /totalPower/);
});

test('V105 documente les hypothèses du diviseur et du modèle RC', () => {
  assert.match(lab, /sortie non chargée/);
  assert.match(lab, /Math\.log\(0\.05\)/);
  assert.match(lab, /Math\.log\(0\.01\)/);
});

test('V105 contient les portes logiques et les conversions binaires', () => {
  for (const gate of ['AND', 'OR', 'XOR', 'NAND', 'NOR']) assert.ok(lab.includes(gate));
  assert.match(lab, /toString\(2\)/);
  assert.match(lab, /toString\(16\)/);
  assert.match(lab, /parseInt\(hexInput\.trim\(\), 16\)/);
});

test('V105 précise que le banc est logiciel et ne commande aucun appareil réel', () => {
  assert.match(lab, /aucun appareil, capteur, port USB, multimètre physique ou circuit réel n'est connecté/);
  assert.match(lab, /modèles pédagogiques idéalisés/);
  assert.match(lab, /batterie endommagée/);
});
