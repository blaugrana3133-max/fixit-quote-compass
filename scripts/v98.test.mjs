import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('V98 adds database-backed shared appointment scheduling tables and indexes', () => {
  const sql = read('drizzle/migrations/0019_shared_appointments.sql');
  assert.match(sql, /CREATE TABLE public\.repair_appointments/);
  assert.match(sql, /CREATE TABLE public\.repairer_weekly_availability/);
  assert.match(sql, /CREATE TABLE public\.repairer_appointment_settings/);
  assert.match(sql, /repair_appointments_repairer_start_idx/);
});
test('V98 restricts direct table access and exposes only service-role RPC execution', () => {
  const sql = read('drizzle/migrations/0019_shared_appointments.sql');
  assert.match(sql, /ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /REVOKE ALL ON public\.repairer_appointment_settings, public\.repairer_weekly_availability, public\.repair_appointments FROM anon, authenticated/);
  assert.match(sql, /TO service_role/);
});
test('V98 authorizes clients and verified repairers before returning their appointment dashboard', () => {
  const sql = read('drizzle/migrations/0019_shared_appointments.sql');
  assert.match(sql, /repairnow_appointment_dashboard/);
  assert.match(sql, /rp\.user_id=p_user AND rp\.verified=true/);
  assert.match(sql, /i\.client_id=p_user/);
});
test('V98 validates weekly availability and client appointment requests on the server', () => {
  const sql = read('drizzle/migrations/0019_shared_appointments.sql');
  assert.match(sql, /repairnow_save_appointment_availability/);
  assert.match(sql, /repairnow_request_appointment/);
  assert.match(sql, /p_starts_at<=now\(\)/);
  assert.match(sql, /v_local_start::time<v_window\.starts_at/);
});
test('V98 serializes booking writes per repairer and rejects overlapping active appointments', () => {
  const sql = read('drizzle/migrations/0019_shared_appointments.sql');
  assert.match(sql, /pg_advisory_xact_lock\(hashtextextended\(v_repairer::text,0\)\)/);
  assert.match(sql, /a\.status IN \('requested','confirmed'\)/);
  assert.match(sql, /p_starts_at<a\.starts_at\+make_interval/);
});
test('V98 lets repairers confirm or decline requests and clients cancel future appointments', () => {
  const sql = read('drizzle/migrations/0019_shared_appointments.sql');
  assert.match(sql, /p_action='confirm'/);
  assert.match(sql, /p_action='decline'/);
  assert.match(sql, /p_action='cancel'/);
  assert.match(sql, /v_row.status='confirmed'/);
});
test('V98 connects the verified professional planning screen to authenticated server functions', () => {
  const component = read('src/components/site/AppointmentPlanner.tsx');
  assert.match(component, /getAppointmentDashboard/);
  assert.match(component, /saveAppointmentAvailability/);
  assert.match(component, /manageRepairAppointment/);
  assert.doesNotMatch(component, /localStorage/);
});
test('V98 adds client-side booking requests to active interventions', () => {
  const workspace = read('src/components/site/ProfessionalWorkspace.tsx');
  const component = read('src/components/site/ClientAppointmentBooking.tsx');
  assert.match(workspace, /<ClientAppointmentBooking interventionId=\{i\.id\}/);
  assert.match(component, /requestRepairAppointment/);
  assert.match(component, /En attente de confirmation/);
  assert.match(component, /Annuler/);
});
test('V98 server functions validate all appointment inputs and require authentication', () => {
  const functions = read('src/lib/appointment.functions.ts');
  assert.match(functions, /middleware\(\[requireSupabaseAuth\]\)/);
  assert.match(functions, /z\.string\(\)\.datetime\(\)/);
  assert.match(functions, /multipleOf\(15\)/);
  assert.match(functions, /z\.enum\(\['confirm','decline','cancel'\]\)/);
});
