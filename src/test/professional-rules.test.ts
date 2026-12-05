import { describe,it,expect } from 'vitest';
import { escalationLevelsSchema } from '@/lib/security-rules';
import { nextInterventionStatuses,quoteSchema,canRespondToQuote,clientQuoteState,summarizeClientQuotes,summarizeProfessionalPerformance, recommendRepairers } from '@/lib/professional-rules';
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

describe('customer quote lifecycle',()=>{
  const now=Date.parse('2026-12-04T12:00:00Z');
  it('distinguishes an actionable quote from an expired or invalid one',()=>{
    expect(clientQuoteState({status:'sent',valid_until:'2026-12-04T13:00:00Z'},null,now)).toBe('awaiting_response');
    expect(clientQuoteState({status:'sent',valid_until:'2026-12-04T12:00:00Z'},null,now)).toBe('expired');
    expect(clientQuoteState({status:'sent',valid_until:'not-a-date'},null,now)).toBe('expired');
  });
  it('keeps accepted quotes payable until payment is confirmed',()=>{
    expect(clientQuoteState({status:'accepted',valid_until:'2026-12-01T00:00:00Z'},{status:'pending'},now)).toBe('accepted_payment_due');
    expect(clientQuoteState({status:'accepted',valid_until:'2026-12-01T00:00:00Z'},{status:'paid'},now)).toBe('paid');
  });
  it('summarizes client quote states using quote IDs, not array order',()=>{
    const result=summarizeClientQuotes([
      {id:'a',status:'sent',valid_until:'2026-12-05T00:00:00Z'},
      {id:'b',status:'sent',valid_until:'2026-12-01T00:00:00Z'},
      {id:'c',status:'accepted',valid_until:'2026-12-01T00:00:00Z'},
      {id:'d',status:'accepted',valid_until:'2026-12-01T00:00:00Z'},
      {id:'e',status:'declined',valid_until:'2026-12-01T00:00:00Z'},
    ],[{quote_id:'d',status:'paid'},{quote_id:'c',status:'pending'}],now);
    expect(result).toEqual({total:5,awaitingResponse:1,expired:1,paymentDue:1,paid:1,declined:1});
  });
});


describe('repairer recommendations',()=>{
  const request={category:'smartphone',brand:'Samsung',model:'Galaxy S24',issue:'écran cassé',city:'Bordeaux',postal_code:'33000'};
  it('ranks verified repairer candidates using specialty, locality and active workload',()=>{
    const result=recommendRepairers(request,[
      {id:'a',company:'Atelier éloigné',city:'Lyon',postal_code:'69000',specialties:['smartphone','Samsung'],activeInterventions:4},
      {id:'b',company:'Atelier local',city:'Bordeaux',postal_code:'33000',specialties:['smartphone','Samsung'],activeInterventions:1},
      {id:'c',company:'Atelier sans spécialité',city:'Bordeaux',postal_code:'33000',specialties:['électroménager'],activeInterventions:0},
    ]);
    expect(result[0]?.repairerId).toBe('b');
    expect(result[0]?.level).toBe('strong');
    expect(result[0]?.reasons).toContain('Même ville que le client');
  });
  it('does not claim distance and caps the shortlist',()=>{
    const result=recommendRepairers(request,Array.from({length:12},(_,index)=>({id:String(index),company:`Atelier ${index}`,city:'Paris',postal_code:'75000',specialties:['smartphone'],activeInterventions:0})),3);
    expect(result).toHaveLength(3);
    expect(result.every(item=>item.reasons.includes('Localisation différente ou non rapprochée'))).toBe(true);
  });
  it('normalizes accents and handles empty candidates',()=>{
    expect(recommendRepairers({...request,issue:'ecran casse'},[{id:'x',company:'Atelier',city:'Bordeaux',postal_code:'33000',specialties:['écran'],activeInterventions:0}])[0]?.level).not.toBe('weak');
    expect(recommendRepairers(request,[])).toEqual([]);
  });
});
