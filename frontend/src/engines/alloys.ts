/** Phase diagrams of two alloys: nickel–copper as ideal solutions, lead–tin from published points joined by straight lines. */
export class AlloyError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new AlloyError(code);};
const R=8.314462618;
/** Melting point in K and heat of fusion in J/mol. */
export const PURE={Cu:{T:1357.8,H:13260},Ni:{T:1728,H:17480}} as const;
const gibbs=(m:'Cu'|'Ni',T:number)=>Math.exp(PURE[m].H/R*(1/T-1/PURE[m].T));
/** Mole fraction of nickel in the liquid and the solid that coexist at T (ideal solutions, constant heats of fusion). */
export function tieLine(T:number):{liquid:number;solid:number}{need(T>=PURE.Cu.T&&T<=PURE.Ni.T,'temperature');const cu=gibbs('Cu',T),ni=gibbs('Ni',T);if(T===PURE.Cu.T)return {liquid:0,solid:0};const liquid=(1-cu)/(ni-cu);return {liquid,solid:ni*liquid};}
const invert=(x:number,side:'liquid'|'solid')=>{need(x>=0&&x<=1,'composition');let lo:number=PURE.Cu.T,hi:number=PURE.Ni.T;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(tieLine(m)[side]<x)lo=m;else hi=m;}return (lo+hi)/2;};
/** Temperature at which an alloy starts to freeze, and at which it is completely solid. */
export const liquidus=(x:number)=>invert(x,'liquid'),solidus=(x:number)=>invert(x,'solid');
/** Lever rule: share of the phase with composition b in a mixture of a and b with the overall composition x. */
export const lever=(x:number,a:number,b:number)=>{need(a!==b&&(x-a)*(x-b)<=1e-12,'lever');return (x-a)/(b-a);};
export function freezing(x:number,T:number):{liquid:number|null;solid:number|null;solidShare:number}{if(T>=liquidus(x))return {liquid:x,solid:null,solidShare:0};if(T<=solidus(x))return {liquid:null,solid:x,solidShare:1};const t=tieLine(T);return {...t,solidShare:lever(x,t.liquid,t.solid)};}
/** Lead–tin: weight percent tin and °C. */
export const SOLDER={lead:327.5,tin:231.9,eutectic:{T:183,w:61.9},/** Most tin in solid lead and least tin in solid tin, at 183 °C. */alpha:18.3,beta:97.8,/** The same at 20 °C. */cold:{alpha:2,beta:99.9}} as const;
const S=SOLDER,line=(x:number,x0:number,y0:number,x1:number,y1:number)=>y0+(y1-y0)*(x-x0)/(x1-x0);
export const solderLiquidus=(w:number)=>{need(w>=0&&w<=100,'composition');return w<=S.eutectic.w?line(w,0,S.lead,S.eutectic.w,S.eutectic.T):line(w,S.eutectic.w,S.eutectic.T,100,S.tin);};
/** Composition limits of both solids, and of the liquid next to them, at a temperature from 20 °C. */
export function limits(T:number){need(T>=20&&T<=S.lead,'temperature');const e=S.eutectic.T,cold=T<e;return {alpha:cold?line(T,20,S.cold.alpha,e,S.alpha):line(T,e,S.alpha,S.lead,0),beta:cold?line(T,20,S.cold.beta,e,S.beta):T<=S.tin?line(T,e,S.beta,S.tin,100):null,left:cold?null:line(T,e,S.eutectic.w,S.lead,0),right:cold||T>S.tin?null:line(T,e,S.eutectic.w,S.tin,100)};}
export type Phase='liquid'|'alpha'|'beta';
/** Phases present, with their composition and share by weight. At exactly 183 °C the melt has not yet frozen. */
export function solder(w:number,T:number):{phase:Phase;w:number;share:number}[]{
 need(w>=0&&w<=100,'composition');if(T>S.lead||T>=solderLiquidus(w))return [{phase:'liquid',w,share:1}];const l=limits(T),two=(a:Phase,wa:number,b:Phase,wb:number)=>{const s=lever(w,wa,wb);return [{phase:a,w:wa,share:1-s},{phase:b,w:wb,share:s}];};
 if(T>=S.eutectic.T){if(w<=l.alpha)return [{phase:'alpha',w,share:1}];if(w<=S.eutectic.w)return two('alpha',l.alpha,'liquid',l.left!);if(w<l.beta!)return two('liquid',l.right!,'beta',l.beta!);return [{phase:'beta',w,share:1}];}
 return w<=l.alpha?[{phase:'alpha',w,share:1}]:w>=l.beta!?[{phase:'beta',w,share:1}]:two('alpha',l.alpha,'beta',l.beta!);
}
/** Share of the melt left just above 183 °C, which then freezes all at once. */
export const lastMelt=(w:number)=>solder(w,S.eutectic.T).find(p=>p.phase==='liquid')?.share??0;
