/**
 * Dense linear algebra for small teaching matrices (up to 64 × 64). Pure, deterministic, plain JSON in and out.
 * Elimination records every row operation, so a lesson can replay exactly what the engine did.
 */
export type Matrix=number[][];
export type Vector=number[];
export interface Complex {re:number;im:number}
export class LinalgError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new LinalgError(code);};
export const MAX_DIM=64,EPS=2**-52;

export function shape(a:readonly (readonly number[])[]):[number,number]{
 need(a.length>0&&a.length<=MAX_DIM&&a[0].length>0&&a[0].length<=MAX_DIM&&a.every(r=>r.length===a[0].length&&r.every(Number.isFinite)),'matrix');return [a.length,a[0].length];
}
const square=(a:Matrix)=>{const [m,n]=shape(a);need(m===n,'square');return n;};
export const copy=(a:readonly (readonly number[])[]):Matrix=>a.map(r=>[...r]);
export const identity=(n:number):Matrix=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
export const transpose=(a:Matrix):Matrix=>a[0].map((_,j)=>a.map(r=>r[j]));
export const dot=(a:readonly number[],b:readonly number[])=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s;};
export const norm=(v:readonly number[])=>Math.hypot(...v);
export function multiply(a:Matrix,b:Matrix):Matrix{need(shape(a)[1]===shape(b)[0],'dimensions');const t=transpose(b);return a.map(r=>t.map(c=>dot(r,c)));}
export function apply(a:Matrix,v:readonly number[]):Vector{need(shape(a)[1]===v.length,'dimensions');return a.map(r=>dot(r,v));}
const maxAbs=(a:Matrix)=>Math.max(...a.flat().map(Math.abs));

export type RowOp={kind:'swap';a:number;b:number}|{kind:'scale';row:number;by:number}|{kind:'add';row:number;from:number;by:number};
export function applyRowOp(a:Matrix,op:RowOp):Matrix{
 const m=copy(a);
 if(op.kind==='swap')[m[op.a],m[op.b]]=[m[op.b],m[op.a]];
 else if(op.kind==='scale')m[op.row]=m[op.row].map(x=>x*op.by);
 else m[op.row]=m[op.row].map((x,j)=>x+op.by*m[op.from][j]);
 return m;
}
export interface ReduceStep {op:RowOp;pivot:[number,number];matrix:Matrix}
/** Reduced row echelon form with partial pivoting. `cols` limits pivots to the coefficient part of an augmented matrix. */
export function rowReduce(a:Matrix,cols=shape(a)[1]):{rref:Matrix;pivots:[number,number][];rank:number;steps:ReduceStep[]}{
 const [m,n]=shape(a);need(cols>=1&&cols<=n,'columns');
 const tol=Math.max(m,n)*EPS*maxAbs(a),steps:ReduceStep[]=[],pivots:[number,number][]=[];let x=copy(a),r=0;
 const does=(op:RowOp,pivot:[number,number],clear?:[number,number])=>{x=applyRowOp(x,op);if(clear)x[clear[0]][clear[1]]=0;steps.push({op,pivot,matrix:copy(x)});};
 for(let c=0;c<cols&&r<m;c++){
  let p=r;for(let i=r+1;i<m;i++)if(Math.abs(x[i][c])>Math.abs(x[p][c]))p=i;
  if(Math.abs(x[p][c])<=tol){for(let i=r;i<m;i++)x[i][c]=0;continue;}
  const at:[number,number]=[r,c];
  if(p!==r)does({kind:'swap',a:r,b:p},at);
  if(x[r][c]!==1){does({kind:'scale',row:r,by:1/x[r][c]},at);x[r][c]=1;steps.at(-1)!.matrix[r][c]=1;}
  for(let i=0;i<m;i++)if(i!==r&&x[i][c]!==0)does({kind:'add',row:i,from:r,by:-x[i][c]},at,[i,c]);
  pivots.push(at);r++;
 }
 return {rref:x,pivots,rank:r,steps};
}

