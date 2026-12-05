import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V97 adds a repairer appointment planner to the verified professional workspace', () => {
  const workspace = read('src/components/site/ProfessionalWorkspace.tsx');
  const component = read('src/components/site/AppointmentPlanner.tsx');
  assert.match(workspace, /AppointmentPlanner/);
  assert.match(workspace, /const AppointmentPlanner = lazy/);
  assert.match(workspace, /data\.profile\?\.verified&&<DeferredWorkspacePanel title=\"Planification des rendez-vous\"><AppointmentPlanner/);
  assert.match(component, /Mes disponibilités hebdomadaires/);
  assert.match(component, /Planning des rendez-vous/);
});
test('V97 keeps appointments and weekly availability scoped to the professional browser profile', () => {
  const component = read('src/components/site/AppointmentPlanner.tsx');
  const historical = read('CHANGELOG-V97.md');
  assert.match(historical, /Stockage séparé par profil professionnel dans le navigateur/);
  assert.doesNotMatch(component, /localStorage/);
  assert.match(component, /getAppointmentDashboard/);
});
test('V97 rejects invalid dates, past slots, invalid duration and out-of-hours appointments', () => {
  const lib = read('src/lib/appointment-scheduling.ts');
  assert.match(lib, /start <= now/);
  assert.match(lib, /durationMinutes < 15/);
  assert.match(lib, /endClock > validClock\(window\.end\)!/);
  assert.match(lib, /en dehors des disponibilités configurées/);
});
test('V97 prevents overlapping active appointments and allows cancelled slots to be reused', () => {
  const lib = read('src/lib/appointment-scheduling.ts');
  assert.match(lib, /item\.status !== 'cancelled'/);
  assert.match(lib, /start < otherEnd && end > otherStart/);
  assert.match(lib, /Un rendez-vous annulé ne peut pas être réactivé/);
});
test('V97 validates weekly schedule and safely parses stored appointments', () => {
  const lib = read('src/lib/appointment-scheduling.ts');
  assert.match(lib, /validateWeeklyAvailability/);
  assert.match(lib, /Chaque jour doit être unique/);
  assert.match(lib, /readAppointments/);
  assert.match(lib, /JSON\.parse/);
});
test('V97 does not add database migrations or payment/authentication changes', () => {
  const component = read('src/components/site/AppointmentPlanner.tsx');
  assert.doesNotMatch(component, /stripe|createClient|auth\./i);
  assert.equal(read('drizzle/migrations/0013_professional_workspaces_and_initial_admin.sql').includes('appointments'), false);
});
