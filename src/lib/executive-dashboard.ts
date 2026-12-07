export type ExecutivePayment = { id?: string; quote_id: string; amount_cents: number; status: string; paid_at: string | null; created_at: string };
export type ExecutiveQuote = { id: string; intervention_id: string; amount_cents: number; status: string };
export type ExecutiveIntervention = { id: string; repairer_id: string; status: string; created_at: string };
export type ExecutiveProfile = { id: string; company: string };
const dateOf = (value: string | null | undefined) => { const n = Date.parse(value ?? ''); return Number.isFinite(n) ? n : null; };
const amountOf = (value: number) => Number.isSafeInteger(value) && value > 0 ? value : 0;
const keyOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
export function summarizeExecutiveDashboard(input: { payments: ExecutivePayment[]; quotes: ExecutiveQuote[]; interventions: ExecutiveIntervention[]; profiles: ExecutiveProfile[] }, now = Date.now()) {
  const quoteIds = new Set(input.quotes.map(q => q.id));
  const paidByQuote = new Set<string>();
  const paid = input.payments.filter(p => p.status === 'paid' && quoteIds.has(p.quote_id)).filter(p => { if (paidByQuote.has(p.quote_id)) return false; paidByQuote.add(p.quote_id); return true; }).map(p => ({ amount: amountOf(p.amount_cents), time: dateOf(p.paid_at ?? p.created_at), quoteId: p.quote_id })).filter(p => p.amount > 0 && p.time !== null);
  const current = new Date(now); const currentKey = keyOf(current);
  const previousDate = new Date(current.getFullYear(), current.getMonth()-1, 1); const previousKey = keyOf(previousDate);
  const monthly = Array.from({length:6},(_,i)=>{const d=new Date(current.getFullYear(),current.getMonth()-5+i,1);return {key:keyOf(d),label:new Intl.DateTimeFormat('fr-FR',{month:'short'}).format(d),paidCents:0,paidCases:0};});
  const monthMap = new Map(monthly.map(m=>[m.key,m]));
  let allPaidCents=0; let currentPaidCents=0; let previousPaidCents=0; let currentPaidCases=0;
  for(const item of paid){allPaidCents+=item.amount;const key=keyOf(new Date(item.time!));const month=monthMap.get(key);if(month){month.paidCents+=item.amount;month.paidCases+=1;}if(key===currentKey){currentPaidCents+=item.amount;currentPaidCases+=1;}if(key===previousKey)previousPaidCents+=item.amount;}
  const completed = input.interventions.filter(i=>i.status==='completed').length;
  const active = input.interventions.filter(i=>['assigned','accepted','in_progress'].includes(i.status)).length;
  const acceptedQuotes = input.quotes.filter(q=>q.status==='accepted');
  const unpaidAcceptedQuotes = acceptedQuotes.filter(q=>!paidByQuote.has(q.id));
  const unpaidPipelineCents = unpaidAcceptedQuotes.reduce((sum,q)=>sum+amountOf(q.amount_cents),0);
  const priorFullMonths = Array.from({length:3},(_,i)=>new Date(current.getFullYear(),current.getMonth()-3+i,1));
  const priorKeys = new Set(priorFullMonths.map(keyOf));
  const priorThreeMonthPaidCents = paid.reduce((sum,p)=>sum+(priorKeys.has(keyOf(new Date(p.time!)))?p.amount:0),0);
  const forecastMonthlyCents = Math.round(priorThreeMonthPaidCents/3);
  const partnerMap = new Map(input.profiles.map(p=>[p.id,{id:p.id,company:p.company,cases:0,active:0,completed:0,paidCents:0}]));
  const interventionMap = new Map(input.interventions.map(i=>[i.id,i]));
  const quoteMap = new Map(input.quotes.map(q=>[q.id,q]));
  for(const intervention of input.interventions){const partner=partnerMap.get(intervention.repairer_id);if(partner){partner.cases++;if(['assigned','accepted','in_progress'].includes(intervention.status))partner.active++;if(intervention.status==='completed')partner.completed++;}}
  for(const payment of paid){const quote=quoteMap.get(payment.quoteId);const intervention=quote?interventionMap.get(quote.intervention_id):undefined;const partner=intervention?partnerMap.get(intervention.repairer_id):undefined;if(partner)partner.paidCents+=payment.amount;}
  const partners=[...partnerMap.values()].sort((a,b)=>b.paidCents-a.paidCents||b.cases-a.cases).slice(0,5);
  const changePercent=previousPaidCents>0?Math.round((currentPaidCents-previousPaidCents)/previousPaidCents*100):null;
  return {allPaidCents,currentPaidCents,previousPaidCents,currentPaidCases,active,completed,totalInterventions:input.interventions.length,unpaidPipelineCents,unpaidAcceptedQuotes:unpaidAcceptedQuotes.length,monthly,forecastMonthlyCents,changePercent,partners,paidPaymentCount:paid.length};
}
