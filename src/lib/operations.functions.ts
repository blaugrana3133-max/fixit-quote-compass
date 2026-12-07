import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { preferencesSchema, defaultPreferences, escalationResolution, type DashboardRequest, type EscalationEntry } from './operations-rules';
import { escalationLevelsSchema } from './security-rules';
import { recommendRepairers } from './professional-rules';

export const escalationHistory = createServerFn({ method: 'POST' }).handler(async () => {
  const { authorize, actorHash } = await import('./security.server'); const { db } = await authorize('read');
  const since = new Date(Date.now() - 90 * 864e5).toISOString();
  const n = await db.from('quote_security_notifications').select('created_at,alert_id,user_id,escalation_level').eq('kind', 'escalated').gte('created_at', since).order('created_at', { ascending: false }).limit(200);
  if (n.error) throw new Error('Historique indisponible.');
  const ids = [...new Set((n.data ?? []).map(x => x.alert_id))];
  const [alerts, actions, settings] = await Promise.all([
    ids.length ? db.from('quote_security_alerts').select('id,status').in('id', ids) : Promise.resolve({ data: [] as { id: string; status: string }[], error: null }),
    ids.length ? db.from('quote_alert_actions').select('alert_id,status,comment_code,created_at').in('alert_id', ids).order('created_at') : Promise.resolve({ data: [] as { alert_id: string; status: string; comment_code: string | null; created_at: string }[], error: null }),
    db.from('quote_security_settings').select('reminder_hours,escalation_levels').eq('id', 1).maybeSingle(),
  ]);
  if (alerts.error || actions.error) throw new Error('Historique indisponible.');
  const parsed = escalationLevelsSchema.safeParse(settings.data?.escalation_levels ?? []); const levels = parsed.success ? parsed.data : [];
  return Promise.all((n.data ?? []).map(async (x): Promise<EscalationEntry> => {
    const status = alerts.data?.find(a => a.id === x.alert_id)?.status ?? 'open';
    const done = [...(actions.data ?? [])].reverse().find(a => a.alert_id === x.alert_id && a.status === 'resolved');
    return { at: x.created_at, alert: x.alert_id.slice(0, 8), level: x.escalation_level + 1, delayHours: levels[x.escalation_level]?.hours ?? settings.data?.reminder_hours ?? 24, responsible: (await actorHash('user:' + x.user_id)).slice(0, 12), resolution: escalationResolution(status, done?.comment_code), resolvedAt: status === 'resolved' ? done?.created_at ?? null : null };
  }));
});

