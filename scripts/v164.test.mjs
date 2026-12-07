import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const route = await readFile(new URL('../src/routes/trouver-un-reparateur.tsx', import.meta.url), 'utf8');
const directory = await readFile(new URL('../src/lib/professional.functions.ts', import.meta.url), 'utf8');

test('V164 improves directory search and makes filter reset available', () => {
  assert.match(route, /Entreprise, ville ou code postal/);
  assert.match(route, /setSearch\(''\);setSpecialty\(''\)/);
  assert.match(route, /Afficher tous les professionnels/);
  assert.match(route, /aria-live="polite"/);
  assert.match(route, /localeCompare\(b,'fr'\)/);
});

test('V164 explains the exact scope of profile verification and declared specialties', () => {
  assert.match(route, /vérifié sur RepairNow/);
  assert.match(route, /ne constitue pas, à elle seule, une certification/);
  assert.match(route, /Spécialités déclarées/);
  assert.match(route, /disponibilité et la prise en charge sont à confirmer/);
});

test('V164 presents only existing directory fields and verified profiles', () => {
  assert.match(directory, /select\('id,company,city,postal_code,phone,email,specialties,description'\)\.eq\('verified',true\)/);
  for (const field of ['p.company', 'p.city', 'p.postal_code', 'p.specialties', 'p.description', 'p.phone', 'p.email']) assert.ok(route.includes(field));
  assert.doesNotMatch(route, /dipl[oô]me obtenu|certifié QualiRépar|assurance professionnelle vérifiée|garantie RepairNow/);
  assert.doesNotMatch(directory.slice(0, directory.indexOf('export const professionalWorkspace')), /\.insert\(|\.update\(|\.rpc\(/);
});
