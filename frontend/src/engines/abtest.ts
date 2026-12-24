import {normal,normalCdf,normalPdf,normalQuantile} from './probability';
import type {Rng} from './random';
/** Comparing two versions with n visitors each: how many are needed and what a significant result is worth. */
export class AbError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new AbError(code);};
const share=(...p:number[])=>need(p.every(x=>x>0&&x<1),'share');
/** Spread of the measured difference. */
export const spread=(p:number,q:number,n:number)=>{share(p,q);need(n>0,'visitors');return Math.sqrt((p*(1-p)+q*(1-q))/n);};
/** Chance that a two-sided test finds the difference. */
export function power(p:number,q:number,n:number,level=.05){share(p,q,level);const z=normalQuantile(1-level/2),d=Math.abs(q-p)/spread(p,q,n);return normalCdf(d-z)+normalCdf(-d-z);}
/** Visitors per version for the wanted power. */
export function visitors(p:number,q:number,wanted=.8,level=.05){share(p,q,wanted,level);need(p!==q,'no_difference');return Math.ceil((normalQuantile(1-level/2)+normalQuantile(wanted))**2*(p*(1-p)+q*(1-q))/(q-p)**2);}
/** Test of counted successes with the common spread; p-value, difference and 95 % interval. */
export function compare(a:number,b:number,n:number,level=.05){need(Number.isInteger(n)&&n>0&&a>=0&&b>=0&&a<=n&&b<=n,'counts');const p=a/n,q=b/n,both=(a+b)/2/n,se=Math.sqrt(2*both*(1-both)/n),d=q-p,own=Math.sqrt((p*(1-p)+q*(1-q))/n),z=normalQuantile(1-level/2);return {p,q,difference:d,pValue:se===0?1:2*normalCdf(-Math.abs(d)/se),interval:[d-z*own,d+z*own] as [number,number]};}
/** Mean size of the measured effect among significant results, divided by the true one. */
export function exaggeration(effect:number,se:number,level=.05){need(effect>0&&se>0,'effect');const z=normalQuantile(1-level/2),t=effect/se,up=1-normalCdf(z-t),down=normalCdf(-z-t);return ((t*up+normalPdf(z-t))-(t*down-normalPdf(-z-t)))/(up+down)/t;}
/** Many repeated experiments: measured effects and which of them are significant. */
export function repeat(g:Rng,effect:number,se:number,runs:number,level=.05){need(runs>0&&runs<=1e6&&se>0,'runs');const z=normalQuantile(1-level/2);return Array.from({length:runs},()=>{const x=normal(g,effect,se);return {x,found:Math.abs(x)>z*se};});}
