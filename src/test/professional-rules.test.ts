import { describe,it,expect } from 'vitest';
import { escalationLevelsSchema } from '@/lib/security-rules';
import { nextInterventionStatuses,quoteSchema,canRespondToQuote } from '@/lib/professional-rules';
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