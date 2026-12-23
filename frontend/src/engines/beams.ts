/** Straight elastic beams (Euler–Bernoulli) by the stiffness method: any supports, point loads and one uniform load. */
import {solve} from './linalg';
export class BeamError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new BeamError(code);};
export type Support={x:number;kind:'pin'|'fixed'};
export interface Beam {length:number;/** Bending stiffness, N·m². */EI:number;supports:readonly Support[];/** Downward forces, N. */loads:readonly {x:number;P:number}[];/** Downward load along the whole beam, N/m. */q?:number}
export interface BeamPoint {x:number;/** Shear force, N, just right of x. */V:number;/** Bending moment, N·m; positive where the lower side is stretched. */M:number;/** Deflection downwards, m. */w:number}
export interface BeamResult {reactions:{x:number;/** Upward force. */R:number;/** Clamping moment on the beam, clockwise positive. */moment:number}[];points:BeamPoint[];/** Largest absolute moment and deflection. */moment:{x:number;M:number};sag:{x:number;w:number}}
/** Null when the supports do not hold the beam. */
export function bend(b:Beam,n=200):BeamResult|null{
 const {length:L,supports,loads,q=0}=b;need(L>0&&b.EI>0&&supports.length>0&&supports.length<=8&&loads.length<=8&&n>=10&&n<=2000&&[...supports,...loads].every(s=>s.x>=0&&s.x<=L)&&new Set(supports.map(s=>s.x)).size===supports.length,'beam');
 // Unit length and unit EI while solving, so the matrix is well scaled.
 const xs=[...new Set([0,L,...supports.map(s=>s.x),...loads.map(l=>l.x)])].sort((a,c)=>a-c),N=xs.length,K=Array.from({length:2*N},()=>Array(2*N).fill(0) as number[]),f=Array(2*N).fill(0) as number[];
 for(let e=0;e<N-1;e++){const l=(xs[e+1]-xs[e])/L,k=[[12,6*l,-12,6*l],[6*l,4*l*l,-6*l,2*l*l],[-12,-6*l,12,-6*l],[6*l,2*l*l,-6*l,4*l*l]],g=q*L*l;for(let i=0;i<4;i++){for(let j=0;j<4;j++)K[2*e+i][2*e+j]+=k[i][j]/l**3;f[2*e+i]+=[g/2,g*l/12,g/2,-g*l/12][i];}}
 for(const p of loads)f[2*xs.indexOf(p.x)]+=p.P;
 const held=new Set(supports.flatMap(s=>{const i=2*xs.indexOf(s.x);return s.kind==='fixed'?[i,i+1]:[i];})),free=Array.from({length:2*N},(_,i)=>i).filter(i=>!held.has(i)),part=free.length?solve(free.map(i=>free.map(j=>K[i][j])),free.map(i=>f[i])):[];if(!part||part.some(v=>Math.abs(v)>1e9*(1+Math.max(...f.map(Math.abs)))))return null;
 const u=Array(2*N).fill(0) as number[];free.forEach((i,k)=>{u[i]=part[k];});const force=K.map((r,i)=>r.reduce((s,v,j)=>s+v*u[j],0)-f[i]);
 const reactions=supports.map(s=>{const i=2*xs.indexOf(s.x);return {x:s.x,R:-force[i],moment:s.kind==='fixed'?force[i+1]*L:0};}),up=L**3/b.EI;
 const at=(x:number):BeamPoint=>{let V=-q*x,M=-q*x*x/2;for(const r of reactions)if(r.x<=x&&!(r.x===L&&x===L)){V+=r.R;M+=r.R*(x-r.x)+r.moment;}for(const p of loads)if(p.x<=x&&!(p.x===L&&x===L)){V-=p.P;M-=p.P*(x-p.x);}
  const e=Math.min(N-2,Math.max(0,xs.findIndex((v,i)=>i<N-1&&x<=xs[i+1]))),l=(xs[e+1]-xs[e])/L,s=(x-xs[e])/(l*L),[a,ta,c,tc]=u.slice(2*e,2*e+4),w=a*(1-3*s*s+2*s**3)+ta*l*(s-2*s*s+s**3)+c*(3*s*s-2*s**3)+tc*l*(s**3-s*s)+q*L*l**4*s*s*(1-s)**2/24;return {x,V,M,w:w*up};};
 const points=[...new Set([...Array.from({length:n+1},(_,i)=>L*i/n),...xs])].sort((a,c)=>a-c).map(at),m=points.reduce((a,p)=>Math.abs(p.M)>Math.abs(a.M)*(1+1e-9)?p:a),d=points.reduce((a,p)=>Math.abs(p.w)>Math.abs(a.w)*(1+1e-9)?p:a);
 return {reactions,points,moment:{x:m.x,M:m.M},sag:{x:d.x,w:d.w}};
}
/** Second moment of area I, section modulus S = I/c and area. Lengths in m. */
export interface Section {I:number;S:number;A:number}
export const rectangle=(b:number,h:number):Section=>{need(b>0&&h>0,'section');return {I:b*h**3/12,S:b*h*h/6,A:b*h};};
/** Symmetric I-section: flange width b, total height h, flange thickness tf, web thickness tw. */
export function iSection(b:number,h:number,tf:number,tw:number):Section{need(b>tw&&tw>0&&tf>0&&h>2*tf,'section');const I=(b*h**3-(b-tw)*(h-2*tf)**3)/12;return {I,S:I/(h/2),A:2*b*tf+(h-2*tf)*tw};}
export const bendingStress=(M:number,s:Section)=>Math.abs(M)/s.S;
