export type FollowUpEvent = { status: string; created_at: string };
export type FollowUpRequest = {
  id: string;
  at: string;
  status: string;
  brand: string;
  model: string;
  city: string;
  intervention?: {
    id: string;
    repairerId: string;
    repairerName: string;
    status: string;
    createdAt: string;
    events: FollowUpEvent[];
  } | null;
};

export type FollowUpAction = {
  requestId: string;
  interventionId: string | null;
  status: string;
  partnerName: string | null;
  device: string;
  city: string;
  elapsedHours: number;
  thresholdHours: number;
  priority: 'normal' | 'high' | 'urgent';
  action: 'assign_partner' | 'find_replacement' | 'confirm_acceptance' | 'request_progress';
  reason: string;
};

const thresholds: Record<string, number> = {
  nouvelle: 24,
  assigned: 24,
  accepted: 48,
  in_progress: 72,
  declined: 0,
};

function parsedTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

function stageStart(request: FollowUpRequest): number | null {
  const intervention = request.intervention;
  if (!intervention) return parsedTime(request.at);
  const events = intervention.events
    .map(event => ({ status: event.status, time: parsedTime(event.created_at) }))
    .filter((event): event is { status: string; time: number } => event.time !== null)
    .sort((a, b) => a.time - b.time);
  const latest = [...events].reverse().find(event => event.status === intervention.status);
  return latest?.time ?? parsedTime(intervention.createdAt);
}

export function buildFollowUpQueue(requests: FollowUpRequest[], now = Date.now()): FollowUpAction[] {
  const result: FollowUpAction[] = [];
  for (const request of requests) {
    const status = request.intervention?.status ?? request.status;
    if (!Object.hasOwn(thresholds, status) || status === 'completed') continue;
    const start = stageStart(request);
    if (start === null || start > now) continue;
    const thresholdHours = thresholds[status];
    const elapsedHours = Math.max(0, (now - start) / 3_600_000);
    if (status !== 'declined' && elapsedHours < thresholdHours) continue;

    const action: FollowUpAction['action'] = status === 'nouvelle'
      ? 'assign_partner'
      : status === 'declined'
        ? 'find_replacement'
        : status === 'assigned'
          ? 'confirm_acceptance'
          : 'request_progress';
    const reason = status === 'nouvelle'
      ? 'Demande sans partenaire attribué depuis plus de 24 h'
      : status === 'declined'
        ? 'Le partenaire a refusé : un nouveau partenaire doit être choisi'
        : status === 'assigned'
          ? 'Confirmation du partenaire attendue depuis plus de 24 h'
          : status === 'accepted'
            ? 'Prise en charge à vérifier après 48 h sans changement de statut'
            : 'Mise à jour de progression attendue après 72 h';
    result.push({
      requestId: request.id,
      interventionId: request.intervention?.id ?? null,
      status,
      partnerName: request.intervention?.repairerName ?? null,
      device: `${request.brand} ${request.model}`.trim(),
      city: request.city,
      elapsedHours,
      thresholdHours,
      priority: status === 'declined' || elapsedHours >= thresholdHours * 2 ? 'urgent' : elapsedHours >= thresholdHours * 1.5 ? 'high' : 'normal',
      action,
      reason,
    });
  }
  return result.sort((a, b) => {
    const rank = (value: FollowUpAction['priority']) => value === 'urgent' ? 0 : value === 'high' ? 1 : 2;
    return rank(a.priority) - rank(b.priority) || b.elapsedHours - a.elapsedHours;
  });
}

export function followUpMessage(item: FollowUpAction): string {
  const greeting = item.partnerName ? `Bonjour ${item.partnerName},` : 'Bonjour,';
  const request = item.requestId.slice(0, 8);
  if (item.action === 'confirm_acceptance') return `${greeting}\nPouvez-vous nous confirmer la bonne prise en charge du dossier ${request} (${item.device}, ${item.city}) et nous indiquer le délai prévisionnel ?\nMerci,\nRepairNow`;
  if (item.action === 'request_progress') return `${greeting}\nPouvez-vous nous transmettre un point d'avancement pour le dossier ${request} (${item.device}, ${item.city}), ainsi qu'un délai prévisionnel à communiquer au client ?\nMerci,\nRepairNow`;
  if (item.action === 'find_replacement') return `Dossier ${request} (${item.device}, ${item.city}) : le partenaire précédent a refusé. Sélectionner un autre partenaire et confirmer sa disponibilité avant attribution.`;
  return `Dossier ${request} (${item.device}, ${item.city}) : demande à attribuer. Vérifier les partenaires adaptés et leur disponibilité avant attribution.`;
}
