/** Enzyme rates: Michaelis–Menten, three kinds of reversible inhibition, and the full mass-action model behind them. */
import {solveAdaptive} from './ode';
export class EnzymeError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new EnzymeError(code);};
export type Inhibition='none'|'competitive'|'noncompetitive'|'uncompetitive';
export interface Enzyme {vmax:number;km:number}
/** Apparent constants with i = [I]/Ki. */
export function apparent(e:Enzyme,kind:Inhibition,i=0):Enzyme{need(e.vmax>0&&e.km>0&&i>=0,'enzyme');const f=1+i;return kind==='competitive'?{vmax:e.vmax,km:e.km*f}:kind==='noncompetitive'?{vmax:e.vmax/f,km:e.km}:kind==='uncompetitive'?{vmax:e.vmax/f,km:e.km/f}:e;}
export const rate=(e:Enzyme,s:number,kind:Inhibition='none',i=0)=>{need(s>=0,'substrate');const a=apparent(e,kind,i);return a.vmax*s/(a.km+s);};
/** Substrate needed for a share of the top rate. */
export const substrateFor=(e:Enzyme,share:number)=>{need(share>0&&share<1,'share');return e.km*share/(1-share);};
/** E + S ⇌ ES → E + P. Returns the rate of product formation once ES is steady but hardly any substrate is used. */
export function massAction(k1:number,back:number,kcat:number,E:number,S:number){need(k1>0&&back>=0&&kcat>0&&E>0&&S>E,'mass_action');const km=(back+kcat)/k1,T=20/(k1*(S+km)),r=solveAdaptive((_,[s,c])=>[-k1*(E-c)*s+back*c,k1*(E-c)*s-(back+kcat)*c],0,[S,0],T,{rtol:1e-9,atol:1e-14});need(r.status==='ok','solver');const [s,c]=r.y.at(-1)!;return {rate:kcat*c,substrate:s,km,vmax:kcat*E};}
