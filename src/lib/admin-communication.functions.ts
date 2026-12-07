import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { authorize } from './security.server';

const interventionSchema = z.object({
  id: z.string().uuid(), request_id: z.string().uuid(), repairer_id: z.string().uuid(),
  client_id: z.string().uuid().nullable(), status: z.string(), created_at: z.string(),
});
const messageSchema = z.object({
  id: z.string().uuid(), intervention_id: z.string().uuid(), sender_id: z.string().uuid(),
  body: z.string(), created_at: z.string(),
});
const requestSchema = z.object({ id: z.string().uuid(), category: z.string().nullable(), brand: z.string().nullable(), model: z.string().nullable(), city: z.string().nullable() });
const partnerSchema = z.object({ id: z.string().uuid(), user_id: z.string().uuid(), company: z.string() });
type AdminDbResult = { data: unknown; error: { message: string } | null };
type AdminDbQuery = PromiseLike<AdminDbResult> & {
  select(columns: string): AdminDbQuery;
  order(column: string, options?: { ascending?: boolean }): AdminDbQuery;
  limit(count: number): AdminDbQuery;
  in(column: string, values: string[]): AdminDbQuery;
  eq(column: string, value: string): AdminDbQuery;
  maybeSingle(): Promise<AdminDbResult>;
  insert(values: Record<string, unknown>): AdminDbQuery;
};

export const adminConversationInbox = createServerFn({ method: 'GET' }).handler(async () => {
  const access = await authorize('remove');
  if (access.role !== 'admin') throw new Error('Accès réservé à l’administration RepairNow.');

  // Existing portal tables only: no new table, RPC, or migration is required.
  const db = supabaseAdmin as unknown as { from: (table: string) => AdminDbQuery };
  const [interventionsResult, messagesResult] = await Promise.all([
    db.from('repair_interventions').select('id,request_id,repairer_id,client_id,status,created_at').order('created_at', { ascending: false }).limit(2000),
    db.from('repair_messages').select('id,intervention_id,sender_id,body,created_at').order('created_at', { ascending: false }).limit(5000),
  ]);
  if (interventionsResult.error || messagesResult.error) throw new Error('Boîte de réception indisponible.');

  const interventions = z.array(interventionSchema).parse(interventionsResult.data ?? []);
  const messages = z.array(messageSchema).parse(messagesResult.data ?? []);
  const messageInterventionIds = new Set(messages.map(message => message.intervention_id));
  const conversations = interventions.filter(item => messageInterventionIds.has(item.id));
  const requestIds = [...new Set(conversations.map(item => item.request_id))];
  const repairerIds = [...new Set(conversations.map(item => item.repairer_id))];
  const [requestsResult, partnersResult] = await Promise.all([
    requestIds.length ? db.from('repair_requests').select('id,category,brand,model,city').in('id', requestIds) : Promise.resolve({ data: [], error: null }),
    repairerIds.length ? db.from('repairer_profiles').select('id,user_id,company').in('id', repairerIds) : Promise.resolve({ data: [], error: null }),
  ]);
  if (requestsResult.error || partnersResult.error) throw new Error('Informations des conversations indisponibles.');
  const requests = z.array(requestSchema).parse(requestsResult.data ?? []);
  const partners = z.array(partnerSchema).parse(partnersResult.data ?? []);
  const requestById = new Map(requests.map(item => [item.id, item]));
  const partnerById = new Map(partners.map(item => [item.id, item]));
  const messagesByIntervention = new Map<string, z.infer<typeof messageSchema>[]>();
  for (const message of messages) {
    const group = messagesByIntervention.get(message.intervention_id) ?? [];
    group.push(message);
    messagesByIntervention.set(message.intervention_id, group);
  }

  return {
    adminUserId: access.userId,
    conversations: conversations.map(intervention => {
      const thread = (messagesByIntervention.get(intervention.id) ?? []).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
      const request = requestById.get(intervention.request_id);
      const partner = partnerById.get(intervention.repairer_id);
      return {
        interventionId: intervention.id,
        status: intervention.status,
        clientId: intervention.client_id,
        partnerUserId: partner?.user_id ?? null,
        partnerName: partner?.company ?? 'Partenaire',
        device: [request?.category, request?.brand, request?.model].filter(Boolean).join(' · ') || 'Appareil non renseigné',
        city: request?.city ?? '',
        messages: thread,
        lastMessageAt: thread.at(-1)?.created_at ?? intervention.created_at,
      };
    }).sort((a, b) => Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt)),
  };
});

export const sendAdminConversationMessage = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => z.object({ interventionId: z.string().uuid(), body: z.string().trim().min(1).max(4000) }).parse(input))
  .handler(async ({ data }) => {
    const access = await authorize('remove');
    if (access.role !== 'admin') throw new Error('Envoi réservé à l’administration RepairNow.');
    const db = supabaseAdmin as unknown as { from: (table: string) => AdminDbQuery };
    const intervention = await db.from('repair_interventions').select('id,status').eq('id', data.interventionId).maybeSingle();
    if (intervention.error || !intervention.data || !['assigned', 'accepted', 'in_progress'].includes((intervention.data as { status: string }).status)) {
      throw new Error('Cette conversation est clôturée ou indisponible.');
    }
    const inserted = await db.from('repair_messages').insert({
      intervention_id: data.interventionId,
      sender_id: access.userId,
      body: data.body,
    }).select('id').maybeSingle();
    if (inserted.error || !(inserted.data as { id?: string } | null)?.id) throw new Error('Message non envoyé. Réessayez.');
    return { ok: true as const };
  });
