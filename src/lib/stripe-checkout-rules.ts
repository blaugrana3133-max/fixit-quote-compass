export type PaidCheckoutSession = {
  id?: string;
  payment_status?: string;
  amount_total?: number | null;
  currency?: string | null;
  client_reference_id?: string | null;
  metadata?: { user_id?: string; quote_id?: string } | null;
};

/** Validate every server-created Checkout binding before recording a payment as paid. */
export function isValidPaidQuoteCheckoutSession(
  session: PaidCheckoutSession,
  expected: { sessionId: string; userId: string; quoteId: string; amountCents: number },
): boolean {
  return Number.isSafeInteger(expected.amountCents) && expected.amountCents > 0 &&
    session.id === expected.sessionId &&
    session.payment_status === 'paid' &&
    session.amount_total === expected.amountCents &&
    session.currency?.toLowerCase() === 'eur' &&
    session.client_reference_id === expected.userId &&
    session.metadata?.user_id === expected.userId &&
    session.metadata?.quote_id === expected.quoteId;
}
