
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { isValidPaidQuoteCheckoutSession } from './stripe-checkout-rules';

type RpcClient = {
  rpc(name: string, args: Record<string, unknown>): Promise<{ data: unknown; error: { message: string } | null }>;
};
async function adminRpc(name: string, args: Record<string, unknown>) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const db = supabaseAdmin as unknown as RpcClient;
  const result = await db.rpc(name, args);
  if (result.error) throw new Error('Action indisponible. Réessayez.');
  return result.data;
}

export const getInterventionMessages = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ interventionId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const rows = await adminRpc('repairnow_list_messages', { p_user: context.userId, p_intervention: data.interventionId });
    return z.array(z.object({
      id: z.string().uuid(), sender_id: z.string().uuid(), body: z.string(), created_at: z.string(),
    })).parse(rows);
  });

export const sendInterventionMessage = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    interventionId: z.string().uuid(), body: z.string().trim().min(1).max(4000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await adminRpc('repairnow_send_message', {
      p_user: context.userId, p_intervention: data.interventionId, p_body: data.body,
    });
    return { ok: true };
  });

export const createInterventionVideoRoom = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ interventionId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const room = await adminRpc('repairnow_video_room', {
      p_user: context.userId, p_intervention: data.interventionId,
    });
    const roomKey = z.string().uuid().parse(room);
    return { url: `https://meet.jit.si/RepairNow-${roomKey}` };
  });

export const createQuoteCheckout = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ quoteId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const secret = process.env['STRIPE_SECRET_KEY'];
    const appUrl = (process.env['APP_URL'] || process.env['VITE_SITE_URL'] || '').replace(/\/+$/, '');
    if (!secret || !/^https:\/\/[^/]+$/.test(appUrl)) {
      throw new Error('Le paiement en ligne n’est pas encore configuré. Contactez RepairNow pour connaître les modalités de règlement.');
    }
    const quote = await context.supabase.from('repair_quotes')
      .select('id,amount_cents,description,status,intervention_id')
      .eq('id', data.quoteId).maybeSingle();
    if (quote.error || !quote.data || quote.data.status !== 'accepted' ||
        !Number.isSafeInteger(quote.data.amount_cents) || quote.data.amount_cents <= 0) {
      throw new Error('Ce devis ne peut pas être réglé.');
    }
    const intervention = await context.supabase.from('repair_interventions')
      .select('id,client_id').eq('id', quote.data.intervention_id).maybeSingle();
    if (intervention.error || intervention.data?.client_id !== context.userId) throw new Error('Paiement non autorisé.');

    const form = new URLSearchParams();
    form.set('mode', 'payment');
    form.set('success_url', `${appUrl}/paiement-confirme?session_id={CHECKOUT_SESSION_ID}`);
    form.set('cancel_url', `${appUrl}/mes-devis`);
    form.set('client_reference_id', context.userId);
    form.set('metadata[quote_id]', quote.data.id);
    form.set('metadata[user_id]', context.userId);
    form.set('line_items[0][quantity]', '1');
    form.set('line_items[0][price_data][currency]', 'eur');
    form.set('line_items[0][price_data][unit_amount]', String(quote.data.amount_cents));
    form.set('line_items[0][price_data][product_data][name]', 'Réparation RepairNow');
    form.set('line_items[0][price_data][product_data][description]', quote.data.description.slice(0, 500));

    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    });
    const session = await response.json() as { id?: string; url?: string; error?: { message?: string } };
    if (!response.ok || !session.id || !session.url) {
      console.error('Stripe checkout creation failed', response.status);
      throw new Error('La création du paiement a échoué. Réessayez plus tard.');
    }
    const recorded = await adminRpc('repairnow_record_checkout', {
      p_user: context.userId, p_quote: quote.data.id, p_session: session.id, p_amount: quote.data.amount_cents,
    });
    if (recorded !== true) throw new Error('Impossible d’associer ce paiement au devis.');
    return { url: session.url };
  });

export const verifyQuoteCheckout = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ sessionId: z.string().regex(/^cs_(test|live)_[A-Za-z0-9]+$/) }).parse(d))
  .handler(async ({ data, context }) => {
    const secret = process.env['STRIPE_SECRET_KEY'];
    if (!secret) throw new Error('Vérification du paiement indisponible.');
    const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(data.sessionId)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const session = await response.json() as {
      id?: string; payment_status?: string; amount_total?: number | null; currency?: string | null;
      client_reference_id?: string | null; metadata?: { user_id?: string; quote_id?: string };
    };
    if (!response.ok || !session.metadata?.quote_id) return { paid: false };
    const quote = await context.supabase.from('repair_quotes')
      .select('id,amount_cents,status,intervention_id')
      .eq('id', session.metadata.quote_id).maybeSingle();
    if (quote.error || !quote.data || quote.data.status !== 'accepted') return { paid: false };
    const intervention = await context.supabase.from('repair_interventions')
      .select('id,client_id').eq('id', quote.data.intervention_id).maybeSingle();
    if (intervention.error || intervention.data?.client_id !== context.userId ||
        !isValidPaidQuoteCheckoutSession(session, {
          sessionId: data.sessionId, userId: context.userId, quoteId: quote.data.id, amountCents: quote.data.amount_cents,
        })) return { paid: false };
    const marked = await adminRpc('repairnow_mark_checkout_paid', {
      p_user: context.userId, p_quote: session.metadata.quote_id, p_session: data.sessionId,
    });
    return { paid: marked === true };
  });
