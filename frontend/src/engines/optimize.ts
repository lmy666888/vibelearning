/** Descent methods on smooth functions and the simplex method for small linear programmes, with every step recorded. */
export class OptimizeError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new OptimizeError(code);};
export type Point=[number,number];
/** f = (a x² + b y²)/2: a bowl whose curvatures are a and b. */
export interface Bowl {a:number;b:number}
export const height=(q:Bowl,[x,y]:Point)=>(q.a*x*x+q.b*y*y)/2;
/** Gradient descent with momentum β (0 is the plain method): v ← βv − step·∇f, p ← p + v. Stops when f has fallen to `target` times its first value. */
export function descend(q:Bowl,start:Point,step:number,beta=0,target=1e-6,limit=20000):{path:Point[];end:'reached'|'limit'|'diverged'}{
 need(q.a>0&&q.b>0&&step>0&&beta>=0&&beta<1&&target>0,'descent');const path:Point[]=[start],f0=height(q,start);let [x,y]=start,vx=0,vy=0;
 for(let i=0;i<limit;i++){if(height(q,[x,y])<=target*f0)return {path,end:'reached'};vx=beta*vx-step*q.a*x;vy=beta*vy-step*q.b*y;x+=vx;y+=vy;path.push([x,y]);if(!(Math.abs(x)+Math.abs(y)<1e9))return {path,end:'diverged'};}return {path,end:'limit'};
}
/** Best fixed settings when the smallest and largest curvature are known. */
export const bestStep=(lo:number,hi:number)=>2/(lo+hi);
export const bestMomentum=(lo:number,hi:number)=>{const a=Math.sqrt(lo),b=Math.sqrt(hi);return {step:4/(a+b)**2,beta:((b-a)/(b+a))**2};};

/** Maximise c·x subject to A x ≤ b, x ≥ 0, with b ≥ 0. */
export interface Programme {c:number[];A:number[][];b:number[]}
export interface Corner {x:number[];value:number;/** Variables in the basis: 0…n−1 are x, then the slacks. */basis:number[]}
export type LpResult={status:'optimal';corners:Corner[];/** Gain in the best value per unit more of each limit. */prices:number[]}|{status:'unbounded';corners:Corner[]};
/** Tableau simplex, Bland's rule, so it cannot cycle. */
export function simplex(p:Programme):LpResult{
 const m=p.b.length,n=p.c.length;need(m>0&&n>0&&m<=20&&n<=20&&p.A.length===m&&p.A.every(r=>r.length===n)&&p.b.every(v=>v>=0),'programme');
 const T=p.A.map((r,i)=>[...r,...Array.from({length:m},(_,j)=>+(i===j)),p.b[i]]),z=[...p.c.map(v=>-v),...Array(m).fill(0) as number[],0],basis=Array.from({length:m},(_,i)=>n+i),corners:Corner[]=[];
 const note=()=>{const x=Array(n).fill(0) as number[];basis.forEach((v,i)=>{if(v<n)x[v]=T[i][n+m];});corners.push({x,value:z[n+m],basis:[...basis]});};note();
 for(let guard=0;guard<500;guard++){const col=z.findIndex((v,j)=>j<n+m&&v<-1e-10);if(col<0)return {status:'optimal',corners,prices:z.slice(n,n+m)};
  let row=-1;for(let i=0;i<m;i++)if(T[i][col]>1e-10){const r=T[i][n+m]/T[i][col],best=row<0?Infinity:T[row][n+m]/T[row][col];if(r<best-1e-12||(Math.abs(r-best)<=1e-12&&basis[i]<basis[row]))row=i;}
  if(row<0)return {status:'unbounded',corners};const d=T[row][col];T[row]=T[row].map(v=>v/d);for(let i=0;i<m;i++)if(i!==row&&T[i][col]){const k=T[i][col];T[i]=T[i].map((v,j)=>v-k*T[row][j]);}const k=z[col];for(let j=0;j<=n+m;j++)z[j]-=k*T[row][j];basis[row]=col;note();}
 throw new OptimizeError('limit');
}
/** Corners of a two-variable region, counter-clockwise from the lowest x. */
export function region(A:readonly (readonly number[])[],b:readonly number[]):Point[]{
 const L=[...A.map((r,i)=>[r[0],r[1],b[i]]),[-1,0,0],[0,-1,0]],out:Point[]=[];need(A.every(r=>r.length===2),'two_variables');
 for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const d=L[i][0]*L[j][1]-L[j][0]*L[i][1];if(Math.abs(d)<1e-12)continue;const x=(L[i][2]*L[j][1]-L[j][2]*L[i][1])/d,y=(L[i][0]*L[j][2]-L[j][0]*L[i][2])/d;if(L.every(l=>l[0]*x+l[1]*y<=l[2]+1e-9)&&!out.some(p=>Math.hypot(p[0]-x,p[1]-y)<1e-9))out.push([x+0,y+0]);}
 const cx=out.reduce((s,p)=>s+p[0],0)/out.length,cy=out.reduce((s,p)=>s+p[1],0)/out.length;return out.sort((p,q)=>Math.atan2(p[1]-cy,p[0]-cx)-Math.atan2(q[1]-cy,q[0]-cx));
}
