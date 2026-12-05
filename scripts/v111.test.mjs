import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = async (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('V111 protège les opérations d’administration par une autorisation serveur', async () => {
  const professional = await source('src/lib/professional.functions.ts');
  const operations = await source('src/lib/operations.functions.ts');
  for (const name of ['professionalAdministration', 'manageProfessional', 'assignIntervention']) {
    const start = professional.search(new RegExp(`export\\s+const\\s+${name}\\s*=`));
    assert.notEqual(start, -1, `${name} doit exister`);
    const next = professional.indexOf('\nexport const ', start + 1);
    const body = professional.slice(start, next === -1 ? undefined : next);
    assert.match(body, /authorize\('remove'\)/, `${name} doit exiger le droit remove côté serveur`);
  }
  for (const name of ['escalationHistory', 'requestsDashboard']) {
    const start = operations.indexOf(`export const ${name} `);
    assert.notEqual(start, -1, `${name} doit exister`);
    const next = operations.indexOf('\nexport const ', start + 1);
    const body = operations.slice(start, next === -1 ? undefined : next);
    assert.match(body, /authorize\(/, `${name} doit exiger une autorisation côté serveur`);
  }
});

test('V111 conserve l’authentification des paiements, messages et rendez-vous', async () => {
  const remote = await source('src/lib/remote-portal.functions.ts');
  const appointments = await source('src/lib/appointment.functions.ts');
  for (const name of ['getInterventionMessages', 'sendInterventionMessage', 'createInterventionVideoRoom', 'createQuoteCheckout', 'verifyQuoteCheckout']) {
    const start = remote.search(new RegExp(`export\\s+const\\s+${name}\\s*=`));
    assert.notEqual(start, -1, `${name} doit exister`);
    const next = remote.indexOf('\nexport const ', start + 1);
    const body = remote.slice(start, next === -1 ? undefined : next);
    assert.match(body, /middleware\(\[requireSupabaseAuth\]\)/, `${name} doit exiger une session authentifiée`);
  }
  for (const name of ['getAppointmentDashboard', 'saveAppointmentAvailability', 'requestRepairAppointment', 'manageRepairAppointment']) {
    const start = appointments.indexOf(`export const ${name} `);
    assert.notEqual(start, -1, `${name} doit exister`);
    const next = appointments.indexOf('\nexport const ', start + 1);
    const body = appointments.slice(start, next === -1 ? undefined : next);
    assert.match(body, /middleware\(\[requireSupabaseAuth\]\)/, `${name} doit exiger une session authentifiée`);
  }
});

test('V111 garde les limites serveur du formulaire public et vérifie les fichiers reçus', async () => {
  const requests = await source('src/lib/repair-requests.functions.ts');
  assert.match(requests, /photoPaths: z\.array\([\s\S]*?\)\.max\(5\)/);
  assert.match(requests, /description: z\.string\(\)\.trim\(\)\.min\(10, "[^"]+"\)\.max\(2000\)/);
  assert.match(requests, /bucket\.download\(path\)/);
  assert.match(requests, /getPhotoValidationError\(mime, file\.size/);
});

test('V111 ne place aucune clé privée Supabase ou Stripe dans le code client VITE_', async () => {
  const { readdir } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const root = new URL('../src/', import.meta.url);
  const files = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) files.push(path);
    }
  }
  await walk(root.pathname);
  const privateKey = /VITE_[A-Z0-9_]*(?:SERVICE_ROLE|SECRET_KEY|PRIVATE_KEY)/;
  for (const path of files) assert.doesNotMatch(await readFile(path, 'utf8'), privateKey, path);
});
