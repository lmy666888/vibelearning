/** Hodgkin–Huxley model of the squid axon (1952) with today's sign convention: mV, ms, µA/cm², mS/cm². */
import {fixedStep} from './ode';
export class NeuronError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new NeuronError(code);};
export const AXON={C:1,gNa:120,gK:36,gL:.3,ENa:50,EK:-77,EL:-54.387};
/** x/(1 − e^(−x)), with its limit at 0. */
const soft=(x:number)=>Math.abs(x)<1e-6?1+x/2:x/-Math.expm1(-x);
const rates=(V:number)=>({am:soft((V+40)/10),bm:4*Math.exp(-(V+65)/18),ah:.07*Math.exp(-(V+65)/20),bh:1/(1+Math.exp(-(V+35)/10)),an:.1*soft((V+55)/10),bn:.125*Math.exp(-(V+65)/80)});
export function steadyGates(V:number){const r=rates(V);return {m:r.am/(r.am+r.bm),h:r.ah/(r.ah+r.bh),n:r.an/(r.an+r.bn)};}
export interface Pulse {from:number;to:number;/** µA/cm² */I:number}
export interface Trace {t:number[];V:number[];gNa:number[];gK:number[]}
/** Membrane voltage from rest under current pulses. */
export function axon(pulses:readonly Pulse[],T:number,dt=.02,every=5):Trace{
 need(T>0&&T<=500&&dt>0&&dt<=.05&&pulses.every(p=>p.to>p.from),'axon');const g=steadyGates(-65);let y=[-65,g.m,g.h,g.n];const out:Trace={t:[],V:[],gNa:[],gK:[]},A=AXON,push=(t:number)=>{out.t.push(t);out.V.push(y[0]);out.gNa.push(A.gNa*y[1]**3*y[2]);out.gK.push(A.gK*y[3]**4);};push(0);
 for(let i=0,n=Math.round(T/dt);i<n;i++){const mid=(i+.5)*dt,I=pulses.reduce((s,p)=>s+(mid>=p.from&&mid<p.to?p.I:0),0);
  y=fixedStep('rk4',(_,[V,m,h,k])=>{const r=rates(V);return [(I-A.gNa*m**3*h*(V-A.ENa)-A.gK*k**4*(V-A.EK)-A.gL*(V-A.EL))/A.C,r.am*(1-m)-r.bm*m,r.ah*(1-h)-r.bh*h,r.an*(1-k)-r.bn*k];},0,y,dt);if((i+1)%every===0)push((i+1)*dt);}
 need(y.every(Number.isFinite),'solver');return out;
}
/** Times at which the voltage rises through 0 mV. */
export const spikes=(r:Trace)=>r.t.filter((_,i)=>i>0&&r.V[i-1]<0&&r.V[i]>=0);
export const peak=(r:Trace)=>Math.max(...r.V);
/** Smallest current of a pulse of the given length that fires a spike. */
export function threshold(ms:number){let lo=0,hi=200;for(let i=0;i<14;i++){const I=(lo+hi)/2;if(spikes(axon([{from:1,to:1+ms,I}],20)).length)hi=I;else lo=I;}return hi;}
