/** Plane trusses by the direct stiffness method: straight bars, hinged joints, loads at the joints. */
import {solve} from './linalg';
export class TrussError extends Error {}
export interface Joint {x:number;y:number;/** Held in x, in y. */fix?:'x'|'y'|'xy'}
export interface Bar {a:number;b:number;/** Stiffness E·A, N. */EA:number}
export interface Truss {joints:readonly Joint[];bars:readonly Bar[];/** Force on a joint, N, y upwards. */loads:readonly {at:number;fx?:number;fy?:number}[]}
export interface TrussResult {/** Displacement of every joint, m. */moves:[number,number][];/** Bar forces, N; positive is tension. */forces:number[];reactions:{at:number;fx:number;fy:number}[]}
export const barLength=(t:Pick<Truss,'joints'>,b:Pick<Bar,'a'|'b'>)=>Math.hypot(t.joints[b.b].x-t.joints[b.a].x,t.joints[b.b].y-t.joints[b.a].y);
/** Bars + held directions − 2 · joints: below zero it must move; above zero bars are redundant. */
export const count=(t:Truss)=>t.bars.length+t.joints.reduce((s,j)=>s+(j.fix?.length??0),0)-2*t.joints.length;
/** Null when the truss is a mechanism: it can move without stretching a bar. */
export function analyse(t:Truss):TrussResult|null{
 const n=t.joints.length;if(!(n>=2&&n<=30&&t.bars.length>0&&t.bars.every(b=>b.a!==b.b&&b.a>=0&&b.b>=0&&b.a<n&&b.b<n&&b.EA>0&&barLength(t,b)>0)&&t.loads.every(l=>l.at>=0&&l.at<n)))throw new TrussError('truss');
 const top=Math.max(...t.bars.map(b=>b.EA/barLength(t,b))),K=Array.from({length:2*n},()=>Array(2*n).fill(0) as number[]),f=Array(2*n).fill(0) as number[],dir=(b:Bar)=>{const l=barLength(t,b);return [(t.joints[b.b].x-t.joints[b.a].x)/l,(t.joints[b.b].y-t.joints[b.a].y)/l] as const;};
 for(const b of t.bars){const [c,s]=dir(b),k=b.EA/barLength(t,b)/top,v=[-c,-s,c,s],at=[2*b.a,2*b.a+1,2*b.b,2*b.b+1];for(let i=0;i<4;i++)for(let j=0;j<4;j++)K[at[i]][at[j]]+=k*v[i]*v[j];}
 for(const l of t.loads){f[2*l.at]+=l.fx??0;f[2*l.at+1]+=l.fy??0;}
 const free=t.joints.flatMap((j,i)=>[...(j.fix?.includes('x')?[]:[2*i]),...(j.fix?.includes('y')?[]:[2*i+1])]),size=Math.max(1,...f.map(Math.abs)),x=free.length?solve(free.map(i=>free.map(j=>K[i][j])),free.map(i=>f[i]/size)):[];
 // A mechanism shows as a singular matrix; rounding can hide it behind absurd movements.
 if(!x||x.some(v=>!Number.isFinite(v)||Math.abs(v)>1e8))return null;
 const u=Array(2*n).fill(0) as number[];free.forEach((i,k)=>{u[i]=x[k]*size/top;});
 const forces=t.bars.map(b=>{const [c,s]=dir(b);return b.EA/barLength(t,b)*(c*(u[2*b.b]-u[2*b.a])+s*(u[2*b.b+1]-u[2*b.a+1]));});
 const reactions=t.joints.flatMap((j,i)=>j.fix?[{at:i,fx:0,fy:0}]:[]);for(const r of reactions){for(const [k,b] of t.bars.entries()){const [c,s]=dir(b),way=b.a===r.at?-1:b.b===r.at?1:0;r.fx+=way*forces[k]*c;r.fy+=way*forces[k]*s;}for(const l of t.loads)if(l.at===r.at){r.fx-=l.fx??0;r.fy-=l.fy??0;}const w=t.joints[r.at].fix!;if(!w.includes('x'))r.fx=0;if(!w.includes('y'))r.fy=0;}
 return {moves:t.joints.map((_,i)=>[u[2*i],u[2*i+1]]),forces,reactions};
}
/** Pratt bridge with `panels` panels (even) of width w and height h: joints 0…panels on the road, then the upper joints. Upper corners are over the first inner road joints. */
export function bridge(panels:number,w:number,h:number,EA:number,diagonals:'pratt'|'howe'='pratt'):Pick<Truss,'joints'|'bars'>&{kinds:('road'|'top'|'post'|'diagonal'|'end')[]}{
 if(!(Number.isInteger(panels)&&panels>=4&&panels<=12&&panels%2===0&&w>0&&h>0&&EA>0))throw new TrussError('bridge');const joints:Joint[]=[],bars:Bar[]=[],kinds:('road'|'top'|'post'|'diagonal'|'end')[]=[],add=(a:number,b:number,k:typeof kinds[number])=>{bars.push({a,b,EA});kinds.push(k);},up=(i:number)=>panels+i;
 for(let i=0;i<=panels;i++)joints.push({x:i*w,y:0,...(i===0?{fix:'xy' as const}:i===panels?{fix:'y' as const}:{})});for(let i=1;i<panels;i++)joints.push({x:i*w,y:h});
 for(let i=0;i<panels;i++)add(i,i+1,'road');for(let i=1;i<panels-1;i++)add(up(i),up(i+1),'top');for(let i=1;i<panels;i++)add(i,up(i),'post');add(0,up(1),'end');add(panels,up(panels-1),'end');
 for(let i=1;i<panels-1;i++){const left=i<panels/2;if(left===(diagonals==='pratt'))add(up(i),i+1,'diagonal');else add(i,up(i+1),'diagonal');}
 return {joints,bars,kinds};
}
