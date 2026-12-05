import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const academy = readFileSync('src/components/site/RepairAcademy.tsx', 'utf8');
const route = readFileSync('src/routes/formation.tsx', 'utf8');
const science = readFileSync('src/components/site/ScientificFoundations.tsx', 'utf8');
const chat = readFileSync('src/components/site/InterventionCommunication.tsx', 'utf8');

test('V104 intègre une académie de formation à la page Formation', () => {
  assert.match(route, /import\("@\/components\/site\/RepairAcademy"\)/);
  assert.match(route, /<RepairAcademy\s*\/>/);
});

test('V104 développe les quatre matières scientifiques en 16 leçons', () => {
  for (const phrase of ['Physique appliquée & électricité', 'Électronique analogique', 'Électronique numérique', 'Mathématiques appliquées']) assert.ok(academy.includes(phrase));
  for (const id of ["id: 'p4'", "id: 'a4'", "id: 'd4'", "id: 'm4'"]) assert.ok(academy.includes(id));
  assert.match(academy, /const totalLessons/);
  assert.match(science, /Loi d’Ohm/);
});

test('V104 propose progression locale et validation de leçons sans prétendre certifier', () => {
  assert.match(academy, /localStorage/);
  assert.match(academy, /Marquer cette leçon comme validée/);
  assert.match(academy, /pas une certification professionnelle/);
  assert.match(academy, /aucun diplôme délivré/);
});

test('V104 contient un quiz de 24 questions avec explications et score', () => {
  assert.match(academy, /const quiz = \[/);
  assert.match(academy, /\{quiz\.length\} questions/);
  assert.match(academy, /correction expliquée/);
  assert.match(academy, /bestScore/);
});

test('V104 propose quatre études de cas de raisonnement diagnostique', () => {
  assert.match(academy, /const cases = \[/);
  for (const phrase of ['Appareil qui chauffe', 'Autonomie réduite', 'Périphérique non reconnu', 'Mesure incohérente']) assert.ok(academy.includes(phrase));
});

test('V104 conserve les fondations scientifiques et les précautions de sécurité', () => {
  for (const phrase of ['Loi d’Ohm', 'Lois de Kirchhoff', 'Thermodynamique', 'condensateur', 'I²C', 'SPI', 'UART']) assert.ok(science.includes(phrase));
  assert.match(academy, /batteries endommagées/);
  assert.match(academy, /documents du fabricant/);
});

test('V104 enrichit la messagerie avec filtres et réponses rapides éditables', () => {
  assert.match(chat, /messageFilter/);
  assert.match(chat, /Envoyés par moi/);
  assert.match(chat, /Reçus/);
  assert.match(chat, /Réponses rapides — modifiables avant envoi/);
  assert.match(chat, /visibleMessages\.map/);
  assert.match(chat, /sendInterventionMessage/);
});
