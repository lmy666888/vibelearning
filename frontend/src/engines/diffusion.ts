/** Diffusion in solids: Fick's laws, random walks and the effect of temperature. SI units. */
import {createRng,nextUint32} from './random';
export class DiffusionError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new DiffusionError(code);};
export const R=8.314462618;
/** Complementary error function (rational Chebyshev fit, Numerical Recipes form; relative error below 1.2 × 10⁻⁷). */
export function erfc(x:number){const z=Math.abs(x),t=1/(1+z/2),r=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))));return x>=0?r:2-r;}
export const erfcInverse=(y:number)=>{need(y>0&&y<2,'erfc');let lo=-6,hi=6;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(erfc(m)>y)lo=m;else hi=m;}return (lo+hi)/2;};
/** Carbon in face-centred iron. */
export const CARBON={D0:2.3e-5,Q:148000};
export const coefficient=(T:number,m=CARBON)=>{need(T>0,'temperature');return m.D0*Math.exp(-m.Q/(R*T));};
/** Concentration at depth x after time t, when the surface is held at cs. */
export const profile=(x:number,t:number,D:number,c0:number,cs:number)=>{need(x>=0&&t>=0&&D>0,'profile');return t===0?(x===0?cs:c0):c0+(cs-c0)*erfc(x/(2*Math.sqrt(D*t)));};
/** Time until the concentration c is reached at depth x. */
export const timeFor=(x:number,c:number,D:number,c0:number,cs:number)=>{need(x>0&&(c-c0)/(cs-c0)>0&&(c-c0)/(cs-c0)<1,'target');return (x/(2*erfcInverse((c-c0)/(cs-c0))))**2/D;};
export const depthFor=(t:number,c:number,D:number,c0:number,cs:number)=>{need(t>=0&&(c-c0)/(cs-c0)>0&&(c-c0)/(cs-c0)<1,'target');return 2*Math.sqrt(D*t)*erfcInverse((c-c0)/(cs-c0));};
/** Positions of walkers that step one place left or right at random; one row per requested time. */
export function walk(walkers:number,times:readonly number[],seed:number):number[][]{need(walkers>=1&&walkers<=5000&&times.every((t,i)=>Number.isInteger(t)&&t>=0&&t<=2000&&(i===0||t>=times[i-1])),'walk');const g=createRng(seed),x=new Array<number>(walkers).fill(0);/* One random bit per step. */let now=0,bits=0,left=0;return times.map(t=>{for(;now<t;now++)for(let i=0;i<walkers;i++){if(left===0){bits=nextUint32(g);left=32;}x[i]+=bits&1?1:-1;bits>>>=1;left--;}return [...x];});}
export const typicalDistance=(x:readonly number[])=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);
/** Exact root-mean-square distance after n steps. */
export const expectedDistance=(n:number)=>Math.sqrt(n);
