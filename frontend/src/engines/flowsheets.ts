/** Material balances of simple steady processes. Amounts are per unit of time; what goes in must come out. */
import {solve} from './linalg';
export class FlowsheetError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new FlowsheetError(code);};
/** Drying: the solid stays, the water share falls from w0 to w1. */
export function dry(mass:number,w0:number,w1:number){need(mass>0&&w0>=0&&w0<1&&w1>=0&&w1<=w0,'dry');const solid=mass*(1-w0),left=solid/(1-w1);return {solid,left,removed:mass-left};}
/** Mixing streams [mass, share]. */
export const mix=(s:readonly (readonly [number,number])[])=>{const mass=s.reduce((a,x)=>a+x[0],0);need(mass>0,'mix');return {mass,share:s.reduce((a,x)=>a+x[0]*x[1],0)/mass};};
export interface Loop {/** Fresh reactant and inert. */feed:number;inert:number;/** Share of the reactant converted in one pass. */pass:number;/** Share of the unreacted stream that is let out. */purge:number}
/** Steady state of reactor, separator and recycle with a purge, from the balances as linear equations. Null if inert has no way out. */
export function loop(l:Loop):{reactor:number;inert:number;product:number;lost:number;overall:number;recycle:number}|null{
 need(l.feed>0&&l.inert>=0&&l.pass>0&&l.pass<1&&l.purge>=0&&l.purge<=1,'loop');if(l.purge===0&&l.inert>0)return null;const back=1-l.purge;
 // Unknowns: reactant and inert entering the reactor.
 const x=solve([[1-back*(1-l.pass),0],[0,l.purge===0?1:1-back]],[l.feed,l.inert])!,product=l.pass*x[0],out=(1-l.pass)*x[0];return {reactor:x[0],inert:x[1],product,lost:l.purge*out,overall:product/l.feed,recycle:back*(out+x[1])};
}
/** The same loop from an empty start, one pass after the other. */
export function passes(l:Loop,n:number){need(Number.isInteger(n)&&n>=1&&n<=2000,'passes');let a=0,i=0;const out:{reactor:number;inert:number;product:number}[]=[];for(let k=0;k<n;k++){const ra=l.feed+a,ri=l.inert+i;out.push({reactor:ra,inert:ri,product:l.pass*ra});a=(1-l.purge)*(1-l.pass)*ra;i=(1-l.purge)*ri;}return out;}
