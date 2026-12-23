/** Reaction rates and equilibrium in ideal, well-mixed systems. Concentrations in mol/L, temperatures in K, energies in J/mol. */
import {solveAdaptive} from './ode';
export class KineticsError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new KineticsError(code);};
export const R=8.314462618;
export type Order=0|1|2;
/** Integrated rate law for −dc/dt = k cⁿ. */
export function concentration(n:Order,k:number,c0:number,t:number){need(k>0&&c0>0&&t>=0,'rate_law');return n===0?Math.max(0,c0-k*t):n===1?c0*Math.exp(-k*t):c0/(1+k*c0*t);}
export const halfLife=(n:Order,k:number,c0:number)=>{need(k>0&&c0>0,'half_life');return n===0?c0/(2*k):n===1?Math.LN2/k:1/(k*c0);};
/** How many times faster a reaction runs at T2 than at T1. */
export const speedUp=(Ea:number,T1:number,T2:number)=>{need(T1>0&&T2>0&&Ea>=0,'arrhenius');return Math.exp(Ea/R*(1/T1-1/T2));};
/** Factor gained at temperature T by lowering the barrier. */
export const catalyst=(from:number,to:number,T:number)=>{need(T>0,'arrhenius');return Math.exp((from-to)/(R*T));};
/** Share of collisions with at least the energy Ea (two degrees of freedom along the line of centres). */
export const energetic=(Ea:number,T:number)=>Math.exp(-Ea/(R*T));
/** Equilibrium constant at another temperature (van 't Hoff, constant enthalpy). */
export const shiftK=(K:number,dH:number,T1:number,T2:number)=>K*Math.exp(-dH/R*(1/T2-1/T1));
/** N₂O₄ ⇌ 2 NO₂: Kc at 298.15 K from Kp = 0.148 bar, and the enthalpy of the forward reaction. */
export const NO2={K298:.148/(.0831446*298.15),dH:57200};
export const no2K=(T:number)=>{const Kp=.148*Math.exp(-NO2.dH/R*(1/T-1/298.15));return Kp/(.0831446*T);};
/** A ⇌ 2 B: equilibrium from any start. a + b/2 is conserved. */
export function equilibrium(K:number,a0:number,b0:number):{a:number;b:number}{need(K>0&&a0>=0&&b0>=0&&a0+b0>0,'equilibrium');const total=a0+b0/2,b=(-K+Math.sqrt(K*K+16*K*total))/4;return {a:total-b/2,b};}
export const quotient=(a:number,b:number)=>b*b/a;
/** Approach to equilibrium: a' = kr b² − kf a, with kf = K kr. */
export function approach(K:number,kr:number,a0:number,b0:number,T:number,n=120){need(kr>0&&T>0,'approach');const r=solveAdaptive((_,[a,b])=>{const v=K*kr*a-kr*b*b;return [-v,2*v];},0,[a0,b0],T,{at:Array.from({length:n+1},(_,i)=>T*i/n)});need(r.status==='ok','solver');return r.t.map((t,i)=>({t,a:r.y[i][0],b:r.y[i][1]}));}
