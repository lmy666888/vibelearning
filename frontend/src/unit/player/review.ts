import contract from '../../../../shared/learning-loop-v3.json';
import {readLog,toEvidence} from '../../review/evidence';
import {fold,HOUR,schedule,type ConceptState,type Reason} from '../../review/model';

const limit=contract.scheduler.retentionTarget;
export const stateOf=(id:string,scope:string):ConceptState|null=>fold(toEvidence(readLog(scope)).filter(e=>e.concept===id))[id]??null;
/** 0–100, or null when nothing has been answered yet. */
export const familiarity=(id:string,scope:string)=>{const s=stateOf(id,scope);return s?s.pKnown*100:null;};
/** When the review page will bring something back, and why. The same rules as the review queue itself. */
export function nextReview(s:ConceptState|null,now:number):{at:number;reason:Reason|null}|null{
 if(!s||s.lastAt===null)return null;const due=schedule({[s.concept]:s},now)[0];if(due)return {at:now,reason:due.reasons[0]};
 return {at:s.lastAt+Math.max(0,Math.log2(s.pKnown/limit))*s.halfLifeHours*HOUR,reason:null};
}
