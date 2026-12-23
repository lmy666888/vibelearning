import {betaI,logGamma} from './probability';
/** Belief about an unknown share as a Beta curve: a successes and b failures already counted in. */
export class BeliefError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new BeliefError(code);};
export interface Belief {a:number;b:number}
const ok=(q:Belief)=>need(q.a>0&&q.b>0&&Number.isFinite(q.a+q.b),'belief');
export const learn=(q:Belief,yes:number,no:number):Belief=>{ok(q);need(yes>=0&&no>=0,'counts');return {a:q.a+yes,b:q.b+no};};
export const expected=(q:Belief)=>{ok(q);return q.a/(q.a+q.b);};
export const density=(q:Belief,x:number)=>{ok(q);if(x<=0||x>=1)return x===0&&q.a===1?q.b:x===1&&q.b===1?q.a:0;return Math.exp(logGamma(q.a+q.b)-logGamma(q.a)-logGamma(q.b)+(q.a-1)*Math.log(x)+(q.b-1)*Math.log1p(-x));};
export const below=(q:Belief,x:number)=>{ok(q);return x<=0?0:x>=1?1:betaI(q.a,q.b,x);};
export function quantile(q:Belief,p:number){need(p>0&&p<1,'probability');let lo=0,hi=1;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(below(q,m)<p)lo=m;else hi=m;}return (lo+hi)/2;}
export const range=(q:Belief,share=.95):[number,number]=>[quantile(q,(1-share)/2),quantile(q,(1+share)/2)];
/** Chance that the first share is the larger one, by Simpson's rule. */
export function better(p:Belief,q:Belief,n=2000){let s=0;for(let i=0;i<=n;i++){const x=i/n;s+=(i===0||i===n?1:i%2?4:2)*density(p,x)*below(q,x);}return Math.max(0,Math.min(1,s/3/n));}
/** Greatest distance between two belief curves, as a difference of probabilities. */
export function apart(p:Belief,q:Belief,n=400){let m=0;for(let i=1;i<n;i++)m=Math.max(m,Math.abs(below(p,i/n)-below(q,i/n)));return m;}
