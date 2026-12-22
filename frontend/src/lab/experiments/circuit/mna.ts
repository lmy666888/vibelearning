/**
 * Modified nodal analysis for resistors, ideal voltage sources and capacitors (DC + transient).
 * Capacitors use companion models: backward Euler for the first steps after a discontinuity (damps ringing),
 * trapezoidal afterwards (second order). Pure functions; SI units throughout.
 */
export type Element=
 {id:string;type:'resistor';a:number;b:number;r:number}|
 {id:string;type:'source';a:number;b:number;v:number}| // a = plus terminal
 {id:string;type:'capacitor';a:number;b:number;c:number};
export interface Netlist {nodes:number;ground:number;elements:Element[]}
/** `i` flows from a to b through the element; for a source it is therefore negative while it delivers power. */
export interface Solution {v:number[];i:Record<string,number>}
/** Leak to ground that keeps floating nodes solvable (1 TΩ). */
export const GMIN=1e-12;
/** Step used to read "now": capacitors behave as stiff sources holding their voltage. */
const INSTANT=1e-9;

interface LU {a:number[][];p:number[]}
/** Dense LU with partial pivoting; null when singular (e.g. two different ideal sources in parallel). */
export function factor(m:number[][]):LU|null{
 const n=m.length,a=m.map(r=>[...r]),p=a.map((_,i)=>i);
 for(let k=0;k<n;k++){
  let best=k;for(let r=k+1;r<n;r++)if(Math.abs(a[r][k])>Math.abs(a[best][k]))best=r;
  if(!(Math.abs(a[best][k])>1e-14))return null;
  [a[k],a[best]]=[a[best],a[k]];[p[k],p[best]]=[p[best],p[k]];
  for(let r=k+1;r<n;r++){const f=a[r][k]/=a[k][k];if(f)for(let c=k+1;c<n;c++)a[r][c]-=f*a[k][c];}
 }
 return {a,p};
}
export function backsolve({a,p}:LU,b:number[]):number[]{
 const n=a.length,x=p.map(i=>b[i]);
 for(let r=1;r<n;r++)for(let c=0;c<r;c++)x[r]-=a[r][c]*x[c];
 for(let r=n-1;r>=0;r--){for(let c=r+1;c<n;c++)x[r]-=a[r][c]*x[c];x[r]/=a[r][r];}
 return x;
}

function system(net:Netlist,h:number,method:'be'|'trap'){
 const sources=net.elements.filter(e=>e.type==='source'),n=net.nodes+sources.length,m=Array.from({length:n},()=>new Array<number>(n).fill(0));
 const geq=(c:number)=>(method==='be'?1:2)*c/h;
 for(let k=0;k<net.nodes;k++)m[k][k]+=GMIN;
 // Pin the reference node with a unit equation so voltages are relative to it.
 for(const e of net.elements){if(e.type==='source')continue;const g=e.type==='resistor'?1/e.r:geq(e.c);m[e.a][e.a]+=g;m[e.b][e.b]+=g;m[e.a][e.b]-=g;m[e.b][e.a]-=g;}
 sources.forEach((e,j)=>{const k=net.nodes+j;m[e.a][k]+=1;m[e.b][k]-=1;m[k][e.a]+=1;m[k][e.b]-=1;});
 m[net.ground]=m[net.ground].map((_,c)=>c===net.ground?1:0);
 const lu=factor(m);if(!lu)return null;
 /** One step from the previous capacitor voltages (and currents, for the trapezoidal rule). */
 return (vc:Record<string,number>,ic:Record<string,number>):Solution=>{
  const b=new Array<number>(n).fill(0),hist:Record<string,number>={};
  for(const e of net.elements)if(e.type==='capacitor'){const g=geq(e.c),s=g*(vc[e.id]??0)+(method==='trap'?ic[e.id]??0:0);hist[e.id]=s;b[e.a]+=s;b[e.b]-=s;}
  sources.forEach((e,j)=>{b[net.nodes+j]=e.v;});b[net.ground]=0;
  const x=backsolve(lu,b),v=x.slice(0,net.nodes),i:Record<string,number>={};
  for(const e of net.elements)if(e.type==='resistor')i[e.id]=(v[e.a]-v[e.b])/e.r;else if(e.type==='capacitor')i[e.id]=geq(e.c)*(v[e.a]-v[e.b])-hist[e.id];
  sources.forEach((e,j)=>{i[e.id]=x[net.nodes+j];});
  return {v,i};
 };
}
/** Voltages and currents right now, with each capacitor holding its stored voltage. Null if the circuit has no solution. */
export function solveNow(net:Netlist,vc:Record<string,number>={}):Solution|null{const step=system(net,INSTANT,'be');return step&&step(vc,{});}
/** DC steady state: capacitors are open circuits. */
export function solveDC(net:Netlist):Solution|null{const s=solveNow({...net,elements:net.elements.filter(e=>e.type!=='capacitor')});if(!s)return null;for(const e of net.elements)if(e.type==='capacitor')s.i[e.id]=0;return s;}

export interface Sample extends Solution {t:number}
const START_STEPS=4;
/** Integrates for `duration`, returning `samples` evenly spaced points (excluding t=0) and the final capacitor voltages. */
export function transient(net:Netlist,vc0:Record<string,number>,duration:number,samples=150,perSample=20):{samples:Sample[];vc:Record<string,number>}|null{
 const steps=samples*perSample,h=duration/steps,caps=net.elements.filter(e=>e.type==='capacitor');
 // The first full step is taken as small backward-Euler steps, then the rest are trapezoidal.
 const be=system(net,h/START_STEPS,'be'),tr=system(net,h,'trap');if(!be||!tr)return null;
 let vc={...vc0},ic:Record<string,number>={};const out:Sample[]=[];
 const take=(s:Solution)=>{vc=Object.fromEntries(caps.map(e=>[e.id,s.v[e.a]-s.v[e.b]]));ic=Object.fromEntries(caps.map(e=>[e.id,s.i[e.id]]));};
 for(let k=1;k<=steps;k++){
  let s!:Solution;if(k===1)for(let j=0;j<START_STEPS;j++){s=be(vc,ic);take(s);}else{s=tr(vc,ic);take(s);}
  if(k%perSample===0)out.push({t:k*h,...s});
 }
 return {samples:out,vc};
}
