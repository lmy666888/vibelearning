/** Amounts in chemical reactions: formulas, balanced equations and the limiting reactant. Molar masses are the IUPAC abridged values in g/mol. */
import {rowReduce} from './linalg';
export class StoichiometryError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new StoichiometryError(code);};
export const MASS:Readonly<Record<string,number>>={H:1.008,C:12.011,N:14.007,O:15.999,Na:22.99,Mg:24.305,Al:26.982,S:32.06,Cl:35.45,Ca:40.078,Fe:55.845,Cu:63.546,Zn:65.38};
/** Atoms in a formula such as Ca(OH)2. */
export function atoms(formula:string):Record<string,number>{
 const stack:Record<string,number>[]=[{}],re=/([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/y;let at=0;
 while(at<formula.length){re.lastIndex=at;const m=re.exec(formula);need(!!m,'formula');at=re.lastIndex;
  if(m![1]){need(m![1] in MASS,'element');const top=stack.at(-1)!;top[m![1]]=(top[m![1]]??0)+Number(m![2]||1);}
  else if(m![3])stack.push({});
  else{need(stack.length>1,'formula');const inner=stack.pop()!,top=stack.at(-1)!;for(const e in inner)top[e]=(top[e]??0)+inner[e]*Number(m![4]||1);}}
 need(stack.length===1&&formula.length>0,'formula');return stack[0];
}
export const molarMass=(formula:string)=>Object.entries(atoms(formula)).reduce((s,[e,n])=>s+n*MASS[e],0);
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
/** Atom counts on both sides for given coefficients. */
export function tally(left:readonly string[],right:readonly string[],k:readonly number[]):Record<string,[number,number]>{
 const out:Record<string,[number,number]>={};[...left,...right].forEach((f,i)=>{for(const [e,n] of Object.entries(atoms(f)))(out[e]??=[0,0])[i<left.length?0:1]+=n*k[i];});return out;}
export const isBalanced=(left:readonly string[],right:readonly string[],k:readonly number[])=>Object.values(tally(left,right,k)).every(([a,b])=>a===b);
/** Smallest whole coefficients, reactants first. The equation must have exactly one solution. */
export function balance(left:readonly string[],right:readonly string[]):number[]{
 const all=[...left,...right],elements=[...new Set(all.flatMap(f=>Object.keys(atoms(f))))],m=elements.map(e=>all.map((f,i)=>(atoms(f)[e]??0)*(i<left.length?1:-1)));
 const {rref,pivots}=rowReduce(m);need(pivots.length===all.length-1,'not_unique');const free=all.findIndex((_,j)=>!pivots.some(p=>p[1]===j)),v=all.map((_,j)=>j===free?1:-rref[pivots.find(p=>p[1]===j)![0]][free]);
 for(let q=1;q<=1000;q++){const w=v.map(x=>x*q),r=w.map(Math.round);if(w.every((x,i)=>Math.abs(x-r[i])<1e-7)){need(r.every(x=>x>0),'no_solution');const g=r.reduce(gcd);const k=r.map(x=>x/g);need(isBalanced(left,right,k),'unbalanced');return k;}}
 throw new StoichiometryError('no_solution');
}
export interface Reaction {left:readonly string[];right:readonly string[];k:readonly number[]}
/** Runs a reaction until a reactant is used up. Amounts in mol. */
export function react(r:Reaction,start:readonly number[]):{extent:number;limiting:number[];left:number[];made:number[]}{
 need(isBalanced(r.left,r.right,r.k),'unbalanced');need(start.length===r.left.length&&start.every(n=>n>=0),'amounts');
 const can=start.map((n,i)=>n/r.k[i]),extent=Math.min(...can);return {extent,limiting:can.flatMap((x,i)=>x-extent<1e-12*(1+extent)?[i]:[]),left:start.map((n,i)=>Math.max(0,n-extent*r.k[i])),made:r.right.map((_,i)=>extent*r.k[r.left.length+i])};
}
