/**
 * Explainable learner model — TypeScript port of backend/app/learning_loop/model.py.
 * Both implementations are tested against the vectors in shared/learning-loop-v3.json.
 *   recall(t) = pKnown × 2^(−(t − lastAt) / halfLife)
 *   BKT: prior = pKnown; posterior from slip/guess; then the learning transition.
 *   half-life: spaced success ×2, massed success ×1.2, miss ×0.5, hinted success unchanged.
 */
import contract from '../../../shared/learning-loop-v3.json';
const B=contract.model.bkt,F=contract.model.forgetting,S=contract.scheduler;
export const HOUR=3_600_000,DAY=24*HOUR,MODEL_VERSION=contract.model.version;
export type EvidenceKind='answer'|'prediction'|'check';
export interface ConceptState {concept:string;pKnown:number;halfLifeHours:number;lastAt:number|null;attempts:number;correct:number;lastCorrect:boolean|null}
export interface Evidence {concept:string;at:number;correct:boolean;hint:boolean;kind:EvidenceKind}
export type Reason={code:'recent_mistake';retention:number}|{code:'forgetting';days:number;retention:number}|{code:'low_mastery';mastery:number}|{code:'exam';daysToExam:number;retentionAtExam:number};
export interface ReviewItem {concept:string;score:number;recall:number;mastery:number;halfLifeHours:number;lastAt:number;reasons:Reason[]}

export const initial=(concept:string):ConceptState=>({concept,pKnown:B.pInit,halfLifeHours:F.initialHalfLifeHours,lastAt:null,attempts:0,correct:0,lastCorrect:null});
export const retention=(s:ConceptState,now:number)=>s.lastAt===null?1:2**(-Math.max(0,now-s.lastAt)/(s.halfLifeHours*HOUR));
export const recall=(s:ConceptState,now:number)=>s.pKnown*retention(s,now);
/** Python's round(): half to even, so both sides agree on .5 cases. */
export function pyRound(x:number,digits=0){const m=10**digits,v=x*m,f=Math.floor(v),d=v-f;const r=Math.abs(d-0.5)<1e-9?(f%2===0?f:f+1):Math.round(v);return r/m;}

export function update(s:ConceptState,e:Evidence):ConceptState{
 const prior=s.pKnown,slip=e.kind==='check'?B.checkSlip:B.pSlip,guess=e.hint?B.hintGuess:B.pGuess;
 const post=e.correct?prior*(1-slip)/(prior*(1-slip)+(1-prior)*guess):prior*slip/(prior*slip+(1-prior)*(1-guess));
 const known=post+(1-post)*B.pLearn;let h=s.halfLifeHours;
 if(s.lastAt!==null){const gap=Math.max(0,e.at-s.lastAt)/HOUR;if(e.correct&&!e.hint)h*=gap>=h/2?F.spacedGrowth:F.massedGrowth;else if(!e.correct)h*=F.lapseShrink;}
 h=Math.min(F.maxHalfLifeHours,Math.max(F.minHalfLifeHours,h));
 return {...s,pKnown:known,halfLifeHours:h,lastAt:Math.max(e.at,s.lastAt??e.at),attempts:s.attempts+1,correct:s.correct+(e.correct?1:0),lastCorrect:e.correct};
}
export function fold(evidence:readonly Evidence[],states:Record<string,ConceptState>={}):Record<string,ConceptState>{
 const out={...states};
 for(const e of [...evidence].sort((a,b)=>a.at-b.at||(a.concept<b.concept?-1:a.concept>b.concept?1:0)))out[e.concept]=update(out[e.concept]??initial(e.concept),e);
 return out;
}
export function schedule(states:Record<string,ConceptState>,now:number,examAt:number|null=null,limit=S.candidates):ReviewItem[]{
 const items:ReviewItem[]=[];
 for(const s of Object.values(states)){
  if(s.lastAt===null)continue;const r=recall(s,now),reasons:Reason[]=[];let score=0;
  if(s.lastCorrect===false){reasons.push({code:'recent_mistake',retention:pyRound(r*100)});score+=0.35;}
  if(r<S.retentionTarget){score+=1-r;if(retention(s,now)<S.decayedBelow)reasons.push({code:'forgetting',days:Math.floor((now-s.lastAt)/DAY),retention:pyRound(r*100)});}
  if(s.pKnown<S.masteryTarget){reasons.push({code:'low_mastery',mastery:pyRound(s.pKnown*100)});score+=S.masteryTarget-s.pKnown;}
  if(examAt!==null&&now<examAt){const left=(examAt-now)/DAY,atExam=recall(s,examAt);
   if(left<=S.examHorizonDays&&atExam<S.retentionTarget){reasons.push({code:'exam',daysToExam:Math.ceil(left),retentionAtExam:pyRound(atExam*100)});score+=0.5*(1-left/S.examHorizonDays)+(S.retentionTarget-atExam);}}
  if(!reasons.length)continue;
  items.push({concept:s.concept,score:pyRound(score,6),recall:pyRound(r,6),mastery:pyRound(s.pKnown,6),halfLifeHours:pyRound(s.halfLifeHours,3),lastAt:s.lastAt,reasons});
 }
 return items.sort((a,b)=>b.score-a.score||(a.concept<b.concept?-1:a.concept>b.concept?1:0)).slice(0,limit);
}
export const TODAY=S.today;
