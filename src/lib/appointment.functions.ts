import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

const availabilityRow = z.object({
  weekday: z.number().int().min(0).max(6),
  start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  enabled: z.boolean(),
});
const appointmentRow = z.object({
  id: z.string().uuid(), interventionId: z.string().uuid(), startsAt: z.string(),
  durationMinutes: z.number().int(), status: z.enum(['requested','confirmed','declined','cancelled']),
  note: z.string(), createdAt: z.string(),
});
const dashboardSchema = z.object({
  role: z.enum(['repairer','client']), timezone: z.string(),
  availability: z.array(availabilityRow), appointments: z.array(appointmentRow),
});
type RpcClient = { rpc(name: string, args: Record<string, unknown>): Promise<{ data: unknown; error: { message: string } | null }> };
async function appointmentRpc(name: string, args: Record<string, unknown>) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await (supabaseAdmin as unknown as RpcClient).rpc(name, args);
  if (result.error) {
    console.error(`RepairNow appointment operation failed: ${name}`, result.error.message);
    throw new Error('Opération de rendez-vous indisponible. Vérifiez que la migration V98 a été appliquée.');
  }
  return result.data;
}

export const getAppointmentDashboard = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ interventionId: z.string().uuid().nullable() }).parse(d))
  .handler(async ({ data, context }) => dashboardSchema.parse(await appointmentRpc('repairnow_appointment_dashboard', {
    p_user: context.userId, p_intervention: data.interventionId,
  })));

export const saveAppointmentAvailability = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ timezone: z.string().min(1).max(100), rows: z.array(availabilityRow).max(7) }).parse(d))
  .handler(async ({ data, context }) => {
    const result = await appointmentRpc('repairnow_save_appointment_availability', {
      p_user: context.userId, p_timezone: data.timezone, p_rows: data.rows,
    });
    if (result !== true) throw new Error('Enregistrement des disponibilités impossible.');
    return { ok: true };
  });

export const requestRepairAppointment = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    interventionId: z.string().uuid(), startsAt: z.string().datetime(),
    durationMinutes: z.number().int().min(15).max(480).multipleOf(15), note: z.string().trim().max(500),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const id = z.string().uuid().parse(await appointmentRpc('repairnow_request_appointment', {
      p_user: context.userId, p_intervention: data.interventionId,
      p_starts_at: data.startsAt, p_duration: data.durationMinutes, p_note: data.note,
    }));
    return { id };
  });

export const manageRepairAppointment = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), action: z.enum(['confirm','decline','cancel']) }).parse(d))
  .handler(async ({ data, context }) => {
    const result = await appointmentRpc('repairnow_manage_appointment', {
      p_user: context.userId, p_appointment: data.id, p_action: data.action,
    });
    if (result !== true) throw new Error('Action refusée : rendez-vous déjà modifié ou non autorisé.');
    return { ok: true };
  });
