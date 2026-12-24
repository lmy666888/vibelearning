import {uniform,type Rng} from './random';
/** State-vector simulator for up to 10 qubits. Qubit 0 is the lowest bit of the index. Spin ½ along an axis in the x–z plane is a qubit too. */
export class QubitError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new QubitError(code);};
export interface Register {n:number;re:number[];im:number[]}
/** 2 × 2 matrix [a, b, c, d], each entry [re, im]. */
export type Gate=readonly [Z,Z,Z,Z];type Z=readonly [number,number];
const h=Math.SQRT1_2;
export const GATES={I:[[1,0],[0,0],[0,0],[1,0]],X:[[0,0],[1,0],[1,0],[0,0]],Y:[[0,0],[0,-1],[0,1],[0,0]],Z:[[1,0],[0,0],[0,0],[-1,0]],H:[[h,0],[h,0],[h,0],[-h,0]],S:[[1,0],[0,0],[0,0],[0,1]],T:[[1,0],[0,0],[0,0],[h,h]]} as const satisfies Record<string,Gate>;
export const rotateY=(a:number):Gate=>[[Math.cos(a/2),0],[-Math.sin(a/2),0],[Math.sin(a/2),0],[Math.cos(a/2),0]];
export const rotateX=(a:number):Gate=>[[Math.cos(a/2),0],[0,-Math.sin(a/2)],[0,-Math.sin(a/2)],[Math.cos(a/2),0]];
export const rotateZ=(a:number):Gate=>[[Math.cos(a/2),-Math.sin(a/2)],[0,0],[0,0],[Math.cos(a/2),Math.sin(a/2)]];
export function zeros(n:number):Register{need(Number.isInteger(n)&&n>=1&&n<=10,'size');const re=Array(2**n).fill(0) as number[],im=[...re];re[0]=1;return {n,re,im};}
export function applyGate(s:Register,g:Gate,target:number,controls:readonly number[]=[]):Register{
 need([target,...controls].every(q=>Number.isInteger(q)&&q>=0&&q<s.n)&&!controls.includes(target),'qubit');const re=[...s.re],im=[...s.im],bit=1<<target,mask=controls.reduce((m,c)=>m|1<<c,0),[a,b,c,d]=g;
 for(let i=0;i<re.length;i++){if(i&bit||(i&mask)!==mask)continue;const j=i|bit,x=s.re[i],y=s.im[i],u=s.re[j],v=s.im[j];
  re[i]=a[0]*x-a[1]*y+b[0]*u-b[1]*v;im[i]=a[0]*y+a[1]*x+b[0]*v+b[1]*u;re[j]=c[0]*x-c[1]*y+d[0]*u-d[1]*v;im[j]=c[0]*y+c[1]*x+d[0]*v+d[1]*u;}
 return {n:s.n,re,im};
}
export const probabilities=(s:Register)=>s.re.map((x,i)=>x*x+s.im[i]**2);
export const chanceOfOne=(s:Register,q:number)=>probabilities(s).reduce((p,x,i)=>p+(i>>q&1?x:0),0);
/** Measures one qubit: a random result and the state afterwards. */
export function measure(s:Register,q:number,rng:Rng):{bit:0|1;state:Register}{
 need(Number.isInteger(q)&&q>=0&&q<s.n,'qubit');const one=chanceOfOne(s,q),bit=uniform(rng)<one?1:0,k=1/Math.sqrt(bit?one:1-one),keep=(v:number,i:number)=>(i>>q&1)===bit?v*k:0;return {bit,state:{n:s.n,re:s.re.map(keep),im:s.im.map(keep)}};
}
/** Measures spin along an axis tilted by `angle` from z in the x–z plane; 0 = up along that axis. */
export function measureAlong(s:Register,q:number,angle:number,rng:Rng){const m=measure(applyGate(s,rotateY(-angle),q),q,rng);return {bit:m.bit,state:applyGate(m.state,rotateY(angle),q)};}
/** Chance of "up" along `angle` for a spin prepared up along `from`. */
export const chanceUp=(from:number,angle:number)=>1-chanceOfOne(applyGate(applyGate(zeros(1),rotateY(from),0),rotateY(-angle),0),0);
