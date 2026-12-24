/** One electron in one dimension. Units: nm, eV, fs. Bound states, tunnelling and time evolution. */
export class QuantumError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new QuantumError(code);};
/** ħ²/2m for an electron (eV nm²), and ħ (eV fs). */
export const K=.0380998212,HBAR=.6582119569;
export interface Level {E:number;psi:number[]}
/** Lowest `count` states for potential values at interior points spaced dx, with impenetrable walls one step outside. Energies by Sturm bisection, states by inverse iteration. */
export function boundStates(V:readonly number[],dx:number,count:number):Level[]{
 const n=V.length,t=K/dx**2;need(n>=3&&n<=4000&&dx>0&&count>=1&&count<=Math.min(n,60)&&V.every(Number.isFinite),'well');const d=V.map(v=>v+2*t),lo=Math.min(...V),top=Math.max(...V)+4*t;
 const below=(E:number)=>{let c=0,q=1;for(let i=0;i<n;i++){q=d[i]-E-(i?t*t/q:0);if(q===0)q=1e-300;if(q<0)c++;}return c;};
 return Array.from({length:count},(_,m)=>{
  let a=lo,b=top;for(let i=0;i<80&&b-a>1e-13*Math.max(1,Math.abs(b));i++){const mid=(a+b)/2;if(below(mid)>m)b=mid;else a=mid;}
  const E=(a+b)/2;let psi=Array.from({length:n},(_,i)=>1+.3*Math.sin(1.7*i));
  for(let k=0;k<3;k++){const c=Array(n).fill(0) as number[],y=[...psi];let q=d[0]-E||1e-14;y[0]/=q;for(let i=1;i<n;i++){c[i-1]=-t/q;q=d[i]-E+t*c[i-1]||1e-14;y[i]=(y[i]+t*y[i-1])/q;}for(let i=n-2;i>=0;i--)y[i]-=c[i]*y[i+1];const s=Math.sqrt(y.reduce((z,v)=>z+v*v,0)*dx);psi=y.map(v=>v/s);}
  const first=psi.find(v=>Math.abs(v)>1e-4)??1;if(first<0)psi=psi.map(v=>-v);return {E,psi};
 });
}
export const infiniteWell=(n:number,L:number)=>K*(n*Math.PI/L)**2;
/** ħω of a harmonic oscillator V = ½kx² (k in eV/nm²). */
export const oscillatorQuantum=(k:number)=>Math.sqrt(2*K*k);
/** Probability of passing a rectangular barrier (or well, V0 < 0) of width w. */
export function transmission(E:number,V0:number,w:number){need(E>0&&w>=0,'barrier');if(V0===0||w===0)return 1;if(Math.abs(E-V0)<1e-9)return 1/(1+E*w*w/(4*K));const a=Math.sqrt(Math.abs(V0-E)/K)*w,s=E<V0?Math.sinh(a):Math.sin(a);return 1/(1+V0*V0*s*s/(4*E*Math.abs(V0-E)));}

export interface Wave {re:number[];im:number[]}
export function packet(n:number,dx:number,x0:number,sigma:number,E:number):Wave{need(E>=0&&sigma>0,'packet');const k=Math.sqrt(E/K),re:number[]=[],im:number[]=[];let s=0;for(let i=0;i<n;i++){const x=i*dx-x0,a=Math.exp(-x*x/(4*sigma*sigma));re.push(a*Math.cos(k*x));im.push(a*Math.sin(k*x));s+=a*a*dx;}const c=1/Math.sqrt(s);return {re:re.map(v=>v*c),im:im.map(v=>v*c)};}
export const density=(w:Wave)=>w.re.map((v,i)=>v*v+w.im[i]**2);
/** Crank–Nicolson: unitary, so the total probability stays 1. Walls at both ends. Keeps a copy every `every` steps. */
export function evolve(start:Wave,V:readonly number[],dx:number,dt:number,steps:number,every=steps):Wave[]{
 const n=V.length;need(start.re.length===n&&n>=3&&dx>0&&dt>0&&Number.isInteger(steps)&&steps>0,'evolution');
 // (1 + iβH) ψ' = (1 − iβH) ψ, β = dt/2ħ; H is tridiagonal with off-diagonal −t. The matrix is constant, so eliminate once.
 const t=K/dx**2,b=dt/(2*HBAR),o=-b*t,d=V.map(v=>b*(v+2*t)),cr=Array(n).fill(0) as number[],ci=[...cr],gr=[...cr],gi=[...cr];
 for(let i=0;i<n;i++){let r=1,m=d[i];if(i){r+=o*ci[i-1];m-=o*cr[i-1];}const q=r*r+m*m;gr[i]=r/q;gi[i]=-m/q;cr[i]=-o*gi[i];ci[i]=o*gr[i];}
 const re=[...start.re],im=[...start.im],yr=[...cr],yi=[...cr],out:Wave[]=[{re:[...re],im:[...im]}];
 for(let k=1;k<=steps;k++){
  for(let i=0;i<n;i++){const hr=d[i]*re[i]+o*((re[i-1]??0)+(re[i+1]??0)),hi=d[i]*im[i]+o*((im[i-1]??0)+(im[i+1]??0));let r=re[i]+hi,m=im[i]-hr;if(i){r+=o*yi[i-1];m-=o*yr[i-1];}yr[i]=r*gr[i]-m*gi[i];yi[i]=r*gi[i]+m*gr[i];}
  re[n-1]=yr[n-1];im[n-1]=yi[n-1];for(let i=n-2;i>=0;i--){re[i]=yr[i]-cr[i]*re[i+1]+ci[i]*im[i+1];im[i]=yi[i]-cr[i]*im[i+1]-ci[i]*re[i+1];}
  if(k%every===0)out.push({re:[...re],im:[...im]});
 }
 return out;
}

/** hc in eV nm. */
export const HC=1239.841984;
/** Typical work functions in eV, rounded: real samples differ by tenths, depending on the surface. */
export const METALS={potassium:2.3,sodium:2.4,zinc:4.3,copper:4.7} as const;
export const photonEnergy=(nm:number)=>{need(nm>0,'wavelength');return HC/nm;};
/** Largest kinetic energy of an emitted electron, or null when no electron is emitted. */
export const maxKinetic=(nm:number,work:number)=>{const k=photonEnergy(nm)-work;return k>0?k:null;};
/** Photocurrent (arbitrary units). `power`: light power; `V`: collector voltage, negative = retarding. Emission energies are assumed to be spread evenly from 0 to the maximum. */
export function photocurrent(nm:number,power:number,work:number,V:number){need(power>=0,'power');const k=maxKinetic(nm,work);if(k===null)return 0;const photons=power/photonEnergy(nm);return photons*Math.max(0,Math.min(1,1+V/k));}
