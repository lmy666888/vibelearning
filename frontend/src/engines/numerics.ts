/** Root finding, polynomial interpolation and rounding errors, with every step recorded. */
export class NumericsError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new NumericsError(code);};
type Fn=(x:number)=>number;
/** Halves [a, b] until it is shorter than `tol`; each entry is the interval before that halving, with its midpoint. */
export function bisect(f:Fn,a:number,b:number,tol:number):{steps:{a:number;b:number;m:number}[];root:number}{
 need(b>a&&tol>0&&f(a)*f(b)<=0,'bracket');const steps:{a:number;b:number;m:number}[]=[],sa=Math.sign(f(a));while(b-a>tol&&steps.length<2000){const m=(a+b)/2;if(m===a||m===b)break;steps.push({a,b,m});if(Math.sign(f(m))===sa)a=m;else b=m;}return {steps,root:(a+b)/2};
}
export type NewtonEnd='converged'|'flat'|'limit'|'diverged';
/** Newton's method; `x` holds every estimate, the start included. */
export function newton(f:Fn,df:Fn,x0:number,tol:number,limit=60):{x:number[];end:NewtonEnd}{
 need(tol>0&&Number.isInteger(limit)&&limit>0,'newton');const x=[x0];for(let i=0;i<limit;i++){const a=x.at(-1)!,d=df(a);if(d===0)return {x,end:f(a)===0?'converged':'flat'};const b=a-f(a)/d;if(!Number.isFinite(b)||Math.abs(b)>1e12)return {x,end:'diverged'};x.push(b);if(Math.abs(b-a)<=tol)return {x,end:'converged'};}return {x,end:'limit'};
}
/** n + 1 nodes on [−1, 1]: evenly spaced, or crowded towards the ends (Chebyshev). */
export const nodes=(kind:'even'|'crowded',n:number)=>{need(Number.isInteger(n)&&n>=1&&n<=60,'nodes');return Array.from({length:n+1},(_,i)=>kind==='even'?-1+2*i/n:-Math.cos((2*i+1)*Math.PI/(2*n+2)));};
/** The polynomial through (xs, ys), evaluated by the barycentric formula. */
export function interpolant(xs:readonly number[],ys:readonly number[]):Fn{
 need(xs.length===ys.length&&xs.length>0&&new Set(xs).size===xs.length,'points');const w=xs.map((x,i)=>xs.reduce((p,z,j)=>j===i?p:p*2*(x-z),1)).map(p=>1/p);
 return x=>{let a=0,b=0;for(let i=0;i<xs.length;i++){const d=x-xs[i];if(d===0)return ys[i];a+=w[i]*ys[i]/d;b+=w[i]/d;}return a/b;};
}
/** Largest distance between two functions on [−1, 1]. */
export const worst=(f:Fn,g:Fn,cells=2000)=>{let m=0;for(let i=0;i<=cells;i++){const x=-1+2*i/cells;m=Math.max(m,Math.abs(f(x)-g(x)));}return m;};
/** Adds x to 0, n times, rounding after every addition. */
export const addUp=(x:number,n:number)=>{let s=0;for(let i=0;i<n;i++)s+=x;return s;};
/** Correct decimal digits of an approximation, from 0 to 16. */
export const digits=(approx:number,exact:number)=>{const e=Math.abs(approx-exact);return e===0?16:Math.max(0,Math.min(16,-Math.log10(e/Math.abs(exact))));};
/** (1 − cos x)/x² as written, and rewritten without subtracting nearly equal numbers. The limit at 0 is ½. */
export const cosineRatio={plain:(x:number)=>(1-Math.cos(x))/(x*x),rewritten:(x:number)=>.5*(Math.sin(x/2)/(x/2))**2};
/** Smaller root of x² − bx + 1 for b > 2, by the school formula and from the product of the roots. */
export const smallRoot={plain:(b:number)=>(b-Math.sqrt(b*b-4))/2,rewritten:(b:number)=>2/(b+Math.sqrt(b*b-4))};
/** Rounds to `n` significant decimal digits, like a small calculator. */
export const significant=(x:number,n:number)=>x===0?0:Number(x.toPrecision(n));
