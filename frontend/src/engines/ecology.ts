/** Two interacting species: predators that can be full, and competitors. */
import {solveAdaptive} from './ode';
export class EcologyError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new EcologyError(code);};
/** Rosenzweig–MacArthur: x' = x(1 − x/K) − a x y/(1 + a h x), y' = e a x y/(1 + a h x) − m y. */
export interface Web {K:number;a:number;h:number;e:number;m:number}
export const WEB:Web={K:3,a:1,h:.5,e:.5,m:.4};
/** Prey at which predators just hold their number, and the predators there. */
export function balance(w:Web){const x=w.m/(w.a*(w.e-w.m*w.h));need(x>0&&x<w.K,'balance');return {x,y:(1-x/w.K)*(1+w.a*w.h*x)/w.a};}
/** Above this carrying capacity the balance is unstable and the numbers swing. */
export const swingsAbove=(w:Web)=>2*balance({...w,K:1e9}).x+1/(w.a*w.h);
export function web(w:Web,x0:number,y0:number,T:number,n=300){need(x0>0&&y0>0&&T>0&&w.K>0,'web');const r=solveAdaptive((_,[x,y])=>{const f=w.a*x/(1+w.a*w.h*x);return [x*(1-x/w.K)-f*y,(w.e*f-w.m)*y];},0,[x0,y0],T,{rtol:1e-7,atol:1e-10,at:Array.from({length:n+1},(_,i)=>T*i/n)});need(r.status==='ok','solver');return r.t.map((t,i)=>({t,x:r.y[i][0],y:r.y[i][1]}));}
/** Competition: x' = x(1 − x − a y), y' = y(1 − y − b x); alone, each species reaches 1. */
export type Outcome='coexist'|'x'|'y'|'depends';
export const outcome=(a:number,b:number):Outcome=>{need(a>=0&&b>=0&&a!==1&&b!==1,'competition');return a<1&&b<1?'coexist':a<1?'x':b<1?'y':'depends';};
export const together=(a:number,b:number)=>{need(outcome(a,b)==='coexist','competition');return {x:(1-a)/(1-a*b),y:(1-b)/(1-a*b)};};
export function compete(a:number,b:number,x0:number,y0:number,T=60,n=200){need(x0>0&&y0>0,'competition');const r=solveAdaptive((_,[x,y])=>[x*(1-x-a*y),y*(1-y-b*x)],0,[x0,y0],T,{at:Array.from({length:n+1},(_,i)=>T*i/n)});need(r.status==='ok','solver');return r.t.map((t,i)=>({t,x:r.y[i][0],y:r.y[i][1]}));}
