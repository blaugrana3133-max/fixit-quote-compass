export type FollowUpQuote = {
  id: string;
  intervention_id: string;
  status: string;
  valid_until: string;
};

export type QuoteFollowUpItem = {
  id: string;
  interventionId: string;
  validUntil: string;
  hoursRemaining: number;
  kind: 'expires_soon' | 'expired';
};

const HOUR = 3_600_000;

/**
 * Builds a deterministic, read-only follow-up queue for sent quotes.
 * No email is sent and no quote status is changed by this rule.
 */
export function buildQuoteFollowUpQueue(quotes: FollowUpQuote[], now = Date.now(), windowHours = 48) {
  const items: QuoteFollowUpItem[] = [];
  let invalidDates = 0;

  for (const quote of quotes) {
    if (quote.status !== 'sent') continue;
    const expiresAt = Date.parse(quote.valid_until);
    if (!Number.isFinite(expiresAt)) {
      invalidDates += 1;
      continue;
    }
    const hoursRemaining = (expiresAt - now) / HOUR;
    if (hoursRemaining <= 0) {
      items.push({ id: quote.id, interventionId: quote.intervention_id, validUntil: new Date(expiresAt).toISOString(), hoursRemaining, kind: 'expired' });
    } else if (hoursRemaining <= windowHours) {
      items.push({ id: quote.id, interventionId: quote.intervention_id, validUntil: new Date(expiresAt).toISOString(), hoursRemaining, kind: 'expires_soon' });
    }
  }

  items.sort((a, b) => a.hoursRemaining - b.hoursRemaining);
  return {
    items,
    expiringSoonCount: items.filter(item => item.kind === 'expires_soon').length,
    expiredCount: items.filter(item => item.kind === 'expired').length,
    invalidDates,
  };
}

export function quoteFollowUpSubject(device: string) {
  return `Suivi de votre devis de réparation${device ? ` – ${device}` : ''}`;
}

export function quoteFollowUpBody(clientName: string, device: string, validUntil: string) {
  const expiry = new Date(validUntil);
  const dateLabel = Number.isFinite(expiry.getTime()) ? expiry.toLocaleString('fr-FR') : 'la date indiquée sur votre devis';
  return `Bonjour ${clientName},\n\nNous souhaitions savoir si vous aviez pu consulter notre devis concernant ${device || 'votre réparation'}. Celui-ci est valable jusqu’au ${dateLabel}.\n\nN’hésitez pas à nous contacter si vous avez une question ou souhaitez échanger avant de prendre votre décision.\n\nCordialement,\nVotre réparateur RepairNow`;
}
