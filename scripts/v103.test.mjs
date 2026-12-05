import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const training = readFileSync('src/components/site/ScientificFoundations.tsx', 'utf8');
const route = readFileSync('src/routes/formation.tsx', 'utf8');
const chat = readFileSync('src/components/site/InterventionCommunication.tsx', 'utf8');

test('V103 ajoute les quatre piliers scientifiques demandés', () => {
  for (const phrase of ['Physique appliquée et électricité', 'Électronique analogique', 'Électronique numérique', 'Mathématiques appliquées']) assert.ok(training.toLowerCase().includes(phrase.toLowerCase()));
});

test('V103 couvre les notions électriques, composants, bus et numération', () => {
  for (const phrase of ['Loi d’Ohm', 'Lois de Kirchhoff', 'courant alternatif', 'Thermodynamique', 'condensateur', 'transistor', 'amplificateurs opérationnels', 'I²C', 'SPI', 'UART', 'hexadécimal']) assert.ok(training.toLowerCase().includes(phrase.toLowerCase()));
});

test('V103 intègre le parcours scientifique à la page formation', () => {
  assert.match(route, /import\("@\/components\/site\/ScientificFoundations"\)/);
  assert.match(route, /<ScientificFoundations\s*\/>/);
});

test('V103 améliore la messagerie sans prétendre gérer des pièces jointes distantes', () => {
  assert.match(chat, /Rechercher dans la conversation/);
  assert.match(chat, /copyTranscript/);
  assert.match(chat, /Messages rapides/);
  assert.match(chat, /sendInterventionMessage/);
});
