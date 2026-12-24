import {mathAdvancedModel,validMathAdvanced} from '../../math/advanced/core';
/** A factory with an alarm, solved by the existing Bayes engine. */
export interface Factory {bad:number;hit:number;falseAlarm:number}
export const START:Factory={bad:.01,hit:.9,falseAlarm:.09};
/** Under this name the old page keeps its settings; both pages share them. */
export const OLD_KEY='vibelearning.advanced.math-bayes.v1';
export const asOld=(f:Factory,rang:boolean)=>({version:1 as const,id:'math-bayes' as const,variant:(rang?0:1) as 0|1,a:f.bad,b:f.hit,c:f.falseAlarm,x:1,y:1});
export function readOld(raw:string|null):{f:Factory;rang:boolean}|null{try{const s=validMathAdvanced(JSON.parse(raw??''));return s.id==='math-bayes'?{f:{bad:s.a,hit:s.b,falseAlarm:s.c},rang:s.variant===0}:null;}catch{return null;}}
export function chance(f:Factory,rang=true){
 const r=mathAdvancedModel(asOld(f,rang)).details as {jointA:number;jointNotA:number;posterior:number;evidence:number;complement:number};
 return {posterior:r.posterior,complement:r.complement,evidence:r.evidence,badRing:r.jointA*1000,goodRing:r.jointNotA*1000};
}
