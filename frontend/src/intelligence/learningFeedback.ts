import {sourceEvidence,type ReassessmentSession} from './reassessment';
import type {LearningEvidence} from './evidence';
export type FeedbackSignal='insufficient'|'original_signal'|'reassessment_incorrect'|'reassessment_correct'|'possible_improvement'|'repeated_correct'|'conflicting';
export type NextAction='review'|'transfer'|'practice'|'return';
export interface LearningFeedback {signal:FeedbackSignal;next:NextAction;distinctCorrect:number;mixedHistory:boolean}
/** Evidence only: never reads videos, duration, provider interaction or a mastery score. */
export function learningFeedback(session:ReassessmentSession,events:readonly LearningEvidence[],now=Date.now()):LearningFeedback{
 const attempts=session.attempts,mixedHistory=attempts.some(a=>a.outcome==='incorrect')&&attempts.some(a=>a.outcome==='correct');
 if(!sourceEvidence(session,events,now).length)return {signal:'insufficient',next:'return',distinctCorrect:0,mixedHistory};
 if(!attempts.length)return {signal:'original_signal',next:'practice',distinctCorrect:0,mixedHistory:false};
 const latest=new Map(attempts.map(a=>[a.itemId,a.outcome])),distinctCorrect=[...latest.values()].filter(x=>x==='correct').length,last=attempts.at(-1)!;
 if(last.outcome==='incorrect')return {signal:mixedHistory?'conflicting':'reassessment_incorrect',next:'review',distinctCorrect,mixedHistory};
 if([...latest.values()].includes('incorrect'))return {signal:'conflicting',next:'review',distinctCorrect,mixedHistory};
 if(distinctCorrect>=2)return {signal:'repeated_correct',next:'return',distinctCorrect,mixedHistory};
 return {signal:mixedHistory?'possible_improvement':'reassessment_correct',next:attempts.some(a=>a.itemId!==last.itemId)?'practice':'transfer',distinctCorrect,mixedHistory};
}
