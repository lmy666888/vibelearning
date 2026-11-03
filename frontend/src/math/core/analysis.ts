import {formula,valueAt,rootsIn,limitAt,type Limit} from './functions';
import {slopes,integrate,convergence} from './calculus';
import {bounds} from '../visualization/scene';
import type {MathState} from '../state';
export const display=(n:number|null)=>n===null?'—':Number.isFinite(n)?Number(n.toPrecision(8)).toString():'—';
export function limitDisplay(l:Limit):{key:string;value?:string}{return l.kind==='finite'?{key:'finite_limit',value:display(l.value)}:{key:l.kind};}
export function analyze(s:MathState){const b=bounds(s.viewport);return {formula:formula(s.model),point:valueAt(s.model,s.probe),intercept:valueAt(s.model,0),roots:rootsIn(s.model,b.left,b.right),slopes:slopes(s.model,s.a,s.h),limits:limitAt(s.model,s.a),integral:s.topic==='math-integrals'?integrate(s.model,s.lower,s.upper,s.subdivisions,s.method):null,convergence:s.topic==='math-integrals'?convergence(s.model,s.lower,s.upper,s.method):[]};}
