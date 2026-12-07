import { describe, expect, it } from 'vitest';
import { activityRowsCsv } from '@/lib/professional-export';

describe('professional activity export', () => {
  it('exports a UTF-8 semicolon CSV with quoted cells', () => {
    const csv = activityRowsCsv([{ reference: 'RN-123', createdAt: '2026-12-01', status: 'completed', device: 'Téléphone; modèle "X"', quoteAmountCents: 12990, quoteStatus: 'accepted', paymentStatus: 'paid' }]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('"Téléphone; modèle ""X"""');
    expect(csv).toContain('"12990"');
  });
  it('neutralizes spreadsheet formulas from untrusted values', () => {
    const csv = activityRowsCsv([{ reference: '=HYPERLINK("https://example.test")', createdAt: '', status: '+cmd', device: '@SUM(1,1)' }]);
    expect(csv).toContain("'=HYPERLINK(");
    expect(csv).toContain('"\'+cmd"');
    expect(csv).toContain("'@SUM(");
  });
  it('handles empty exports', () => {
    expect(activityRowsCsv([]).split('\r\n')).toHaveLength(1);
  });
});