export interface LU {l:Matrix;u:Matrix;/** Row i of PA is row perm[i] of A. */perm:number[];sign:1|-1;singular:boolean}
export function lu(a:Matrix):LU{
 const n=square(a),u=copy(a),l=identity(n),perm=Array.from({length:n},(_,i)=>i),tol=n*EPS*maxAbs(a);let sign:1|-1=1,singular=false;
 for(let c=0;c<n;c++){
  let p=c;for(let i=c+1;i<n;i++)if(Math.abs(u[i][c])>Math.abs(u[p][c]))p=i;
  if(p!==c){[u[p],u[c]]=[u[c],u[p]];[perm[p],perm[c]]=[perm[c],perm[p]];for(let j=0;j<c;j++)[l[p][j],l[c][j]]=[l[c][j],l[p][j]];sign=-sign as 1|-1;}
  if(Math.abs(u[c][c])<=tol){singular=true;continue;}
  for(let i=c+1;i<n;i++){const f=u[i][c]/u[c][c];l[i][c]=f;u[i][c]=0;for(let j=c+1;j<n;j++)u[i][j]-=f*u[c][j];}
 }
 return {l,u,perm,sign,singular};
}
export function determinant(a:Matrix){const f=lu(a);return f.u.reduce((d,r,i)=>d*r[i],f.sign as number);}
/** Null when A is singular to working precision: there is no single answer to return. */
export function solve(a:Matrix,b:readonly number[]):Vector|null{
 const n=square(a);need(b.length===n&&b.every(Number.isFinite),'dimensions');const f=lu(a);if(f.singular)return null;
 const y=f.perm.map(i=>b[i]);
 for(let i=0;i<n;i++)for(let j=0;j<i;j++)y[i]-=f.l[i][j]*y[j];
 for(let i=n-1;i>=0;i--){for(let j=i+1;j<n;j++)y[i]-=f.u[i][j]*y[j];y[i]/=f.u[i][i];}
 return y;
}
export function inverse(a:Matrix):Matrix|null{const n=square(a),cols=identity(n).map(e=>solve(a,e));return cols.some(c=>c===null)?null:transpose(cols as Matrix);}

/** Householder QR of an m × n matrix, m ≥ n. Thin form, with R's diagonal ≥ 0 so the answer is unique for full rank. */
export function qr(a:Matrix):{q:Matrix;r:Matrix}{
 const [m,n]=shape(a);need(m>=n,'tall');const r=copy(a),q=identity(m);
 for(let c=0;c<n;c++){
  const v=r.slice(c).map(x=>x[c]),len=norm(v);if(len===0)continue;
  v[0]+=(v[0]>=0?1:-1)*len;const vv=dot(v,v);
  for(let j=c;j<n;j++){let s=0;for(let i=c;i<m;i++)s+=v[i-c]*r[i][j];s*=2/vv;for(let i=c;i<m;i++)r[i][j]-=s*v[i-c];}
  for(let i=0;i<m;i++){let s=0;for(let j=c;j<m;j++)s+=q[i][j]*v[j-c];s*=2/vv;for(let j=c;j<m;j++)q[i][j]-=s*v[j-c];}
  for(let i=c+1;i<m;i++)r[i][c]=0;
 }
 const thin=q.map(x=>x.slice(0,n)),top=r.slice(0,n);
 for(let i=0;i<n;i++)if(top[i][i]<0){top[i]=top[i].map(x=>-x);for(const row of thin)row[i]=-row[i];}
 return {q:thin,r:top};
}
/** Least squares: the x that minimises |Ax − b|. Null when the columns of A are dependent. */
export function leastSquares(a:Matrix,b:readonly number[]):Vector|null{
 const [m,n]=shape(a);need(b.length===m,'dimensions');const {q,r}=qr(a),tol=m*EPS*maxAbs(a);if(r.some((x,i)=>Math.abs(x[i])<=tol))return null;
 const y=transpose(q).map(c=>dot(c,b));for(let i=n-1;i>=0;i--){for(let j=i+1;j<n;j++)y[i]-=r[i][j]*y[j];y[i]/=r[i][i];}return y;
}

