/** Galvanic cells of metals in solutions of their ions, treated as ideal (activity = concentration in mol/L). */
export class CellError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new CellError(code);};
export const F=96485.33212,R=8.314462618;
/** Standard reduction potentials at 25 °C in V, and electrons per ion. */
export const METALS={Mg:{E:-2.37,n:2},Zn:{E:-.76,n:2},Fe:{E:-.44,n:2},Ni:{E:-.25,n:2},Cu:{E:.34,n:2},Ag:{E:.80,n:1}} as const;
export type Metal=keyof typeof METALS;
/** Electrode potential of a metal in its own ions (Nernst). */
export const electrode=(m:Metal,c=1,T=298.15)=>{need(c>0&&T>0,'electrode');const {E,n}=METALS[m];return E+R*T/(n*F)*Math.log(c);};
export interface Cell {/** Metal that dissolves. */minus:Metal;plus:Metal;voltage:number;/** Electrons per balanced reaction. */n:number;/** Metal atoms dissolved and deposited per reaction. */k:[number,number]}
const lcm=(a:number,b:number)=>{let x=a;while(x%b)x+=a;return x;};
/** The electrode with the lower potential dissolves and becomes the minus pole. */
export function cell(a:Metal,b:Metal,ca=1,cb=1,T=298.15):Cell{const ea=electrode(a,ca,T),eb=electrode(b,cb,T),[minus,plus]=ea<=eb?[a,b]:[b,a],n=lcm(METALS[a].n,METALS[b].n);return {minus,plus,voltage:Math.abs(eb-ea),n,k:[n/METALS[minus].n,n/METALS[plus].n]};}
/** Zinc–copper cell that starts with c mol/L of both ions; x is the share of copper ions already used. */
export const discharge=(x:number,c=1,T=298.15)=>{need(x>=0&&x<1,'discharge');return electrode('Cu',c*(1-x),T)-electrode('Zn',c*(1+x),T);};
/** Share of copper ions left at equilibrium, when the voltage has reached zero. */
export const exhausted=(T=298.15)=>{const K=Math.exp(2*F*(METALS.Cu.E-METALS.Zn.E)/(R*T));return 2/(1+K);};
/** Mass in g deposited by a charge in C. */
export const deposited=(M:number,n:number,charge:number)=>M*charge/(n*F);
