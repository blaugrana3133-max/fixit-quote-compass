/** Minimal, spreadsheet-safe activity export for the authenticated professional workspace. */
export type ActivityExportRow = {
  reference: string;
  createdAt: string;
  status: string;
  device: string;
  quoteAmountCents?: number | null;
  quoteStatus?: string | null;
  paymentStatus?: string | null;
};

function safeCell(value: unknown): string {
  let text = value == null ? '' : String(value);
  // Prevent CSV/Excel formula execution for untrusted values originating in user data.
  if (/^[\s\u0000-\u001f]*[=+@-]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function activityRowsCsv(rows: ActivityExportRow[], currency = 'EUR'): string {
  const header = ['Référence', 'Créé le', 'Statut intervention', 'Appareil', 'Montant devis (centimes)', 'Statut devis', 'Statut paiement', 'Devise'];
  const body = rows.map(row => [
    row.reference,
    row.createdAt,
    row.status,
    row.device,
    row.quoteAmountCents == null ? '' : String(Math.round(row.quoteAmountCents)),
    row.quoteStatus ?? '',
    row.paymentStatus ?? '',
    currency,
  ]);
  return `\uFEFF${[header, ...body].map(line => line.map(safeCell).join(';')).join('\r\n')}`;
}