/** Largest component positive, so a returned eigenvector or singular vector has one definite sign. */
const orient=(v:readonly number[])=>{let k=0;v.forEach((x,i)=>{if(Math.abs(x)>Math.abs(v[k])+1e-12)k=i;});return v[k]<0?-1:1;};
export const isSymmetric=(a:Matrix)=>{const n=square(a),tol=1e-12*maxAbs(a);for(let i=0;i<n;i++)for(let j=0;j<i;j++)if(Math.abs(a[i][j]-a[j][i])>tol)return false;return true;};
/** Cyclic Jacobi for symmetric matrices. Values descending; `vectors[k]` is the unit eigenvector of `values[k]`. */
export function eigenSymmetric(a:Matrix):{values:number[];vectors:Vector[];sweeps:number}{
 const n=square(a);need(isSymmetric(a),'symmetric');const s=copy(a),v=identity(n),scale=Math.sqrt(s.flat().reduce((x,y)=>x+y*y,0));let sweeps=0;
 for(;sweeps<60;sweeps++){
  let off=0;for(let i=0;i<n;i++)for(let j=0;j<i;j++)off+=s[i][j]**2;if(Math.sqrt(2*off)<=1e-15*scale)break;
  for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){
   if(s[p][q]===0)continue;
   const th=(s[q][q]-s[p][p])/(2*s[p][q]),t=(th>=0?1:-1)/(Math.abs(th)+Math.hypot(th,1)),c=1/Math.hypot(t,1),d=t*c;
   for(let k=0;k<n;k++){const x=s[k][p],y=s[k][q];s[k][p]=c*x-d*y;s[k][q]=d*x+c*y;}
   for(let k=0;k<n;k++){const x=s[p][k],y=s[q][k];s[p][k]=c*x-d*y;s[q][k]=d*x+c*y;}
   for(let k=0;k<n;k++){const x=v[k][p],y=v[k][q];v[k][p]=c*x-d*y;v[k][q]=d*x+c*y;}
  }
 }
 const order=s.map((_,i)=>i).sort((i,j)=>s[j][j]-s[i][i]);
 return {values:order.map(i=>s[i][i]),vectors:order.map(i=>{const x=v.map(r=>r[i]),o=orient(x);return x.map(y=>y*o);}),sweeps};
}

const cx=(re:number,im=0):Complex=>({re,im}),add=(a:Complex,b:Complex)=>cx(a.re+b.re,a.im+b.im),sub=(a:Complex,b:Complex)=>cx(a.re-b.re,a.im-b.im),mul=(a:Complex,b:Complex)=>cx(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re),abs=(a:Complex)=>Math.hypot(a.re,a.im);
const sqrt=(a:Complex)=>{const r=abs(a),re=Math.sqrt((r+Math.abs(a.re))/2);if(re===0)return cx(0);return a.re>=0?cx(re,a.im/(2*re)):cx(Math.abs(a.im)/(2*re),a.im<0?-re:re);};
/** All eigenvalues of a real square matrix: Hessenberg form, then complex QR with Wilkinson shifts. Sorted by real part, descending; conjugate pairs together. */
export function eigenvalues(a:Matrix):Complex[]{
 const n=square(a);if(isSymmetric(a))return eigenSymmetric(a).values.map(v=>cx(v));
 const h=copy(a),scale=maxAbs(a);
 for(let c=0;c<n-2;c++){
  const v=h.slice(c+1).map(r=>r[c]),len=norm(v);if(len===0)continue;v[0]+=(v[0]>=0?1:-1)*len;const vv=dot(v,v);if(vv===0)continue;
  for(let j=0;j<n;j++){let s=0;for(let i=0;i<v.length;i++)s+=v[i]*h[c+1+i][j];s*=2/vv;for(let i=0;i<v.length;i++)h[c+1+i][j]-=s*v[i];}
  for(let i=0;i<n;i++){let s=0;for(let j=0;j<v.length;j++)s+=h[i][c+1+j]*v[j];s*=2/vv;for(let j=0;j<v.length;j++)h[i][c+1+j]-=s*v[j];}
 }
 const z=h.map((r,i)=>r.map((x,j)=>cx(j<i-1?0:x))),out:Complex[]=[];let hi=n-1,tries=0;
 while(hi>=0){
  let lo=hi;while(lo>0&&abs(z[lo][lo-1])>EPS*(abs(z[lo][lo])+abs(z[lo-1][lo-1])||scale))lo--;
  if(lo===hi){out.push(z[hi][hi]);hi--;tries=0;continue;}
  if(++tries>200)throw new LinalgError('eigen_no_convergence');
  // Wilkinson shift: the eigenvalue of the trailing 2×2 block closest to its last entry.
  const p=z[hi-1][hi-1],q=z[hi-1][hi],r=z[hi][hi-1],s=z[hi][hi],half=cx((p.re-s.re)/2,(p.im-s.im)/2),disc=sqrt(add(mul(half,half),mul(q,r))),mid=add(s,half);
  const e1=add(mid,disc),e2=sub(mid,disc),shift=tries%10===0?cx(abs(r)+s.re,abs(r)/2):abs(sub(e1,s))<abs(sub(e2,s))?e1:e2;
  for(let i=lo;i<=hi;i++)z[i][i]=sub(z[i][i],shift);
  const rot:{c:number;s:Complex}[]=[];
  for(let k=lo;k<hi;k++){
   const x=z[k][k],y=z[k+1][k],t=Math.hypot(abs(x),abs(y));let c=1,sn=cx(0);
   if(t>0){if(abs(x)===0){c=0;sn=cx(1);}else{c=abs(x)/t;const u=cx(x.re/abs(x),x.im/abs(x));sn=mul(u,cx(y.re/t,-y.im/t));}}
   rot.push({c,s:sn});
   for(let j=k;j<=hi;j++){const A=z[k][j],B=z[k+1][j];z[k][j]=add(cx(c*A.re,c*A.im),mul(sn,B));z[k+1][j]=sub(cx(c*B.re,c*B.im),mul(cx(sn.re,-sn.im),A));}
  }
  rot.forEach(({c,s:sn},i)=>{const k=lo+i;for(let j=lo;j<=Math.min(k+2,hi);j++){const A=z[j][k],B=z[j][k+1];z[j][k]=add(cx(c*A.re,c*A.im),mul(cx(sn.re,-sn.im),B));z[j][k+1]=sub(cx(c*B.re,c*B.im),mul(sn,A));}});
  for(let i=lo;i<=hi;i++)z[i][i]=add(z[i][i],shift);
 }
 // A real matrix has real eigenvalues or conjugate pairs: remove rounding from the ones that are real.
 const clean=out.map(e=>Math.abs(e.im)<=1e-10*Math.max(scale,abs(e))?cx(e.re):e);
 return clean.sort((x,y)=>Math.abs(x.re-y.re)>1e-9*Math.max(1,scale)?y.re-x.re:y.im-x.im);
}
/** Unit eigenvector for a real eigenvalue, by inverse iteration. Null if λ is not an eigenvalue of A. */
export function eigenvector(a:Matrix,lambda:number):Vector|null{
 const n=square(a),scale=maxAbs(a)||1,shifted=(d:number)=>a.map((r,i)=>r.map((x,j)=>i===j?x-lambda-d:x));
 let v:Vector=Array.from({length:n},(_,i)=>1+i/(n+1));
 for(let k=0;k<6;k++){let y:Vector|null=null;for(let d=1e-10*scale;!y&&d<=1e-6*scale;d*=10)y=solve(shifted(d),v);if(!y)return null;const l=norm(y);v=y.map(x=>x/l);}
 const res=norm(apply(a,v).map((x,i)=>x-lambda*v[i]));if(res>1e-7*scale)return null;const o=orient(v);return v.map(x=>x*o);
}