export const requestsDashboard = createServerFn({ method: 'GET' }).handler(async () => {
  const { authorize } = await import('./security.server'); const { db } = await authorize('remove');
  const r = await db.from('repair_requests').select('id,created_at,status,brand,model,category,city,issue,postal_code').order('created_at', { ascending: false });
  if (r.error) throw new Error('Demandes indisponibles.');
  const ids = (r.data ?? []).map(x => x.id);
  const [i, profiles] = await Promise.all([
    ids.length ? db.from('repair_interventions').select('id,request_id,repairer_id,status,created_at').in('request_id', ids).order('created_at') : Promise.resolve({ data: [] as { id: string; request_id: string; repairer_id: string; status: string; created_at: string }[], error: null }),
    db.from('repairer_profiles').select('id,company,city,postal_code,specialties').eq('verified', true),
  ]);
  if (i.error || profiles.error) throw new Error('Données d’attribution indisponibles.');
  const interventionIds = (i.data ?? []).map(item => item.id);
  const history = interventionIds.length
    ? await db.from('repair_intervention_history').select('intervention_id,status,created_at').in('intervention_id', interventionIds).order('created_at', { ascending: true }).limit(20000)
    : { data: [] as { intervention_id: string; status: string; created_at: string }[], error: null };
  if (history.error) throw new Error('Historique des interventions indisponible.');
  const profileById = new Map((profiles.data ?? []).map(profile => [profile.id, profile]));
  const historyByIntervention = new Map<string, { status: string; created_at: string }[]>();
  for (const event of history.data ?? []) {
    const events = historyByIntervention.get(event.intervention_id) ?? [];
    events.push({ status: event.status, created_at: event.created_at });
    historyByIntervention.set(event.intervention_id, events);
  }
  const activeByRepairer = new Map<string, number>();
  const metricsByRepairer = new Map<string, { active: number; total: number; completed: number; declined: number }>();
  for (const intervention of i.data ?? []) {
    const metrics = metricsByRepairer.get(intervention.repairer_id) ?? { active: 0, total: 0, completed: 0, declined: 0 };
    metrics.total += 1;
    if (['assigned', 'accepted', 'in_progress'].includes(intervention.status)) {
      metrics.active += 1;
      activeByRepairer.set(intervention.repairer_id, (activeByRepairer.get(intervention.repairer_id) ?? 0) + 1);
    }
    if (intervention.status === 'completed') metrics.completed += 1;
    if (intervention.status === 'declined') metrics.declined += 1;
    metricsByRepairer.set(intervention.repairer_id, metrics);
  }
  const verifiedRepairers = (profiles.data ?? []).map(profile => {
    const metrics = metricsByRepairer.get(profile.id) ?? { active: 0, total: 0, completed: 0, declined: 0 };
    return { ...profile, activeInterventions: metrics.active, totalInterventions: metrics.total, completedInterventions: metrics.completed, declinedInterventions: metrics.declined };
  });
  const completedAssignments = (i.data ?? []).filter(item => item.status === 'completed').map(item => ({ request_id: item.request_id, repairer_id: item.repairer_id, status: item.status }));
  const partnerProfiles = (profiles.data ?? []).map(profile => ({ id: profile.id, company: profile.company }));
  const requests = (r.data ?? []).map((x): DashboardRequest => {
    const latest = [...(i.data ?? [])].reverse().find(v => v.request_id === x.id);
    const partner = latest ? profileById.get(latest.repairer_id) : undefined;
    return {
      id: x.id, at: x.created_at,
      status: latest?.status ?? x.status,
      brand: x.brand, model: x.model, category: x.category, city: x.city,
      intervention: latest ? {
        id: latest.id,
        repairerId: latest.repairer_id,
        repairerName: partner?.company ?? 'Partenaire',
        status: latest.status,
        createdAt: latest.created_at,
        events: historyByIntervention.get(latest.id) ?? [],
      } : null,
      recommendations: recommendRepairers({ category: x.category, brand: x.brand, model: x.model, issue: x.issue, city: x.city, postal_code: x.postal_code }, verifiedRepairers),
    };
  });
  return { requests, completedAssignments, partnerProfiles };
});

export const notificationPreferences = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => preferencesSchema.optional().parse(d)).handler(async ({ data, context }) => {
  const db = context.supabase;
  if (data) { const s = await db.from('repairer_notification_preferences').upsert({ user_id: context.userId, ...data, updated_at: new Date().toISOString() }); if (s.error) throw new Error('Un profil réparateur est requis pour enregistrer vos préférences.'); return data; }
  const r = await db.from('repairer_notification_preferences').select('new_intervention,quote_response,intervention_reminder').eq('user_id', context.userId).maybeSingle();
  return r.data ?? defaultPreferences;
});

export const markRepairerNotificationRead = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d)).handler(async ({ data, context }) => {
  const r = await context.supabase.from('repairer_notifications').update({ read_at: new Date().toISOString() }).eq('id', data.id).eq('user_id', context.userId).is('read_at', null);
  if (r.error) throw new Error('Notification indisponible.');
  return true;
});


export const markAllRepairerNotificationsRead = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const r = await context.supabase
    .from('repairer_notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', context.userId)
    .is('read_at', null);
  if (r.error) throw new Error('Notifications indisponibles.');
  return true;
});
