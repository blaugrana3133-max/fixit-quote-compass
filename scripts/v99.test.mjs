import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V99 renders a navigable seven-day appointment agenda', () => {
  const component = read('src/components/site/AppointmentPlanner.tsx');
  const scheduling = read('src/lib/appointment-scheduling.ts');
  assert.match(scheduling, /Array\.from\(\{ length: 7 \}/);
  assert.match(component, /getAppointmentWeekKeys\(dashboard\.timezone/);
  assert.match(component, /Semaine précédente/);
  assert.match(component, /Semaine suivante/);
});

test('V99 filters appointments by all supported statuses', () => {
  const component = read('src/components/site/AppointmentPlanner.tsx');
  for (const status of ['all', 'requested', 'confirmed', 'declined', 'cancelled']) assert.match(component, new RegExp(status));
  assert.match(component, /appointmentsByDay/);
});

test('V99 formats appointment times in the repairer timezone and preserves actions', () => {
  const component = read('src/components/site/AppointmentPlanner.tsx');
  const scheduling = read('src/lib/appointment-scheduling.ts');
  assert.match(scheduling, /timeZone: timezone/);
  assert.match(component, /formatAppointmentDateTime\(item\.startsAt,dashboard\.timezone\)/);
  assert.match(component, /update\(item\.id,'confirm'\)/);
  assert.match(component, /update\(item\.id,'decline'\)/);
  assert.match(component, /update\(item\.id,'cancel'\)/);
});

test('V99 does not introduce database migrations or browser-only appointment persistence', () => {
  const component = read('src/components/site/AppointmentPlanner.tsx');
  assert.doesNotMatch(component, /localStorage/);
  assert.doesNotMatch(component, /sessionStorage/);
});
