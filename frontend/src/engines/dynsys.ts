/** Equilibria and stability of autonomous systems, and two population models. Trajectories come from `ode.ts`. */
import {solveAdaptive,type OdeResult} from './ode';
export class DynsysError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new DynsysError(code);};
export type Kind='saddle'|'stable-node'|'unstable-node'|'stable-spiral'|'unstable-spiral'|'centre'|'degenerate';
/** Type of the origin for x′ = a x + b y, y′ = c x + d y, read from trace and determinant. */
export function classify(a:number,b:number,c:number,d:number):{kind:Kind;trace:number;det:number;disc:number}{
 const trace=a+d,det=a*d-b*c,disc=trace*trace-4*det,size=Math.max(1e-300,a*a+b*b+c*c+d*d),zero=(x:number,s:number)=>Math.abs(x)<=1e-12*s,kind:Kind=zero(det,size)?'degenerate':det<0?'saddle':zero(trace,Math.sqrt(size))?'centre':disc<0?(trace<0?'stable-spiral':'unstable-spiral'):trace<0?'stable-node':'unstable-node';
 return {kind,trace,det,disc};
}
export interface Equilibrium {x:number;/** Slope of f there: below 0 is stable. */slope:number;stable:boolean}
/** Zeros of f where it changes sign, found on a fine grid and refined by bisection. A zero that only touches the axis is not reported. */
export function equilibria(f:(x:number)=>number,lo:number,hi:number,cells=2000):Equilibrium[]{
 need(hi>lo&&Number.isInteger(cells)&&cells>0,'range');const out:Equilibrium[]=[],h=(hi-lo)/cells,add=(x:number)=>{const e=1e-6*(hi-lo),slope=(f(x+e)-f(x-e))/(2*e);out.push({x,slope,stable:slope<0});};
 for(let i=0;i<=cells;i++){let a=lo+i*h;const fa=f(a);if(fa===0){const l=f(a-h/2),r=f(a+h/2);if(l*r<0)add(a);continue;}if(i===cells)break;let b=a+h;const fb=f(b);if(fa*fb>=0)continue;for(let k=0;k<80;k++){const m=(a+b)/2;if(f(m)*fa>0)a=m;else b=m;}add((a+b)/2);}
 return out;
}
/** Growth with crowding and a constant catch: x′ = r x (1 − x/K) − H. */
export const harvest=(r:number,K:number,H:number)=>(x:number)=>r*x*(1-x/K)-H;
/** Largest catch per time that still has an equilibrium. */
export const maxHarvest=(r:number,K:number)=>r*K/4;
/** Stock over time; it stays at 0 once it is gone. */
export function stock(r:number,K:number,H:number,x0:number,T:number,n=200):{t:number;x:number}[]{
 need(r>0&&K>0&&H>=0&&x0>=0&&T>0,'stock');const f=harvest(r,K,H),h=T/n/10,out=[{t:0,x:x0}];let x=x0;
 for(let i=1;i<=n;i++){for(let k=0;k<10&&x>0;k++){const a=f(x),b=f(x+h/2*a),c=f(x+h/2*b),d=f(x+h*c);x=Math.max(0,x+h/6*(a+2*b+2*c+d));}out.push({t:T*i/n,x});}return out;
}
/** Prey x and predators y: x′ = x(a − b y) − e x, y′ = y(−c + d x) − e y; e is a rate that removes both alike. */
export interface Hunt {a:number;b:number;c:number;d:number;e:number}
export const balance=(p:Hunt)=>({x:(p.c+p.e)/p.d,y:(p.a-p.e)/p.b});
/** Constant along every exact path. */
export const huntInvariant=(p:Hunt,x:number,y:number)=>p.d*x-(p.c+p.e)*Math.log(x)+p.b*y-(p.a-p.e)*Math.log(y);
export function hunt(p:Hunt,x0:number,y0:number,T:number):OdeResult{need(x0>0&&y0>0&&p.a>p.e&&p.b>0&&p.c>0&&p.d>0&&p.e>=0,'hunt');return solveAdaptive((_,[x,y])=>[x*(p.a-p.e-p.b*y),y*(p.d*x-p.c-p.e)],0,[x0,y0],T,{rtol:1e-8,atol:1e-10,maxStep:.1});}
/** Mean of each variable over the whole periods in a path, by the trapezium rule between upward crossings of x = level. */
export function cycleMeans(r:OdeResult,level:number):{means:number[];period:number}|null{
 const cross:number[]=[];for(let i=1;i<r.t.length;i++)if(r.y[i-1][0]<level&&r.y[i][0]>=level)cross.push(i);if(cross.length<2)return null;const [i0,i1]=[cross[0],cross.at(-1)!],T=r.t[i1]-r.t[i0];
 return {means:r.y[0].map((_,k)=>{let s=0;for(let i=i0+1;i<=i1;i++)s+=(r.t[i]-r.t[i-1])*(r.y[i][k]+r.y[i-1][k])/2;return s/T;}),period:T/(cross.length-1)};
}
