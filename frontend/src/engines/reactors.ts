/** Ideal reactors at constant density: stirred tank, tube, and tanks in series. Space time τ = volume / flow. */
import {solveAdaptive} from './ode';
export class ReactorError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new ReactorError(code);};
/** Rate as a function of conversion X, per unit feed concentration: r/c0. */
export type Rate=(X:number)=>number;
export const firstOrder=(k:number):Rate=>X=>k*(1-X);
/** Second order in one reactant; kc0 is k·c0. */
export const secondOrder=(kc0:number):Rate=>X=>kc0*(1-X)**2;
/** A reaction that makes its own catalyst, starting from the share m of it. */
export const autocatalytic=(kc0:number,m:number):Rate=>X=>kc0*(1-X)*(m+X);
/** Tank: everything happens at the outlet conversion. */
export const tankTime=(r:Rate,X:number,X0=0)=>{need(X>=X0&&X<1&&r(X)>0,'conversion');return (X-X0)/r(X);};
/** Tube: ∫ dX/r, Simpson's rule. */
export function tubeTime(r:Rate,X:number,cells=2000){need(X>=0&&X<1&&r(0)>0&&r(X)>0,'conversion');const h=X/cells;let s=1/r(0)+1/r(X);for(let i=1;i<cells;i++)s+=(i%2?4:2)/r(i*h);return s*h/3;}
/** Conversion of a first-order reaction in n equal tanks with total space time τ. */
export const tanksConversion=(k:number,tau:number,n:number)=>{need(k>0&&tau>=0&&Number.isInteger(n)&&n>=1,'tanks');return 1-(1+k*tau/n)**-n;};
export const tubeConversion=(k:number,tau:number)=>-Math.expm1(-k*tau);
/** Total space time of n equal tanks for a conversion. */
export const tanksTime=(k:number,X:number,n:number)=>{need(k>0&&X>=0&&X<1&&n>=1,'tanks');return n*((1-X)**(-1/n)-1)/k;};
/** Share left along a chain of tanks: 1, after tank 1, … */
export const chain=(k:number,tau:number,n:number)=>Array.from({length:n+1},(_,i)=>(1+k*tau/n)**-i);
/** Start-up of one tank filled with solvent: concentration over time in units of the feed. */
export function startUp(k:number,tau:number,T:number,n=100){need(k>=0&&tau>0&&T>0,'start');const r=solveAdaptive((_,[c])=>[(1-c)/tau-k*c],0,[0],T,{at:Array.from({length:n+1},(_,i)=>T*i/n)});need(r.status==='ok','solver');return r.t.map((t,i)=>({t,c:r.y[i][0]}));}
