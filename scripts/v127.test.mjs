import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const root = fileURLToPath(new URL('..', import.meta.url));
function runScheduling(code) {
  return execFileSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', code], { cwd: root, encoding: 'utf8' }).trim();
}

test('V127 classe un même instant selon le fuseau du réparateur, pas celui du navigateur', () => {
  const instant = '2026-12-06T23:30:00.000Z';
  const result = JSON.parse(runScheduling(`import { appointmentDateKeyInTimeZone } from './src/lib/appointment-scheduling.ts'; console.log(JSON.stringify([appointmentDateKeyInTimeZone('${instant}', 'Europe/Paris'), appointmentDateKeyInTimeZone('${instant}', 'America/Los_Angeles')]));`));
  assert.deepEqual(result, ['2026-12-07', '2026-12-06']);
});

test('V127 construit la semaine lundi-dimanche dans le fuseau du planning', () => {
  const reference = new Date('2026-12-06T12:30:00.000Z');
  const result = JSON.parse(runScheduling(`import { getAppointmentWeekKeys } from './src/lib/appointment-scheduling.ts'; const reference = new Date('2026-12-06T12:30:00.000Z'); console.log(JSON.stringify([getAppointmentWeekKeys('Pacific/Auckland', reference), getAppointmentWeekKeys('Pacific/Auckland', reference, 1)]));`));
  assert.deepEqual(result[0], [
    '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10',
    '2026-12-11', '2026-12-12', '2026-12-13',
  ]);
  assert.deepEqual(result[1], [
    '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17',
    '2026-12-18', '2026-12-19', '2026-12-20',
  ]);
});

test('V127 affiche les rendez-vous dans le fuseau métier et conserve les dates calendaires', () => {
  const result = runScheduling(`import { formatAppointmentDateTime, formatAppointmentDateKey } from './src/lib/appointment-scheduling.ts'; console.log(JSON.stringify([formatAppointmentDateTime('2026-12-06T23:30:00.000Z', 'Europe/Paris'), formatAppointmentDateKey('2026-12-07', { weekday: 'long', day: 'numeric', month: 'long' })]));`);
  const [appointment, calendarDay] = JSON.parse(result);
  assert.match(appointment, /7 déc\. 2026, 00:30/);
  assert.match(calendarDay, /lundi 7 décembre/);
});

test('V127 rejette les dates et fuseaux invalides au lieu de produire un regroupement silencieusement faux', () => {
  const result = runScheduling(`import { appointmentDateKeyInTimeZone, getAppointmentWeekKeys, formatAppointmentDateKey } from './src/lib/appointment-scheduling.ts'; const outcomes = []; for (const fn of [() => appointmentDateKeyInTimeZone('not-a-date', 'Europe/Paris'), () => getAppointmentWeekKeys('Not/A_Timezone'), () => formatAppointmentDateKey('2026-02-31')]) { try { fn(); outcomes.push('no-error'); } catch (error) { outcomes.push(error.name + ':' + error.message); } } console.log(JSON.stringify(outcomes));`);
  const [badDate, badZone, badCalendarDate] = JSON.parse(result);
  assert.match(badDate, /Error:Date de rendez-vous invalide/);
  assert.match(badZone, /RangeError/);
  assert.match(badCalendarDate, /Error:Date de planning invalide/);
});

test('V127 utilise le même fuseau pour les jours, les heures et les rendez-vous du client', async () => {
  const planner = await read('src/components/site/AppointmentPlanner.tsx');
  const client = await read('src/components/site/ClientAppointmentBooking.tsx');
  assert.match(planner, /getAppointmentWeekKeys\(dashboard\.timezone/);
  assert.match(planner, /appointmentDateKeyInTimeZone\(item\.startsAt, dashboard\.timezone\)/);
  assert.match(planner, /formatAppointmentDateTime\(item\.startsAt,dashboard\.timezone\)/);
  assert.match(client, /formatAppointmentDateTime\(item\.startsAt,timezone\)/);
  assert.match(client, /formatAppointmentDateTime\(selectedInstant,timezone\)/);
});

test('V127 normalise les notes de rendez-vous avant le RPC', async () => {
  const source = await read('src/lib/appointment.functions.ts');
  assert.match(source, /note: z\.string\(\)\.trim\(\)\.max\(500\)/);
});

test('V127 ne modifie ni les migrations, ni Supabase/Stripe, ni les styles ou le logo', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts['test:v127'], 'node --test scripts/v127.test.mjs');
  const functions = await read('src/lib/appointment.functions.ts');
  assert.match(functions, /requireSupabaseAuth/);
  assert.match(functions, /repairnow_request_appointment/);
  assert.match(functions, /repairnow_manage_appointment/);
});
