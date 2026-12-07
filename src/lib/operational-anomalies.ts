export type AnomalyIntervention = { id: string; repairer_id: string; status: string; created_at: string };
export type AnomalyHistory = { intervention_id: string; status: string; created_at: string };
export type AnomalyProfile = { id: string; company: string; verified?: boolean };
export type OperationalAnomaly = {
  id: string; interventionId: string; partnerId: string; partner: string;
  severity: 'high' | 'medium'; code: 'stale_assigned' | 'stale_accepted' | 'stale_progress' | 'status_churn' | 'partner_backlog';
  title: string; detail: string; ageHours: number;
};

const HOUR = 3_600_000;
const ACTIVE = new Set(['assigned', 'accepted', 'in_progress']);
const THRESHOLDS: Record<string, number> = { assigned: 24, accepted: 48, in_progress: 72 };
const validTime = (value: string) => { const time = Date.parse(value); return Number.isFinite(time) ? time : null; };

/** Deterministic operational signals from existing intervention and status-history records. */
export function detectOperationalAnomalies(input: {
  interventions: AnomalyIntervention[]; history: AnomalyHistory[]; profiles: AnomalyProfile[];
}, now = Date.now()): OperationalAnomaly[] {
  const partnerById = new Map(input.profiles.map(profile => [profile.id, profile.company]));
  const historyById = new Map<string, AnomalyHistory[]>();
  for (const event of input.history) {
    const list = historyById.get(event.intervention_id) ?? [];
    list.push(event); historyById.set(event.intervention_id, list);
  }
  const alerts: OperationalAnomaly[] = [];
  const backlog = new Map<string, AnomalyIntervention[]>();
  for (const intervention of input.interventions) {
    if (!ACTIVE.has(intervention.status)) continue;
    const partner = partnerById.get(intervention.repairer_id) ?? 'Partenaire non identifié';
    const created = validTime(intervention.created_at);
    const events = historyById.get(intervention.id) ?? [];
    const matching = events.map(event => ({ ...event, time: validTime(event.created_at) }))
      .filter(event => event.status === intervention.status && event.time !== null && event.time <= now)
      .sort((a, b) => (b.time as number) - (a.time as number));
    const since = matching[0]?.time ?? (intervention.status === 'assigned' ? created : null);
    if (since !== null && since !== undefined && since <= now) {
      const ageHours = (now - since) / HOUR;
      const threshold = THRESHOLDS[intervention.status];
      if (threshold && ageHours >= threshold) {
        const code = intervention.status === 'assigned' ? 'stale_assigned' : intervention.status === 'accepted' ? 'stale_accepted' : 'stale_progress';
        alerts.push({ id: `${code}:${intervention.id}`, interventionId: intervention.id, partnerId: intervention.repairer_id, partner, severity: ageHours >= threshold * 2 ? 'high' : 'medium', code, title: intervention.status === 'assigned' ? 'Affectation sans prise en charge' : intervention.status === 'accepted' ? 'Démarrage à relancer' : 'Intervention sans évolution', detail: `${intervention.status} depuis ${Math.floor(ageHours)} h (repère : ${threshold} h)`, ageHours });
      }
    }
    const recentEvents = events.filter(event => { const time = validTime(event.created_at); return time !== null && time <= now && time >= now - 14 * 24 * HOUR; });
    if (recentEvents.length >= 6) alerts.push({ id: `status_churn:${intervention.id}`, interventionId: intervention.id, partnerId: intervention.repairer_id, partner, severity: 'medium', code: 'status_churn', title: 'Historique de statuts inhabituellement actif', detail: `${recentEvents.length} changements enregistrés sur 14 jours`, ageHours: 0 });
    const rows = backlog.get(intervention.repairer_id) ?? []; rows.push(intervention); backlog.set(intervention.repairer_id, rows);
  }
  for (const [partnerId, rows] of backlog) {
    if (rows.length < 3) continue;
    const oldest = rows.map(row => validTime(row.created_at)).filter((time): time is number => time !== null && time <= now).sort((a,b) => a-b)[0];
    if (oldest === undefined) continue;
    const ageHours = (now - oldest) / HOUR;
    if (ageHours >= 7 * 24) alerts.push({ id: `partner_backlog:${partnerId}`, interventionId: rows[0].id, partnerId, partner: partnerById.get(partnerId) ?? 'Partenaire non identifié', severity: 'high', code: 'partner_backlog', title: 'Portefeuille actif élevé et ancien', detail: `${rows.length} interventions actives ; la plus ancienne date de ${Math.floor(ageHours / 24)} jours`, ageHours });
  }
  return alerts.sort((a,b) => (a.severity === b.severity ? b.ageHours - a.ageHours : a.severity === 'high' ? -1 : 1));
}