/** Thin SVD by one-sided Jacobi: A = U · diag(s) · Vᵀ, s descending. Columns of U for zero singular values are zero. */
export function svd(a:Matrix):{u:Matrix;s:number[];v:Matrix}{
 const [m,n]=shape(a);if(m<n){const t=svd(transpose(a));return {u:t.v,s:t.s,v:t.u};}
 const u=transpose(a),v=identity(n); // rows are columns while rotating
 for(let sweep=0;sweep<60;sweep++){
  let turned=false;
  for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){
   const x=dot(u[p],u[p]),y=dot(u[q],u[q]),g=dot(u[p],u[q]);if(Math.abs(g)<=1e-15*Math.sqrt(x*y)||g===0)continue;turned=true;
   const th=(y-x)/(2*g),t=(th>=0?1:-1)/(Math.abs(th)+Math.hypot(th,1)),c=1/Math.hypot(t,1),s=c*t;
   for(const w of [u,v])for(let k=0;k<w[p].length;k++){const i=w[p][k],j=w[q][k];w[p][k]=c*i-s*j;w[q][k]=s*i+c*j;}
  }
  if(!turned)break;
 }
 const len=u.map(norm),order=len.map((_,i)=>i).sort((i,j)=>len[j]-len[i]),tol=m*EPS*Math.max(...len);
 const cols=order.map(i=>{const zero=len[i]<=tol,o=orient(v[i]);return {s:zero?0:len[i],u:u[i].map(x=>zero?0:x/len[i]*o),v:v[i].map(x=>x*o)};});
 return {u:transpose(cols.map(c=>c.u)),s:cols.map(c=>c.s),v:transpose(cols.map(c=>c.v))};
}
export const rank=(a:Matrix)=>svd(a).s.filter(x=>x>0).length;
/** 2-norm condition number; Infinity when singular. */
export function condition(a:Matrix){const {s}=svd(a),low=s.at(-1)!;return low===0?Infinity:s[0]/low;}
