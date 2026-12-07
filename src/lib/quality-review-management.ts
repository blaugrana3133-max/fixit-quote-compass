export const QUALITY_REVIEW_STORAGE_KEY = 'repairnow-admin-quality-reviews-v156';
export const QUALITY_REVIEW_STATUSES = ['draft','awaiting_evidence','under_review','approved','correction_requested'] as const;
export type QualityReviewStatus = typeof QUALITY_REVIEW_STATUSES[number];
export type QualityReview = {
  id:string; interventionId:string; requestId:string; partnerId:string; partnerName:string;
  device:string; status:QualityReviewStatus; beforeEvidence:string; afterEvidence:string;
  checks:Record<string,'pending'|'pass'|'fail'|'na'>; notes:string;
  createdAt:string; updatedAt:string; events:{id:string;at:string;text:string}[];
};
export type QualityReviewStore={version:1;reviews:QualityReview[]};
export const QUALITY_REVIEW_CHECKS = [
  {id:'initial-symptom',label:'Le symptôme initial a été retesté',critical:true},
  {id:'visual-condition',label:'État extérieur et assemblage inspectés',critical:true},
  {id:'display-touch',label:'Affichage et tactile vérifiés si présents',critical:false},
  {id:'buttons-haptics',label:'Boutons et retours physiques vérifiés si présents',critical:false},
  {id:'audio-micro',label:'Audio et microphones vérifiés avec accord',critical:false},
  {id:'cameras',label:'Caméras et flash vérifiés si présents',critical:false},
  {id:'biometrics',label:'Biométrie vérifiée si autorisée et applicable',critical:false},
  {id:'charging',label:'Charge et connecteur vérifiés si concernés',critical:true},
  {id:'wireless',label:'Connectivité vérifiée si concernée',critical:false},
  {id:'sensors',label:'Capteurs vérifiés si présents',critical:false},
  {id:'thermal',label:'Aucune chauffe, odeur ou déformation anormale',critical:true},
  {id:'sealing',label:'Limites d’étanchéité expliquées',critical:true},
  {id:'data-state',label:'État des données et opérations expliqué',critical:true},
  {id:'parts-traceability',label:'Pièces montées et références consignées',critical:false},
  {id:'limitations',label:'Tests non réalisés et réserves communiqués',critical:true},
  {id:'customer-handover',label:'Consignes et garantie applicable expliquées',critical:false},
] as const;
const clean=(v:unknown,max=3000)=>typeof v==='string'?v.trim().slice(0,max):'';
const date=(v:unknown,fallback:string)=>typeof v==='string'&&Number.isFinite(Date.parse(v))?v:fallback;
const validStatus=(v:unknown):QualityReviewStatus=>(QUALITY_REVIEW_STATUSES as readonly unknown[]).includes(v)?v as QualityReviewStatus:'draft';
export function emptyQualityReviewStore():QualityReviewStore{return {version:1,reviews:[]};}
export function parseQualityReviewStore(raw:string):QualityReviewStore{
 if(typeof raw!=='string'||raw.length>1_000_000)return emptyQualityReviewStore();
 try{
  const p=JSON.parse(raw);if(!p||p.version!==1||!Array.isArray(p.reviews))return emptyQualityReviewStore();
  const reviews=p.reviews.slice(0,2000).flatMap((r:any)=>{
   if(!r||typeof r!=='object'||!clean(r.id,100)||!clean(r.interventionId,120)||!clean(r.requestId,120)||!clean(r.partnerId,120))return [];
   const createdAt=date(r.createdAt,new Date(0).toISOString());
   const checks:QualityReview['checks']={};
   for(const c of QUALITY_REVIEW_CHECKS){const v=r.checks?.[c.id];checks[c.id]=['pending','pass','fail','na'].includes(v)?v:'pending';}
   const events=Array.isArray(r.events)?r.events.slice(-100).flatMap((e:any)=>e&&typeof e.id==='string'?[{id:clean(e.id,100),at:date(e.at,createdAt),text:clean(e.text,500)}]:[]):[];
   const normalized={id:clean(r.id,100),interventionId:clean(r.interventionId,120),requestId:clean(r.requestId,120),partnerId:clean(r.partnerId,120),partnerName:clean(r.partnerName,180),device:clean(r.device,240),status:validStatus(r.status),beforeEvidence:clean(r.beforeEvidence),afterEvidence:clean(r.afterEvidence),checks,notes:clean(r.notes),createdAt,updatedAt:date(r.updatedAt,createdAt),events} satisfies QualityReview;
   if(normalized.status==='approved'&&!assessQualityReview(normalized).ready)normalized.status='under_review';
   return [normalized];
  });
  return {version:1,reviews};
 }catch{return emptyQualityReviewStore();}
}
export function createQualityReview(input:{interventionId:string;requestId:string;partnerId:string;partnerName:string;device:string},now=new Date().toISOString(),id=`qc-${Date.parse(now)}-${Math.random().toString(36).slice(2,8)}`):QualityReview{
 if(!clean(input.interventionId)||!clean(input.requestId)||!clean(input.partnerId)||!clean(input.partnerName))throw new Error('Intervention, demande et partenaire obligatoires.');
 const checks:QualityReview['checks']={};for(const c of QUALITY_REVIEW_CHECKS)checks[c.id]='pending';
 return {id,interventionId:clean(input.interventionId,120),requestId:clean(input.requestId,120),partnerId:clean(input.partnerId,120),partnerName:clean(input.partnerName,180),device:clean(input.device,240),status:'draft',beforeEvidence:'',afterEvidence:'',checks,notes:'',createdAt:now,updatedAt:now,events:[{id:`${id}-created`,at:now,text:'Contrôle qualité ouvert.'}]};
}
export function addQualityReview(store:QualityReviewStore,review:QualityReview):QualityReviewStore{
 if(store.reviews.some(r=>r.id===review.id||r.interventionId===review.interventionId))return store;
 return {version:1,reviews:[review,...store.reviews].slice(0,2000)};
}
export function updateQualityReview(store:QualityReviewStore,id:string,patch:Partial<Pick<QualityReview,'status'|'beforeEvidence'|'afterEvidence'|'checks'|'notes'>>,now=new Date().toISOString()):QualityReviewStore{
 return {version:1,reviews:store.reviews.map(r=>{
  if(r.id!==id)return r;const next={...r,...patch,checks:patch.checks?{...r.checks,...patch.checks}:r.checks,updatedAt:now,events:[...r.events]};
  if(patch.status==='approved'&&!assessQualityReview(next).ready)return r;
  if(patch.status&&patch.status!==r.status)next.events.push({id:`${id}-${Date.parse(now)}-${next.events.length}`,at:now,text:`Décision / statut : ${patch.status}`});
  return {...next,events:next.events.slice(-100)};
 })};
}
export function assessQualityReview(review:QualityReview){
 const values=QUALITY_REVIEW_CHECKS.map(c=>({check:c,status:review.checks[c.id]??'pending'}));
 const pending=values.filter(x=>x.status==='pending').length;
 const failed=values.filter(x=>x.status==='fail').length;
 const criticalFailures=values.filter(x=>x.check.critical&&x.status==='fail').map(x=>x.check.id);
 const evidenceComplete=review.beforeEvidence.trim().length>=8&&review.afterEvidence.trim().length>=8;
 return {total:values.length,pending,failed,passed:values.filter(x=>x.status==='pass').length,notApplicable:values.filter(x=>x.status==='na').length,criticalFailures,evidenceComplete,ready:pending===0&&failed===0&&evidenceComplete};
}
export function exportQualityReviewStore(store:QualityReviewStore){return JSON.stringify({version:1,exportedAt:new Date().toISOString(),reviews:store.reviews},null,2);}
