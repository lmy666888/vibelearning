import {describe,expect,it} from 'vitest';
import {createRng,integer,uniform,type Rng} from './random';
import * as P from './probability';

const draw=(n:number,seed:number,f:(g:Rng)=>number)=>{const g=createRng(seed);return Array.from({length:n},()=>f(g));};
/** p-value of a χ² goodness-of-fit test; cells with a small expected count are pooled. */
function fit(xs:readonly number[],pmf:(k:number)=>number){
 const n=xs.length,cells:{o:number;e:number}[]=[];let o=0,e=0,seen=0;
 for(let k=0;seen<n*(1-1e-9)&&k<1000;k++){o+=xs.filter(x=>x===k).length;e+=n*pmf(k);seen+=n*pmf(k);if(e>=20){cells.push({o,e});o=0;e=0;}}
 const last=cells.at(-1)!;last.o+=n-cells.reduce((s,c)=>s+c.o,0);last.e+=n-cells.reduce((s,c)=>s+c.e,0);
 return 1-P.chiSquareCdf(cells.reduce((s,c)=>s+(c.o-c.e)**2/c.e,0),cells.length-1);
}
/** Largest gap between the empirical and the exact distribution function, times √n. The 99.9% point is 1.95. */
function ks(xs:readonly number[],cdf:(x:number)=>number){const s=[...xs].sort((a,b)=>a-b),n=s.length;return Math.sqrt(n)*Math.max(...s.map((x,i)=>Math.max((i+1)/n-cdf(x),cdf(x)-i/n)));}

