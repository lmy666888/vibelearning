/** Ideal-gas processes and heat engines in SI units. Work is counted as done BY the gas, so ΔU = Q − W. */
export const R=8.314462618;
export class ThermoError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new ThermoError(code);};
export interface GasState {p:number;V:number;T:number}
export interface Gas {n:number;gamma:number}
export type ProcessKind='isothermal'|'adiabatic'|'isochoric'|'isobaric';
export interface Leg {kind:ProcessKind;from:GasState;to:GasState;W:number;Q:number;dU:number;dS:number;path:[number,number][]}
export const cv=(g:Gas)=>R/(g.gamma-1);
export const gasState=(g:Gas,V:number,T:number):GasState=>{need(g.n>0&&g.gamma>1&&V>0&&T>0,'state');return {V,T,p:g.n*R*T/V};};
/** `to` is the new temperature for an isochoric process and the new volume for the others. */
export function runProcess(g:Gas,from:GasState,kind:ProcessKind,to:number,points=40):Leg{
 need(to>0&&Number.isFinite(to),'target');const {n,gamma}=g,{V,T,p}=from;
 const at=(v:number):GasState=>gasState(g,v,kind==='isothermal'?T:kind==='isobaric'?T*v/V:T*(V/v)**(gamma-1));
 const end=kind==='isochoric'?gasState(g,V,to):at(to),dU=n*cv(g)*(end.T-T);
 const W=kind==='isochoric'?0:kind==='isobaric'?p*(end.V-V):kind==='isothermal'?n*R*T*Math.log(end.V/V):-dU,Q=kind==='adiabatic'?0:dU+W;
 const path=Array.from({length:points+1},(_,i):[number,number]=>{const f=i/points;return kind==='isochoric'?[V,p+(end.p-p)*f]:(v=>[v,at(v).p] as [number,number])(V+(end.V-V)*f);});
 return {kind,from,to:end,W,Q,dU,dS:kind==='adiabatic'?0:n*cv(g)*Math.log(end.T/T)+n*R*Math.log(end.V/V),path};
}
export interface Cycle {legs:Leg[];W:number;/** Heat taken in, a positive number. */Qin:number;Qout:number;efficiency:number;carnot:number}
export type Engine='carnot'|'otto'|'stirling';
/** Expansion ratio r: of the hot isotherm for Carnot and Stirling, Vmax/Vmin for Otto. `th` and `tc` are the highest and lowest gas temperatures. */
export function engineCycle(g:Gas,kind:Engine,{Vmin,r,th,tc}:{Vmin:number;r:number;th:number;tc:number}):Cycle{
 need(r>1&&th>tc&&tc>0,'cycle');const {gamma}=g,legs:Leg[]=[],go=(k:ProcessKind,to:number)=>{legs.push(runProcess(g,legs.at(-1)?.to??start,k,to));};
 const squeeze=r**(gamma-1);if(kind==='otto')need(tc*squeeze<th,'compression_too_hot');
 const start=kind==='otto'?gasState(g,Vmin*r,tc):gasState(g,Vmin,th);
 if(kind==='carnot'){const s=(th/tc)**(1/(gamma-1));go('isothermal',Vmin*r);go('adiabatic',Vmin*r*s);go('isothermal',Vmin*s);go('adiabatic',Vmin);}
 else if(kind==='stirling'){go('isothermal',Vmin*r);go('isochoric',tc);go('isothermal',Vmin);go('isochoric',th);}
 else{go('adiabatic',Vmin);go('isochoric',th);go('adiabatic',Vmin*r);go('isochoric',tc);}
 const W=legs.reduce((s,l)=>s+l.W,0),Qin=legs.reduce((s,l)=>s+Math.max(0,l.Q),0);return {legs,W,Qin,Qout:Qin-W,efficiency:W/Qin,carnot:1-tc/th};
}
/** Two bodies brought into contact and isolated from everything else. C = mass × specific heat, in J/K. */
export function equalize(c1:number,t1:number,c2:number,t2:number){need(c1>0&&c2>0&&t1>0&&t2>0,'bodies');const T=(c1*t1+c2*t2)/(c1+c2),s1=c1*Math.log(T/t1),s2=c2*Math.log(T/t2);return {T,Q:c1*(t1-T),s1,s2,total:s1+s2};}
/** The same two bodies after exchanging only part `f` (0…1) of the heat needed to equalize. */
export function partway(c1:number,t1:number,c2:number,t2:number,f:number){const q=equalize(c1,t1,c2,t2).Q*f,a=t1-q/c1,b=t2+q/c2;need(a>0&&b>0,'heat');return {t1:a,t2:b,q,dS:c1*Math.log(a/t1)+c2*Math.log(b/t2)};}
/** Entropy made when heat Q flows from a body at Thot to one at Tcold, both so large that their temperatures stay the same. */
export function transferEntropy(Q:number,Thot:number,Tcold:number){if(!(Thot>0&&Tcold>0))throw new ThermoError('temperature');return Q/Tcold-Q/Thot;}
