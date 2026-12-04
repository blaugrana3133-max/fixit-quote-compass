import { describe,it,expect } from 'vitest';
import { escalationLevelsSchema } from '@/lib/security-rules';
import { nextInterventionStatuses,quoteSchema,canRespondToQuote,summarizeProfessionalPerformance } from '@/lib/professional-rules';
describe('escalation configuration',()=>{
  const id='11111111-1111-4111-8111-111111111111';
  it('stores distinct delays and recipients for every level',()=>expect(escalationLevelsSchema.parse([{hours:24,recipients:[id]},{hours:48,recipients:[id]}]).map(l=>l.hours)).toEqual([24,48]));
  it('rejects levels without recipients',()=>expect(escalationLevelsSchema.safeParse([{hours:24,recipients:[]}]).success).toBe(false));
  it('rejects non-increasing delays',()=>expect(escalationLevelsSchema.safeParse([{hours:48,recipients:[id]},{hours:24,recipients:[id]}]).success).toBe(false));
});
describe('professional workflow',()=>{
  it('only allows acceptance or rejection of assigned interventions',()=>expect(nextInterventionStatuses('assigned')).toEqual(['accepted','declined']));
  it('cannot change completed interventions',()=>expect(nextInterventionStatuses('completed')).toEqual([]));
  it('stores quotes as integer cents and rejects invalid amounts',()=>{const q={interventionId:'11111111-1111-4111-8111-111111111111',amountCents:12550,description:'Remplacement écran',validUntil:'2026-12-01T00:00:00Z'};expect(quoteSchema.parse(q).amountCents).toBe(12550);expect(quoteSchema.safeParse({...q,amountCents:0}).success).toBe(false);expect(quoteSchema.safeParse({...q,amountCents:1.5}).success).toBe(false);});
  it('does not accept expired or previously accepted quotes',()=>{const expiry='2026-12-01T00:00:00Z';expect(canRespondToQuote('sent',expiry,Date.parse(expiry)-1)).toBe(true);expect(canRespondToQuote('sent',expiry,Date.parse(expiry))).toBe(false);expect(canRespondToQuote('accepted',expiry,0)).toBe(false);});
});

describe('professional performance metrics',()=>{
  const now=Date.parse('2026-12-03T12:00:00Z');
  it('counts only recorded intervention statuses and current-month activity',()=>{
    const result=summarizeProfessionalPerformance([
      {status:'assigned',created_at:'2026-12-01T10:00:00Z'},
      {status:'in_progress',created_at:'2026-12-02T10:00:00Z'},
      {status:'completed',created_at:'2026-11-30T10:00:00Z'},
      {status:'declined',created_at:'2026-12-03T10:00:00Z'},
    ],now);
    expect(result).toEqual({total:4,active:2,completed:1,declined:1,thisMonth:3,completionRate:25});
  });
  it('returns a zero completion rate when there are no interventions',()=>{
    expect(summarizeProfessionalPerformance([],now).completionRate).toBe(0);
  });
});
