import {leastSquares} from './linalg';
import {integer,type Rng} from './random';
/** Fitting curves and checking them on data they have not seen. */
export class RegressionError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new RegressionError(code);};
export type Pt=readonly [number,number];
export interface Fit {degree:number;/** Weights of the Legendre polynomials on the scaled range. */w:number[];mid:number;half:number}
const basis=(u:number,n:number)=>{const p=[1,u];for(let k=1;k<n;k++)p.push(((2*k+1)*u*p[k]-k*p[k-1])/(k+1));return p.slice(0,n+1);};
/** Least squares with a polynomial; Legendre polynomials keep the equations well behaved. */
export function polyfit(d:readonly Pt[],degree:number,weights?:readonly number[]):Fit{need(Number.isInteger(degree)&&degree>=0&&degree<=20&&d.length>degree,'degree');const xs=d.map(p=>p[0]),lo=Math.min(...xs),hi=Math.max(...xs),mid=(lo+hi)/2,half=(hi-lo)/2||1,q=d.map((_,i)=>Math.sqrt(weights?.[i]??1)),w=leastSquares(d.map((p,i)=>basis((p[0]-mid)/half,degree).map(v=>v*q[i])),d.map((p,i)=>p[1]*q[i]));if(!w)throw new RegressionError('same_places');return {degree,w,mid,half};}
export const predict=(f:Fit,x:number)=>{const b=basis((x-f.mid)/f.half,f.degree);return f.w.reduce((s,w,i)=>s+w*b[i],0);};
/** Root of the mean squared error. */
export const rmse=(f:Fit,d:readonly Pt[])=>{need(d.length>0,'data');return Math.sqrt(d.reduce((s,p)=>s+(predict(f,p[0])-p[1])**2,0)/d.length);};
export const straight=(d:readonly Pt[],weights?:readonly number[])=>{const f=polyfit(d,1,weights),slope=f.w[1]/f.half;return {slope,offset:f.w[0]-slope*f.mid};};
/** Straight line with the smallest sum of distances (not squares). The best one passes through two of the points. */
export function robust(d:readonly Pt[]){need(d.length>=2&&d.length<=60,'data');let best={slope:0,offset:0,sum:Infinity};for(let i=0;i<d.length;i++)for(let j=0;j<i;j++){if(d[i][0]===d[j][0])continue;const slope=(d[i][1]-d[j][1])/(d[i][0]-d[j][0]),offset=d[i][1]-slope*d[i][0],sum=d.reduce((s,p)=>s+Math.abs(p[1]-slope*p[0]-offset),0);if(sum<best.sum-1e-12)best={slope,offset,sum};}need(best.sum<Infinity,'same_places');return best;}
/** Numbers of the test points in each of k parts; every point is tested once. */
export function folds(n:number,k:number,g:Rng):number[][]{need(Number.isInteger(k)&&k>=2&&k<=n,'folds');const order=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=integer(g,i+1);[order[i],order[j]]=[order[j],order[i]];}return Array.from({length:k},(_,f)=>order.filter((_,i)=>i%k===f));}
/** Error on points left out of the fit, averaged over the parts. */
export function crossValidate(d:readonly Pt[],degree:number,parts:readonly (readonly number[])[]){let s=0;for(const part of parts){const out=new Set(part),f=polyfit(d.filter((_,i)=>!out.has(i)),degree);for(const i of part)s+=(predict(f,d[i][0])-d[i][1])**2;}return Math.sqrt(s/d.length);}
/** Classifier on yes/no data: each chosen feature votes with the sign it had in training. */
export function voteAccuracy(X:readonly (readonly number[])[],y:readonly (1|-1)[],pick:number,parts:readonly (readonly number[])[],leak:boolean){const n=y.length,p=X[0].length;need(pick>0&&pick<=p,'pick');const score=(rows:readonly number[])=>Array.from({length:p},(_,j)=>rows.reduce((s,i)=>s+X[i][j]*y[i],0)),top=(s:readonly number[])=>s.map((v,j)=>[Math.abs(v),j]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,pick).map(q=>q[1]),all=Array.from({length:n},(_,i)=>i),before=leak?top(score(all)):null;let right=0;
 for(const part of parts){const out=new Set(part),s=score(all.filter(i=>!out.has(i))),use=before??top(s);for(const i of part){const v=use.reduce((t,j)=>t+Math.sign(s[j])*X[i][j],0);if((v>=0?1:-1)===y[i])right++;}}return right/n;}
