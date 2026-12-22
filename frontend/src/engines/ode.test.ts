import {describe,expect,it} from 'vitest';
import {OdeError,solveAdaptive,solveFixed,solveSymplectic,type FixedMethod,type Rhs,type SymplecticMethod} from './ode';

const decay:Rhs=(_,y)=>[-y[0]],oscillator:Rhs=(_,[x,v])=>[v,-x];
const error=(method:FixedMethod,n:number)=>{const r=solveFixed(method,oscillator,0,[1,0],2/n,n);return Math.hypot(r.y[n][0]-Math.cos(2),r.y[n][1]+Math.sin(2));};
/** Kepler orbit with GM = 1, a = 1, starting at perihelion. Period 2π. */
const kepler=(q:readonly number[])=>{const r3=Math.hypot(q[0],q[1])**3;return [-q[0]/r3,-q[1]/r3];},ecc=.5,q0=[1-ecc,0],v0=[0,Math.sqrt((1+ecc)/(1-ecc))];
const energy=(q:readonly number[],v:readonly number[])=>(v[0]**2+v[1]**2)/2-1/Math.hypot(q[0],q[1]);
const drift=(m:SymplecticMethod,h:number,periods:number)=>{const n=Math.round(2*Math.PI*periods/h),r=solveSymplectic(m,kepler,q0,v0,h,n);return Math.max(...r.q.map((q,i)=>Math.abs(energy(q,r.v[i])+.5)));};

