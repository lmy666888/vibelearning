/** Finite differences in one dimension: heat conduction and waves, with fixed ends. */
export class PdeError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new PdeError(code);};
export type HeatScheme='explicit'|'implicit'|'crank-nicolson';
/** `steps` steps of u_t = α u_xx with r = α dt / dx². The end values stay as they are. */
export function stepHeat(u0:readonly number[],r:number,scheme:HeatScheme,steps=1):number[]{
 const n=u0.length;need(n>=3&&r>0&&Number.isInteger(steps)&&steps>=0,'heat');let u=[...u0];const w={explicit:0,implicit:1,'crank-nicolson':.5}[scheme],a=w*r,b=(1-w)*r,c=Array(n).fill(0) as number[];
 for(let i=1;i<n-1;i++)c[i]=a/(1+2*a-a*c[i-1]);
 for(let k=0;k<steps;k++){const v=[...u];for(let i=1;i<n-1;i++)v[i]=u[i]+b*(u[i-1]-2*u[i]+u[i+1]);
  if(a){for(let i=1;i<n-1;i++)v[i]=(v[i]+a*v[i-1])*(c[i]/a);for(let i=n-2;i>0;i--)v[i]+=c[i]*v[i+1];}u=v;}
 return u;
}
/** Factor by which one step multiplies the pattern sin(kx) with phase kdx = φ. */
export const heatFactor=(r:number,phi:number,scheme:HeatScheme)=>{const s=4*r*Math.sin(phi/2)**2;return scheme==='explicit'?1-s:scheme==='implicit'?1/(1+s):(1-s/2)/(1+s/2);};
/** Exact: rod of length L, ends at 0, initially T0 everywhere. */
export function coolingRod(x:number,t:number,L:number,alpha:number,T0:number){if(t<=0)return T0;let s=0;for(let k=1;k<400;k+=2){const q=k*Math.PI/L,e=Math.exp(-alpha*q*q*t);s+=4*T0/(k*Math.PI)*Math.sin(q*x)*e;if(e<1e-17)break;}return s;}
/** Waves u_tt = c² u_xx, started at rest, with Courant number C = c dt / dx. */
export interface WaveLine {u:number[];before:number[];C:number;steps:number}
export function createWave(u:readonly number[],C:number):WaveLine{need(u.length>=3&&C>0,'wave');const c=C*C/2,prev=u.map((v,i)=>i&&i<u.length-1?v+c*(u[i-1]-2*v+u[i+1]):v);return {u:[...u],before:prev,C,steps:0};}
export function stepWave(w:WaveLine,steps=1):WaveLine{let {u,before}=w;const c=w.C*w.C,n=u.length;for(let k=0;k<steps;k++){const next=[...u];for(let i=1;i<n-1;i++)next[i]=2*u[i]-before[i]+c*(u[i-1]-2*u[i]+u[i+1]);before=u;u=next;}return {...w,u,before,steps:w.steps+steps};}
/** Speed of a wave on the grid relative to the true speed, for `cells` grid cells per wavelength; null when it grows without limit. */
export function gridSpeed(C:number,cells:number):number|null{need(C>0&&cells>=2,'grid');const s=C*Math.sin(Math.PI/cells);return s>1?null:Math.asin(s)*cells/(Math.PI*C);}
export const rms=(a:readonly number[],b:readonly number[])=>Math.sqrt(a.reduce((s,v,i)=>s+(v-b[i])**2,0)/a.length);
/** Slope of f at x from two points a distance h apart. */
export const forwardDifference=(f:(x:number)=>number,x:number,h:number)=>{need(h>0,'step');return (f(x+h)-f(x))/h;};
/** Cell updates the explicit heat scheme needs to reach time `t` (rod of length 1, diffusivity 1) at the ratio r. */
export const explicitWork=(cells:number,t:number,r=.5)=>{need(cells>=2&&t>0&&r>0,'work');return Math.ceil(t*cells*cells/r-1e-9)*(cells-1);};
