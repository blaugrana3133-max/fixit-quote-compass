export type AppointmentStatus = 'proposed' | 'confirmed' | 'cancelled';
export type RepairAppointment = { id: string; interventionId: string; startsAt: string; durationMinutes: number; status: AppointmentStatus; note: string; createdAt: string };
export type WeeklyAvailability = { weekday: number; start: string; end: string; enabled: boolean };

/** Return a stable YYYY-MM-DD key for an instant in the repairer's timezone. */
export function appointmentDateKeyInTimeZone(value: string, timezone: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error('Date de rendez-vous invalide.');
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const get = (type: string) => parts.find(part => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Format an appointment instant in the timezone used by the repairer's schedule. */
export function formatAppointmentDateTime(value: string, timezone: string, locale = 'fr-FR'): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error('Date de rendez-vous invalide.');
  return new Intl.DateTimeFormat(locale, {
    timeZone: timezone, weekday: 'short', day: 'numeric', month: 'short',
    year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date);
}

/** Build the Monday-to-Sunday calendar keys in the repairer's timezone, not the browser timezone. */
export function getAppointmentWeekKeys(timezone: string, referenceDate = new Date(), weekOffset = 0): string[] {
  if (!Number.isFinite(referenceDate.getTime()) || !Number.isInteger(weekOffset)) {
    throw new Error('Semaine de planning invalide.');
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(referenceDate);
  const get = (type: string) => Number(parts.find(part => part.type === type)?.value);
  const year = get('year'), month = get('month'), day = get('day');
  if (![year, month, day].every(Number.isFinite)) throw new Error('Fuseau horaire invalide.');
  const monday = new Date(Date.UTC(year, month - 1, day));
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7) + weekOffset * 7);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setUTCDate(monday.getUTCDate() + index);
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
  });
}

/** Format a date-only calendar key without shifting it through the device timezone. */
export function formatAppointmentDateKey(dateKey: string, options: Intl.DateTimeFormatOptions = {}): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) throw new Error('Date de planning invalide.');
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dateKey) throw new Error('Date de planning invalide.');
  return new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...options }).format(date);
}

function validDate(value: string): number | null {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function validClock(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const h = Number(match[1]), m = Number(match[2]);
  return h <= 23 && m <= 59 ? h * 60 + m : null;
}
export function validateWeeklyAvailability(rows: WeeklyAvailability[]): WeeklyAvailability[] {
  if (!Array.isArray(rows) || rows.length > 7) throw new Error('Disponibilités invalides.');
  const seen = new Set<number>();
  return rows.map(row => {
    if (!Number.isInteger(row.weekday) || row.weekday < 0 || row.weekday > 6 || seen.has(row.weekday)) throw new Error('Chaque jour doit être unique et compris entre lundi et dimanche.');
    seen.add(row.weekday);
    const start = validClock(row.start), end = validClock(row.end);
    if (start === null || end === null || end <= start) throw new Error('Les horaires de disponibilité sont invalides.');
    return { ...row, enabled: Boolean(row.enabled) };
  });
}
export function createAppointment(input: Omit<RepairAppointment, 'status'>, existing: RepairAppointment[], availability: WeeklyAvailability[], now = Date.now()): RepairAppointment {
  if (!input.interventionId.trim() || input.interventionId.length > 128) throw new Error('Référence d’intervention invalide.');
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 15 || input.durationMinutes > 480 || input.durationMinutes % 15 !== 0) throw new Error('La durée doit être comprise entre 15 minutes et 8 heures, par pas de 15 minutes.');
  if (input.note.length > 500) throw new Error('La note est trop longue.');
  const start = validDate(input.startsAt);
  if (start === null || start <= now) throw new Error('Le rendez-vous doit être fixé dans le futur.');
  const end = start + input.durationMinutes * 60_000;
  const date = new Date(start);
  const day = (date.getDay() + 6) % 7;
  const window = availability.find(item => item.weekday === day && item.enabled);
  const startClock = date.getHours() * 60 + date.getMinutes();
  const endDate = new Date(end);
  const endClock = endDate.getHours() * 60 + endDate.getMinutes();
  if (!window || validClock(window.start) === null || validClock(window.end) === null || startClock < validClock(window.start)! || endDate.toDateString() !== date.toDateString() || endClock > validClock(window.end)!) throw new Error('Ce créneau est en dehors des disponibilités configurées.');
  const conflict = existing.some(item => item.status !== 'cancelled' && (() => { const otherStart = validDate(item.startsAt); if (otherStart === null) return false; const otherEnd = otherStart + item.durationMinutes * 60_000; return start < otherEnd && end > otherStart; })());
  if (conflict) throw new Error('Ce créneau chevauche déjà un autre rendez-vous actif.');
  return { ...input, status: 'proposed' };
}
export function updateAppointmentStatus(items: RepairAppointment[], id: string, status: AppointmentStatus): RepairAppointment[] {
  const target = items.find(item => item.id === id);
  if (!target) throw new Error('Rendez-vous introuvable.');
  if (target.status === 'cancelled' && status !== 'cancelled') throw new Error('Un rendez-vous annulé ne peut pas être réactivé ; créez-en un nouveau.');
  return items.map(item => item.id === id ? { ...item, status } : item);
}
export function readAppointments(value: string | null): RepairAppointment[] {
  if (!value) return [];
  try { const parsed: unknown = JSON.parse(value); if (!Array.isArray(parsed)) return []; return parsed.filter((item): item is RepairAppointment => item && typeof item.id === 'string' && typeof item.interventionId === 'string' && typeof item.startsAt === 'string' && ['proposed','confirmed','cancelled'].includes(item.status) && Number.isInteger(item.durationMinutes)); } catch { return []; }
}
