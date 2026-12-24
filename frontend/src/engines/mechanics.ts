import {fixedStep,solveFixed,solveSymplectic,type Rhs} from './ode';
/** Lagrangian and Hamiltonian mechanics: action of a path, pendulum, bead on a turning hoop, double pendulum. */
export const G=9.81;
export class MechanicsError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new MechanicsError(code);};

/** Action ∫(½mv² − mgy)dt along straight pieces between equally spaced times. */
export function action(y:readonly number[],T:number,g=G,m=1){need(y.length>1&&T>0,'path');const h=T/(y.length-1);let s=0;for(let i=1;i<y.length;i++)s+=(m*((y[i]-y[i-1])/h)**2/2-m*g*(y[i]+y[i-1])/2)*h;return s;}
/** Free flight that starts and ends at height 0 after time T, bent by `a1` sin(πt/T) + `a2` sin(2πt/T). */
export const bentPath=(T:number,a1:number,a2:number,n=200,g=G)=>Array.from({length:n+1},(_,i)=>{const t=T*i/n;return g*t*(T-t)/2+a1*Math.sin(Math.PI*i/n)+a2*Math.sin(2*Math.PI*i/n);});

/** Exact pendulum period from the arithmetic–geometric mean. */
export function pendulumPeriod(theta0:number,l=1,g=G){need(Math.abs(theta0)<Math.PI,'angle');let a=1,b=Math.cos(theta0/2);while(Math.abs(a-b)>1e-15*a)[a,b]=[(a+b)/2,Math.sqrt(a*b)];return 2*Math.PI*Math.sqrt(l/g)/a;}
/** Energy of a pendulum per m·g·l, with ω in units of √(g/l): 1 separates swinging from turning over. */
export const pendulumEnergy=(theta:number,w:number)=>w*w/2-Math.cos(theta);

/** Bead on a hoop turning with angular speed w; k = g/R. θ is measured from the bottom. */
export const hoopAcceleration=(theta:number,w:number,k:number)=>Math.sin(theta)*(w*w*Math.cos(theta)-k);
export const hoopPotential=(theta:number,w:number,k:number)=>-k*Math.cos(theta)-w*w*Math.sin(theta)**2/2;
/** Stable resting angle: the bottom until w² exceeds g/R. */
export const hoopRest=(w:number,k:number)=>w*w<=k?0:Math.acos(k/(w*w));

/** Double pendulum of two equal point masses on equal massless rods. State: θ1, θ2, p1, p2 (canonical), for m = l = 1. */
export type Double=readonly [number,number,number,number];
const rates=([a,b,p,q]:readonly number[]):[number,number]=>{const c=Math.cos(a-b),d=2-c*c;return [(p-c*q)/d,(2*q-c*p)/d];};
export const doubleRhs:Rhs=(_,y)=>{const [u,v]=rates(y),s=u*v*Math.sin(y[0]-y[1]);return [u,v,-s-2*G*Math.sin(y[0]),s-G*Math.sin(y[1])];};
export const doubleEnergy=(y:readonly number[])=>{const [u,v]=rates(y);return u*u+v*v/2+u*v*Math.cos(y[0]-y[1])-G*(2*Math.cos(y[0])+Math.cos(y[1]));};
/** Implicit midpoint rule: symplectic for any Hamiltonian, in canonical variables. Solved by fixed-point iteration. */
export function implicitMidpoint(f:Rhs,t:number,y:readonly number[],h:number):number[]{
 let k=f(t,y);for(let i=0;i<100;i++){const next=f(t+h/2,y.map((v,j)=>v+h*k[j]/2)),gap=next.reduce((m,v,j)=>Math.max(m,Math.abs(v-k[j])/(1+Math.abs(v))),0);k=next;if(gap<1e-12)return y.map((v,j)=>v+h*k[j]);}
 throw new MechanicsError('step_too_large');
}
export type Integrator='euler'|'rk4'|'midpoint';
export function runDouble(method:Integrator,start:Double,h:number,steps:number,every=1){
 need(h>0&&Number.isInteger(steps)&&steps>0&&steps<=1e6,'steps');let y:number[]=[...start];const out:{t:number;y:number[]}[]=[{t:0,y}];
 for(let i=1;i<=steps;i++){y=method==='midpoint'?implicitMidpoint(doubleRhs,0,y,h):fixedStep(method,doubleRhs,0,y,h);if(!y.every(Number.isFinite))break;if(i%every===0)out.push({t:i*h,y});}
 return out;
}
/** Positions of both masses, pivot at the origin. */
export const bobs=(y:readonly number[]):[[number,number],[number,number]]=>{const a:[number,number]=[Math.sin(y[0]),-Math.cos(y[0])];return [a,[a[0]+Math.sin(y[1]),a[1]-Math.cos(y[1])]];};

export type OrbitMethod='euler'|'rk4'|'leapfrog';
/** Planet on an ellipse with half-axis 1 and period 2π, started at the far end. The true energy is −½ and the true orbit closes after every turn. */
export function orbit(method:OrbitMethod,ecc:number,perTurn:number,turns:number){
 need(ecc>=0&&ecc<1&&Number.isInteger(perTurn*turns)&&perTurn>=4,'orbit');const h=2*Math.PI/perTurn,q=[1+ecc,0],v=[0,Math.sqrt((1-ecc)/(1+ecc))],n=perTurn*turns,pull=(x:readonly number[])=>{const c=-(Math.hypot(x[0],x[1])**-3);return [c*x[0],c*x[1]];};
 const pts=method==='leapfrog'?(r=>r.q.map((p,i)=>[...p,...r.v[i]]))(solveSymplectic('leapfrog',pull,q,v,h,n)):solveFixed(method,(_,y)=>[y[2],y[3],...pull(y)],0,[...q,...v],h,n).y;
 return pts.map((p,i)=>({turn:i/perTurn,x:p[0],y:p[1],E:(p[2]**2+p[3]**2)/2-1/Math.hypot(p[0],p[1])}));
}