describe('fixed-step methods',()=>{
 it('one step of y′ = −y equals the Taylor polynomial of e^−h of the method’s order',()=>{
  const h=.1,step=(m:FixedMethod)=>solveFixed(m,decay,0,[1],h,1).y[1][0];
  expect(step('euler')).toBeCloseTo(1-h,15);expect(step('midpoint')).toBeCloseTo(1-h+h**2/2,15);expect(step('rk4')).toBeCloseTo(1-h+h**2/2-h**3/6+h**4/24,15);
 });
 it.each([['euler',1],['midpoint',2],['rk4',4]] as const)('%s converges with order %i',(m,order)=>{expect(Math.log2(error(m,200)/error(m,400))).toBeCloseTo(order,1);});
 it('Euler blows up on y′ = −50y once h exceeds the stability limit 2/50',()=>{
  const last=(h:number)=>Math.abs(solveFixed('euler',(_,y)=>[-50*y[0]],0,[1],h,200).y.at(-1)![0]);
  expect(last(.039)).toBeLessThan(1);expect(last(.041)).toBeGreaterThan(1e3);
 });
});
describe('adaptive Dormand–Prince 5(4)',()=>{
 it('matches closed forms at the requested times',()=>{
  const at=[0,.5,1,2,5],r=solveAdaptive(decay,0,[1],5,{at,rtol:1e-9,atol:1e-12});
  expect(r.t).toEqual(at);r.y.forEach((y,i)=>expect(Math.abs(y[0]-Math.exp(-at[i]))).toBeLessThan(1e-8));
  const K=10,g=solveAdaptive((_,[p])=>[p*(1-p/K)],0,[1],8,{at:[8],rtol:1e-9});expect(Math.abs(g.y[0][0]-K/(1+9*Math.exp(-8)))).toBeLessThan(1e-7);
 });
 it('a tighter tolerance gives a smaller error and costs more evaluations',()=>{
  const run=(rtol:number)=>{const r=solveAdaptive(oscillator,0,[1,0],20,{rtol,atol:rtol*1e-3});return {e:Math.abs(r.y.at(-1)![0]-Math.cos(20)),n:r.evaluations};};
  const a=run(1e-4),b=run(1e-7),c=run(1e-10);expect(a.e).toBeGreaterThan(b.e);expect(b.e).toBeGreaterThan(c.e);expect(c.e).toBeLessThan(1e-8);expect(c.n).toBeGreaterThan(a.n);
 });
 it('keeps the Lotka–Volterra invariant',()=>{
  const inv=([x,y]:readonly number[])=>x-Math.log(x)+y-Math.log(y),r=solveAdaptive((_,[x,y])=>[x*(1-y),y*(x-1)],0,[2,1],50,{rtol:1e-9,atol:1e-12});
  for(const y of r.y)expect(Math.abs(inv(y)-inv([2,1]))).toBeLessThan(1e-6);
 });
 it('reproduces the period of the van der Pol oscillator (μ = 1: 6.6632868593)',()=>{
  const r=solveAdaptive((_,[x,v])=>[v,(1-x*x)*v-x],0,[2,0],60,{rtol:1e-11,atol:1e-13,maxStep:.02}),up:number[]=[];
  // Cubic Hermite root of x between two accepted steps.
  for(let i=1;i<r.t.length;i++)if(r.y[i-1][0]<0&&r.y[i][0]>=0){const h=r.t[i]-r.t[i-1],[a,da]=r.y[i-1],[b,db]=r.y[i];let lo=0,hi=1;
   for(let j=0;j<60;j++){const s=(lo+hi)/2,x=(2*s**3-3*s*s+1)*a+(s**3-2*s*s+s)*h*da+(3*s*s-2*s**3)*b+(s**3-s*s)*h*db;if(x<0)lo=s;else hi=s;}up.push(r.t[i-1]+lo*h);}
  expect(up.at(-1)!-up.at(-2)!).toBeCloseTo(6.6632868593,6);
 });
 it('integrates backwards to where it started',()=>{const f=solveAdaptive(oscillator,0,[1,.3],7,{rtol:1e-10,atol:1e-12}),b=solveAdaptive(oscillator,7,f.y.at(-1)!,0,{rtol:1e-10,atol:1e-12});expect(b.y.at(-1)![0]).toBeCloseTo(1,7);expect(b.y.at(-1)![1]).toBeCloseTo(.3,7);});
 it('reports trouble instead of returning a wrong curve',()=>{
  // y′ = y², y(0) = 1 is 1/(1−t): infinite at t = 1.
  const blow=solveAdaptive((_,y)=>[y[0]**2],0,[1],2,{maxSteps:5000});expect(blow.status).not.toBe('ok');expect(blow.t.at(-1)!).toBeLessThanOrEqual(1.0001);
  expect(solveAdaptive((_,y)=>[-1e7*y[0]],0,[1],10,{maxSteps:2000}).status).toBe('max_steps');
  expect(solveFixed('euler',(_,y)=>[y[0]**2],0,[1e200],1,5).status).toBe('non_finite');
  expect(()=>solveAdaptive(decay,0,[NaN],1)).toThrow(OdeError);expect(()=>solveAdaptive(decay,0,[1],0)).toThrow('interval');expect(()=>solveAdaptive(decay,0,[1],1,{at:[.5,.2]})).toThrow('sample_times');expect(()=>solveFixed('rk4',decay,0,[1],.1,0)).toThrow('steps');
 });
});
describe('symplectic methods',()=>{
 it.each([['symplectic-euler',1],['leapfrog',2],['yoshida4',4]] as const)('%s converges with order %i',(m,order)=>{
  const e=(n:number)=>{const r=solveSymplectic(m,q=>[-q[0]],[1],[0],2/n,n);return Math.hypot(r.q[n][0]-Math.cos(2),r.v[n][0]+Math.sin(2));};
  expect(Math.log2(e(100)/e(200))).toBeCloseTo(order,1);
 });
 it('leapfrog energy error on a Kepler orbit stays bounded, while RK4 keeps losing energy',()=>{
  const h=.05,short=drift('leapfrog',h,10),long=drift('leapfrog',h,200);expect(long).toBeLessThan(short*1.5);
  const f:Rhs=(_,y)=>[y[2],y[3],...kepler(y)],rk=(periods:number)=>{const y=solveFixed('rk4',f,0,[...q0,...v0],h,Math.round(2*Math.PI*periods/h)).y.at(-1)!;return Math.abs(energy(y,[y[2],y[3]])+.5);};
  expect(rk(200)).toBeGreaterThan(rk(10)*10);
 });
 it('conserves angular momentum to rounding',()=>{const r=solveSymplectic('leapfrog',kepler,q0,v0,.05,5000,50),L=(i:number)=>r.q[i][0]*r.v[i][1]-r.q[i][1]*r.v[i][0];for(let i=0;i<r.q.length;i++)expect(Math.abs(L(i)-L(0))).toBeLessThan(1e-12);});
});
it('results are deterministic and survive JSON',()=>{const r=solveAdaptive(oscillator,0,[1,0],10);expect(solveAdaptive(oscillator,0,[1,0],10)).toEqual(r);expect(JSON.parse(JSON.stringify(r))).toEqual(r);});
