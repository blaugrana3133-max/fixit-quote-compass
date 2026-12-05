import { describe, expect, it } from 'vitest';
import { buildInterventionSlaDashboard, formatSlaDuration, INTERVENTION_ATTENTION_HOURS } from '@/lib/intervention-sla';

const now = Date.parse('2026-12-04T12:00:00.000Z');

describe('intervention SLA dashboard', () => {
  it('uses explicit internal attention thresholds per active status', () => {
    expect(INTERVENTION_ATTENTION_HOURS).toEqual({ assigned: 24, accepted: 48, in_progress: 72 });
  });

  it('flags assigned interventions at 24 hours and sorts overdue first', () => {
    const result = buildInterventionSlaDashboard([
      { id: 'later', status: 'assigned', created_at: '2026-12-04T00:00:00.000Z' },
      { id: 'overdue', status: 'assigned', created_at: '2026-12-03T11:00:00.000Z' },
    ], now);
    expect(result.overdueCount).toBe(1);
    expect(result.attention[0]?.id).toBe('overdue');
    expect(result.attention[0]?.overdue).toBe(true);
  });

  it('measures time in the current status from the latest matching history event', () => {
    const result = buildInterventionSlaDashboard([{
      id: 'a', status: 'in_progress', created_at: '2026-12-01T00:00:00.000Z',
      events: [
        { status: 'assigned', created_at: '2026-12-01T00:00:00.000Z' },
        { status: 'accepted', created_at: '2026-12-02T00:00:00.000Z' },
        { status: 'in_progress', created_at: '2026-12-04T10:00:00.000Z' },
      ],
    }], now);
    expect(result.attention[0]?.elapsedHours).toBe(2);
    expect(result.overdueCount).toBe(0);
  });

  it('uses the most recent matching event if a status appears more than once', () => {
    const result = buildInterventionSlaDashboard([{
      id: 'a', status: 'accepted', created_at: '2026-12-01T00:00:00.000Z',
      events: [
        { status: 'accepted', created_at: '2026-12-01T00:00:00.000Z' },
        { status: 'in_progress', created_at: '2026-12-02T00:00:00.000Z' },
        { status: 'accepted', created_at: '2026-12-04T00:00:00.000Z' },
      ],
    }], now);
    expect(result.attention[0]?.elapsedHours).toBe(12);
  });

  it('does not count closed or declined cases as active reminders', () => {
    const result = buildInterventionSlaDashboard([
      { id: 'done', status: 'completed', created_at: '2026-12-01T00:00:00.000Z' },
      { id: 'no', status: 'declined', created_at: '2026-12-01T00:00:00.000Z' },
    ], now);
    expect(result.activeCount).toBe(0);
    expect(result.attention).toHaveLength(0);
  });

  it('calculates average completion duration only from valid completion events', () => {
    const result = buildInterventionSlaDashboard([
      { id: 'done1', status: 'completed', created_at: '2026-12-02T12:00:00.000Z', events: [{ status: 'completed', created_at: '2026-12-04T12:00:00.000Z' }] },
      { id: 'done2', status: 'completed', created_at: '2026-12-03T12:00:00.000Z', events: [{ status: 'completed', created_at: '2026-12-04T00:00:00.000Z' }] },
      { id: 'bad', status: 'completed', created_at: '2026-12-03T12:00:00.000Z', events: [{ status: 'completed', created_at: '2026-12-02T00:00:00.000Z' }] },
    ], now);
    expect(result.completedSampleCount).toBe(2);
    expect(result.averageCompletionHours).toBe(30);
  });

  it('ignores missing, invalid and future start dates safely', () => {
    const result = buildInterventionSlaDashboard([
      { id: 'missing', status: 'assigned', created_at: 'not-a-date' },
      { id: 'future', status: 'accepted', created_at: '2026-12-05T00:00:00.000Z' },
    ], now);
    expect(result.invalidDates).toBe(2);
    expect(result.attention).toHaveLength(0);
  });

  it('formats durations without negative or non-finite values', () => {
    expect(formatSlaDuration(50.5)).toBe('2 j 2 h 30 min');
    expect(formatSlaDuration(1.25)).toBe('1 h 15 min');
    expect(formatSlaDuration(Number.NaN)).toBe('Durée indisponible');
  });
});
