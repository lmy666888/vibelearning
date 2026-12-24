import {describe,expect,it} from 'vitest';
import {apply,applyRowOp,condition,copy,determinant,dot,eigenSymmetric,eigenvalues,eigenvector,identity,inverse,leastSquares,LinalgError,lu,multiply,norm,qr,rank,rowReduce,solve,svd,transpose,type Matrix} from './linalg';
import {createRng,uniform} from './random';

const far=(a:Matrix,b:Matrix)=>Math.max(...a.flatMap((r,i)=>r.map((x,j)=>Math.abs(x-b[i][j]))));
const random=(m:number,n:number,seed:number):Matrix=>{const g=createRng(seed);return Array.from({length:m},()=>Array.from({length:n},()=>uniform(g)*2-1));};
const hilbert=(n:number):Matrix=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>1/(i+j+1)));

describe('elimination',()=>{
 it('solves a textbook system and replays every recorded row operation',()=>{
  // 2x + y − z = 8, −3x − y + 2z = −11, −2x + y + 2z = −3 → (2, 3, −1)
  const aug=[[2,1,-1,8],[-3,-1,2,-11],[-2,1,2,-3]],r=rowReduce(aug,3);
  expect(far(r.rref.map(x=>[x[3]]),[[2],[3],[-1]])).toBeLessThan(1e-14);expect(r.rank).toBe(3);
  let m=copy(aug);for(const s of r.steps){m=applyRowOp(m,s.op);expect(far(m,s.matrix)).toBeLessThan(1e-14);m=copy(s.matrix);}expect(m).toEqual(r.rref);
  expect(r.steps[0].op).toEqual({kind:'swap',a:0,b:1});
 });
 it('finds rank and free columns of a dependent matrix',()=>{const r=rowReduce([[1,2,3],[4,5,6],[7,8,9]]);expect(r.rank).toBe(2);expect(r.pivots.map(p=>p[1])).toEqual([0,1]);expect(far(r.rref,[[1,0,-1],[0,1,2],[0,0,0]])).toBeLessThan(1e-14);});
 it('PA = LU, with unit lower L',()=>{for(let s=1;s<=20;s++){const a=random(8,8,s),f=lu(a);expect(far(multiply(f.l,f.u),f.perm.map(i=>a[i]))).toBeLessThan(1e-14);expect(f.l.every((r,i)=>r[i]===1&&r.slice(i+1).every(x=>x===0))).toBe(true);}});
 it('determinant: Vandermonde (1,2,3,4) = 12, 4×4 Hilbert = 1/6048000, singular = 0',()=>{
  expect(determinant([1,2,3,4].map(x=>[1,x,x*x,x**3]))).toBeCloseTo(12,10);expect(determinant(hilbert(4))*6048000).toBeCloseTo(1,9);expect(Math.abs(determinant([[1,2],[2,4]]))).toBe(0);
 });
 it('inverse of the 4×4 Hilbert matrix has the known integer entries',()=>{expect(far(inverse(hilbert(4))!,[[16,-120,240,-140],[-120,1200,-2700,1680],[240,-2700,6480,-4200],[-140,1680,-4200,2800]])).toBeLessThan(1e-8);});
 it('returns null for singular systems and rejects malformed input',()=>{expect(solve([[1,2],[2,4]],[1,2])).toBeNull();expect(inverse([[0,0],[0,0]])).toBeNull();for(const bad of [[],[[]],[[1,2],[3]],[[NaN]]])expect(()=>rowReduce(bad)).toThrow(LinalgError);expect(()=>lu([[1,2,3],[4,5,6]])).toThrow('square');});
});
describe('QR and least squares',()=>{
 it('QR = A, QᵀQ = I, R upper triangular with a non-negative diagonal',()=>{for(let s=1;s<=20;s++){const a=random(9,5,s),{q,r}=qr(a);expect(far(multiply(q,r),a)).toBeLessThan(1e-14);expect(far(multiply(transpose(q),q),identity(5))).toBeLessThan(1e-14);expect(r.every((x,i)=>x[i]>=0&&x.slice(0,i).every(y=>y===0))).toBe(true);}});
 it('fits the line through (1,6) (2,5) (3,7) (4,10): y = 3.5 + 1.4x',()=>{const c=leastSquares([[1,1],[1,2],[1,3],[1,4]],[6,5,7,10])!;expect(c[0]).toBeCloseTo(3.5,12);expect(c[1]).toBeCloseTo(1.4,12);expect(leastSquares([[1,2],[2,4],[3,6]],[1,2,3])).toBeNull();});
});
describe('eigenvalues',()=>{
 it('second-difference matrix: λₖ = 2 − 2cos(kπ/(n+1))',()=>{
  const n=12,a=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?2:Math.abs(i-j)===1?-1:0)),r=eigenSymmetric(a);
  r.values.forEach((v,i)=>expect(Math.abs(v-(2-2*Math.cos((n-i)*Math.PI/(n+1))))).toBeLessThan(1e-13));
  r.vectors.forEach((v,i)=>{expect(norm(apply(a,v).map((x,j)=>x-r.values[i]*v[j]))).toBeLessThan(1e-13);r.vectors.slice(0,i).forEach(w=>expect(Math.abs(dot(v,w))).toBeLessThan(1e-13));});
 });
 it('rotation by θ gives e^{±iθ}; companion matrix gives the roots of its polynomial',()=>{
  const th=.7,[a,b]=eigenvalues([[Math.cos(th),-Math.sin(th)],[Math.sin(th),Math.cos(th)]]);expect(a.re).toBeCloseTo(Math.cos(th),13);expect(a.im).toBeCloseTo(Math.sin(th),13);expect(b.im).toBeCloseTo(-Math.sin(th),13);
  // (x−1)(x−2)(x−3)(x−4) = x⁴ −10x³ +35x² −50x +24
  const r=eigenvalues([[10,-35,50,-24],[1,0,0,0],[0,1,0,0],[0,0,1,0]]);r.forEach((e,i)=>{expect(e.im).toBe(0);expect(e.re).toBeCloseTo(4-i,9);});
  // x⁴ = 1: a cyclic shift, where unshifted QR never converges.
  const u=eigenvalues([[0,0,0,1],[1,0,0,0],[0,1,0,0],[0,0,1,0]]);for(const [re,im] of [[1,0],[0,1],[0,-1],[-1,0]])expect(u.some(e=>Math.hypot(e.re-re,e.im-im)<1e-12)).toBe(true);
 });
 it('sum = trace and product = determinant on random matrices',()=>{for(let s=1;s<=30;s++){const a=random(7,7,s),e=eigenvalues(a);let p={re:1,im:0};for(const x of e)p={re:p.re*x.re-p.im*x.im,im:p.re*x.im+p.im*x.re};
  expect(Math.abs(e.reduce((t,x)=>t+x.re,0)-a.reduce((t,r,i)=>t+r[i],0))).toBeLessThan(1e-11);expect(Math.abs(p.re-determinant(a))).toBeLessThan(1e-11);expect(Math.abs(p.im)).toBeLessThan(1e-11);}});
 it('eigenvector solves Av = λv and is null for a number that is not an eigenvalue',()=>{const a=[[2,1],[0,3]];expect(eigenvector(a,3)!.map(x=>x*Math.SQRT2).every(x=>Math.abs(x-1)<1e-8)).toBe(true);expect(Math.abs(eigenvector(a,2)![0])).toBeCloseTo(1,8);expect(eigenvector(a,2.5)).toBeNull();});
});
describe('SVD',()=>{
 it('A = UΣVᵀ with orthonormal factors, tall and wide',()=>{for(const [m,n] of [[7,4],[4,7],[5,5]] as const)for(let s=1;s<=10;s++){const a=random(m,n,s),d=svd(a),k=Math.min(m,n);
  expect(far(multiply(d.u.map(r=>r.map((x,j)=>x*d.s[j])),transpose(d.v)),a)).toBeLessThan(1e-13);expect(far(multiply(transpose(d.u),d.u),identity(k))).toBeLessThan(1e-13);expect(far(multiply(transpose(d.v),d.v),identity(k))).toBeLessThan(1e-13);expect(d.s.every((x,i)=>!i||x<=d.s[i-1])).toBe(true);}});
 it('[[3,0],[4,5]] has singular values 3√5 and √5',()=>{const {s}=svd([[3,0],[4,5]]);expect(s[0]).toBeCloseTo(3*Math.sqrt(5),13);expect(s[1]).toBeCloseTo(Math.sqrt(5),13);});
 it('rank and condition: Hilbert(5) ≈ 476607.25, singular = Infinity',()=>{expect(condition(hilbert(5))).toBeCloseTo(476607.2502,2);expect(rank([[1,2,3],[2,4,6],[1,0,1]])).toBe(2);expect(condition([[1,2],[2,4]])).toBe(Infinity);});
});
it('does not modify its input, and results survive JSON',()=>{const a=random(5,5,3),before=copy(a);const all=[lu(a),qr(a),svd(a),eigenvalues(a),rowReduce(a)];expect(a).toEqual(before);expect(JSON.parse(JSON.stringify(all))).toEqual(JSON.parse(JSON.stringify([lu(a),qr(a),svd(a),eigenvalues(a),rowReduce(a)])));});
