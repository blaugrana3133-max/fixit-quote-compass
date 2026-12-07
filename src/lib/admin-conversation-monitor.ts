export type MonitoredConversation = {
  interventionId: string;
  status: string;
  clientId: string | null;
  partnerUserId: string | null;
  lastMessageAt: string;
  messages: Array<{ sender_id: string; created_at: string }>;
};

export type ConversationAlert = {
  interventionId: string;
  level: 'warning' | 'urgent' | 'critical';
  ageHours: number;
  waitingFor: string;
  lastActivityAt: string;
  status: string;
};

const ACTIVE_STATUSES = new Set(['assigned', 'accepted', 'in_progress']);

/** Deterministic, read-only monitoring. It never sends a reminder or changes a case. */
export function buildConversationAlerts(
  conversations: MonitoredConversation[],
  now = Date.now(),
): ConversationAlert[] {
  return conversations.flatMap((conversation) => {
    if (!ACTIVE_STATUSES.has(conversation.status)) return [];
    const lastMessage = conversation.messages.at(-1);
    const lastActivityAt = lastMessage?.created_at ?? conversation.lastMessageAt;
    const timestamp = Date.parse(lastActivityAt);
    if (!Number.isFinite(timestamp) || timestamp > now) return [];
    const ageHours = Math.floor((now - timestamp) / 3_600_000);
    if (ageHours < 24) return [];

    const senderId = lastMessage?.sender_id;
    const waitingFor = senderId === conversation.clientId
      ? 'Réparateur partenaire'
      : senderId === conversation.partnerUserId
        ? 'Client'
        : senderId
          ? 'Client et partenaire'
          : 'Interlocuteur à identifier';
    const level: ConversationAlert['level'] = ageHours >= 72 ? 'critical' : ageHours >= 48 ? 'urgent' : 'warning';
    return [{ interventionId: conversation.interventionId, level, ageHours, waitingFor, lastActivityAt, status: conversation.status }];
  }).sort((a, b) => b.ageHours - a.ageHours);
}