describe('special functions and distribution functions',()=>{
 it('gamma: Γ(5) = 24, Γ(1/2) = √π',()=>{expect(Math.exp(P.logGamma(5))).toBeCloseTo(24,11);expect(Math.exp(P.logGamma(.5))).toBeCloseTo(Math.sqrt(Math.PI),13);});
 it('normal: table values, symmetry and the far tail',()=>{
  expect(P.normalCdf(1.96)).toBeCloseTo(.9750021048517795,13);expect(P.normalCdf(-1)).toBeCloseTo(.15865525393145707,14);expect(P.normalCdf(0)).toBe(.5);
  expect(P.normalCdf(-10)/7.619853024160527e-24).toBeCloseTo(1,10);expect(P.normalQuantile(.975)).toBeCloseTo(1.959963984540054,11);
  for(let x=-6;x<=6;x+=.37)expect(P.normalCdf(x)+P.normalCdf(-x)).toBeCloseTo(1,14);
 });
 it('χ² with 2 degrees of freedom is 1 − e^(−x/2); Student t with 1 is Cauchy, with 2 has a closed form',()=>{
  for(const x of [.1,1,3,10,40])expect(P.chiSquareCdf(x,2)).toBeCloseTo(1-Math.exp(-x/2),13);
  for(const t of [-5,-1,0,.4,2,30]){expect(P.studentCdf(t,1)).toBeCloseTo(.5+Math.atan(t)/Math.PI,12);expect(P.studentCdf(t,2)).toBeCloseTo(.5+t/(2*Math.sqrt(2+t*t)),12);}
  // Printed 5% critical values.
  expect(P.chiSquareCdf(18.307,10)).toBeCloseTo(.95,5);expect(P.studentCdf(2.228,10)).toBeCloseTo(.975,4);
 });
 it('binomial and Poisson probabilities sum to 1 and match hand values',()=>{
  expect(P.binomialPmf(2,4,.5)).toBeCloseTo(6/16,13);expect(P.poissonPmf(0,3)).toBeCloseTo(Math.exp(-3),14);
  expect(Array.from({length:101},(_,k)=>P.binomialPmf(k,100,.3)).reduce((a,b)=>a+b)).toBeCloseTo(1,11);expect(P.binomialPmf(0,5,0)).toBe(1);expect(P.binomialPmf(5,5,1)).toBe(1);
 });
});
describe('samplers follow their distribution (fixed seeds, significance 0.1%)',()=>{
 it('normal and exponential: Kolmogorov–Smirnov',()=>{expect(ks(draw(20_000,1,g=>P.normal(g,3,2)),x=>P.normalCdf(x,3,2))).toBeLessThan(1.95);expect(ks(draw(20_000,2,g=>P.exponential(g,.5)),x=>1-Math.exp(-.5*x))).toBeLessThan(1.95);});
 it('Poisson (small and split rates), binomial and categorical: χ²',()=>{
  expect(fit(draw(20_000,3,g=>P.poisson(g,3.5)),k=>P.poissonPmf(k,3.5))).toBeGreaterThan(.001);expect(fit(draw(5_000,4,g=>P.poisson(g,75)),k=>P.poissonPmf(k,75))).toBeGreaterThan(.001);
  expect(fit(draw(20_000,5,g=>P.binomial(g,20,.3)),k=>P.binomialPmf(k,20,.3))).toBeGreaterThan(.001);const w=[.1,0,.6,.3];expect(draw(20_000,6,g=>P.categorical(g,w)).includes(1)).toBe(false);expect(fit(draw(20_000,6,g=>P.categorical(g,[.1,.2,.4,.3])),k=>[.1,.2,.4,.3][k]??0)).toBeGreaterThan(.001);
 });
 it('shuffle gives all 6 orders of 3 items equally often and leaves its input alone',()=>{const xs=['a','b','c'],orders=['abc','acb','bac','bca','cab','cba'];expect(fit(draw(12_000,8,g=>orders.indexOf(P.shuffle(g,xs).join(''))),k=>k<6?1/6:0)).toBeGreaterThan(.001);expect(xs).toEqual(['a','b','c']);});
});
describe('Monte Carlo',()=>{
 it('estimates π, and its error shrinks as 1/√n',()=>{
  const pi=(n:number,seed:number)=>P.monteCarlo(createRng(seed),n,g=>uniform(g)**2+uniform(g)**2<1?4:0);
  const s=pi(400_000,1);expect(Math.abs(s.mean-Math.PI)).toBeLessThan(4*P.standardError(s));expect(P.standardError(s)).toBeCloseTo(Math.sqrt(Math.PI*(4-Math.PI)/400_000),4);
  const rms=(n:number)=>Math.sqrt(Array.from({length:200},(_,i)=>(pi(n,i+1).mean-Math.PI)**2).reduce((a,b)=>a+b)/200);expect(rms(100)/rms(1600)).toBeGreaterThan(3.2);expect(rms(100)/rms(1600)).toBeLessThan(4.8);
 });
 it('a 95% interval covers the true mean about 95% of the time',()=>{let hit=0;for(let i=0;i<1000;i++){const [a,b]=P.meanInterval(P.monteCarlo(createRng(i),200,g=>P.exponential(g,1)));if(a<=1&&1<=b)hit++;}expect(hit).toBeGreaterThan(920);expect(hit).toBeLessThan(970);});
 it('a run split into parts equals one long run',()=>{const a=createRng(9),b=createRng(9),f=(g:Rng)=>P.normal(g);expect(P.monteCarlo(b,700,f,P.monteCarlo(b,300,f))).toEqual(P.monteCarlo(a,1000,f));});
 it('summaries and histograms match hand values',()=>{const s=P.summarize([2,4,4,4,5,5,7,9]);expect(s.mean).toBe(5);expect(P.variance(s)).toBeCloseTo(32/7,13);expect([s.min,s.max]).toEqual([2,9]);expect(P.histogram([0,.5,1,1.5,2,3],0,2,2)).toEqual({lo:0,width:1,counts:[2,3],outside:1});});
});
describe('Markov chains',()=>{
 const weather=[[.9,.1],[.5,.5]];
 it('two-state chain: stationary (5/6, 1/6); evolution converges to it',()=>{const w=P.stationary(weather)!;expect(w[0]).toBeCloseTo(5/6,14);let d=[0,1];for(let i=0;i<60;i++)d=P.evolve(d,weather);d.forEach((x,i)=>expect(x).toBeCloseTo(w[i],13));});
 it('Ehrenfest urn with 10 balls is stationary at Binomial(10, 1/2)',()=>{const n=10,p=Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,j)=>j===i-1?i/n:j===i+1?1-i/n:0));P.stationary(p)!.forEach((x,k)=>expect(x).toBeCloseTo(P.binomialPmf(k,n,.5),13));});
 it('transient states get 0; two closed classes have no single answer',()=>{expect(P.stationary([[0,1,0],[0,.5,.5],[0,.5,.5]])!.map(x=>+x.toFixed(12))).toEqual([0,.5,.5]);expect(P.stationary([[1,0],[0,1]])).toBeNull();expect(()=>P.stationary([[.5,.6],[1,0]])).toThrow(P.ProbabilityError);});
 it('a long walk visits states in the stationary proportions',()=>{const n=200_000,w=P.walkChain(createRng(3),weather,0,n);expect(Math.abs(w.filter(x=>x===0).length/n-5/6)).toBeLessThan(.005);});
 it('Metropolis reaches its target distribution',()=>{const target=[1,2,3,4],g=createRng(12),n=400_000,seen=[0,0,0,0];let x=0;for(let i=0;i<n;i++){const y=(x+(integer(g,2)?1:3))%4;if(P.metropolisAccept(g,Math.log(target[y]/target[x])))x=y;seen[x]++;}seen.forEach((c,i)=>expect(Math.abs(c/n-target[i]/10)).toBeLessThan(.005));});
});
