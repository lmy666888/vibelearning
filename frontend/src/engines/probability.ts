import {integer,uniform,type Rng} from './random';
/** Distributions, estimators, Monte Carlo and finite Markov chains. Every random result comes from an explicit seeded generator. */
export class ProbabilityError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new ProbabilityError(code);};
const LANCZOS=[.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
export function logGamma(x:number):number{
 need(x>0,'gamma_domain');if(x<.5)return Math.log(Math.PI/Math.sin(Math.PI*x))-logGamma(1-x);
 const y=x-1,t=y+7.5;let s=LANCZOS[0];for(let i=1;i<9;i++)s+=LANCZOS[i]/(y+i);return .5*Math.log(2*Math.PI)+(y+.5)*Math.log(t)-t+Math.log(s);
}
/** Regularized lower incomplete gamma P(a, x): series below a+1, continued fraction above. */
export function gammaP(a:number,x:number):number{
 need(a>0&&x>=0,'gamma_domain');if(x===0)return 0;if(x===Infinity)return 1;const front=Math.exp(a*Math.log(x)-x-logGamma(a));
 if(x<a+1){let term=1/a,sum=term;for(let n=1;n<10_000&&term>sum*1e-17;n++){term*=x/(a+n);sum+=term;}return Math.min(1,front*sum);}
 return 1-front*gammaFraction(a,x);
}
function gammaFraction(a:number,x:number){let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<10_000;i++){const n=-i*(i-a);b+=2;d=1/(n*d+b||1e-300);c=b+n/c||1e-300;const k=c*d;h*=k;if(Math.abs(k-1)<1e-16)break;}return h;}
/** Regularized incomplete beta I_x(a, b). */
export function betaI(a:number,b:number,x:number):number{
 need(a>0&&b>0&&x>=0&&x<=1,'beta_domain');if(x===0||x===1)return x;if(x>(a+1)/(a+b+2))return 1-betaI(b,a,1-x);
 const front=Math.exp(logGamma(a+b)-logGamma(a)-logGamma(b)+a*Math.log(x)+b*Math.log1p(-x))/a;
 let c=1,d=1/(1-(a+b)*x/(a+1)||1e-300),h=d;
 for(let m=1;m<10_000;m++){let k=m*(b-m)*x/((a+2*m-1)*(a+2*m));d=1/(1+k*d||1e-300);c=1+k/c||1e-300;h*=c*d;k=-(a+m)*(a+b+m)*x/((a+2*m)*(a+2*m+1));d=1/(1+k*d||1e-300);c=1+k/c||1e-300;const s=c*d;h*=s;if(Math.abs(s-1)<1e-16)break;}
 return front*h;
}
export const normalPdf=(x:number,mean=0,sd=1)=>Math.exp(-(((x-mean)/sd)**2)/2)/(sd*Math.sqrt(2*Math.PI));
/** Keeps relative precision in the lower tail, where 1 − P would round to 0. */
export function normalCdf(x:number,mean=0,sd=1):number{need(sd>0,'sd');const z=(x-mean)/sd;if(z>0)return 1-normalCdf(-z);const h=z*z/2;if(h===0)return .5;return h<1.5?.5*(1-gammaP(.5,h)):.5*Math.exp(.5*Math.log(h)-h-logGamma(.5))*gammaFraction(.5,h);}
/** Inverse by bisection on the CDF: slow, simple and accurate to about 1e-12. */
export function normalQuantile(p:number,mean=0,sd=1):number{need(p>0&&p<1&&sd>0,'probability');let lo=-40,hi=40;for(let i=0;i<100;i++){const m=(lo+hi)/2;if(normalCdf(m)<p)lo=m;else hi=m;}return mean+sd*(lo+hi)/2;}
export const chiSquareCdf=(x:number,df:number)=>gammaP(df/2,Math.max(0,x)/2);
export const studentCdf=(t:number,df:number)=>{const tail=betaI(df/2,.5,df/(df+t*t))/2;return t>0?1-tail:tail;};
const logChoose=(n:number,k:number)=>logGamma(n+1)-logGamma(k+1)-logGamma(n-k+1);
export const binomialPmf=(k:number,n:number,p:number)=>k<0||k>n||!Number.isInteger(k)?0:p===0?+(k===0):p===1?+(k===n):Math.exp(logChoose(n,k)+k*Math.log(p)+(n-k)*Math.log1p(-p));
export const poissonPmf=(k:number,rate:number)=>k<0||!Number.isInteger(k)?0:rate===0?+(k===0):Math.exp(k*Math.log(rate)-rate-logGamma(k+1));

export const bernoulli=(g:Rng,p:number)=>uniform(g)<p;
export function exponential(g:Rng,rate:number){need(rate>0,'rate');return -Math.log1p(-uniform(g))/rate;}
/** Box–Muller, one value per call: no hidden second value, so the generator alone is the whole state. */
export function normal(g:Rng,mean=0,sd=1){need(sd>=0,'sd');const r=Math.sqrt(-2*Math.log1p(-uniform(g)));return mean+sd*r*Math.cos(2*Math.PI*uniform(g));}
export function poisson(g:Rng,rate:number):number{
 need(rate>=0&&rate<=1e5,'rate');let total=0;
 // A Poisson sum is Poisson: split large rates so e^−rate never underflows.
 for(let left=rate;left>0;left-=30){const stop=Math.exp(-Math.min(30,left));let p=uniform(g);while(p>stop){total++;p*=uniform(g);}}
 return total;
}
export function binomial(g:Rng,n:number,p:number){need(Number.isInteger(n)&&n>=0&&n<=1e6&&p>=0&&p<=1,'binomial');let k=0;for(let i=0;i<n;i++)if(uniform(g)<p)k++;return k;}
const isDistribution=(w:readonly number[])=>w.length>0&&w.every(x=>x>=0)&&Math.abs(w.reduce((a,b)=>a+b,0)-1)<1e-9;
export function categorical(g:Rng,weights:readonly number[]){need(isDistribution(weights),'distribution');return pick(g,weights);}
function pick(g:Rng,w:readonly number[]){let u=uniform(g),last=0;for(let i=0;i<w.length;i++){if(w[i]===0)continue;last=i;u-=w[i];if(u<0)return i;}return last;}
/** Fisher–Yates; returns a new array. */
export function shuffle<T>(g:Rng,xs:readonly T[]):T[]{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=integer(g,i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}

/** Running mean and variance (Welford). Plain data: save it, resume it, or merge two halves. */
export interface Stats {n:number;mean:number;m2:number;min:number|null;max:number|null}
export const emptyStats=():Stats=>({n:0,mean:0,m2:0,min:null,max:null});
export function addSample(s:Stats,x:number){s.n++;const d=x-s.mean;s.mean+=d/s.n;s.m2+=d*(x-s.mean);s.min=s.min===null||x<s.min?x:s.min;s.max=s.max===null||x>s.max?x:s.max;return s;}
export function summarize(xs:Iterable<number>){const s=emptyStats();for(const x of xs)addSample(s,x);return s;}
export const variance=(s:Stats)=>s.n>1?s.m2/(s.n-1):NaN;
export const standardError=(s:Stats)=>Math.sqrt(variance(s)/s.n);
/** Normal-approximation confidence interval for the mean. For small samples use Student's t instead. */
export function meanInterval(s:Stats,confidence=.95):[number,number]{const e=normalQuantile(.5+confidence/2)*standardError(s);return [s.mean-e,s.mean+e];}
export function histogram(xs:readonly number[],lo:number,hi:number,bins:number){need(hi>lo&&Number.isInteger(bins)&&bins>0&&bins<=1000,'bins');const counts=Array(bins).fill(0) as number[];let outside=0;for(const x of xs){const i=x===hi?bins-1:Math.floor((x-lo)/(hi-lo)*bins);if(i>=0&&i<bins)counts[i]++;else outside++;}return {lo,width:(hi-lo)/bins,counts,outside};}
/** Mean of `draw` over n samples, continuing from `from` when given, so long runs can be split across frames. */
export function monteCarlo(g:Rng,n:number,draw:(g:Rng)=>number,from:Stats=emptyStats()):Stats{need(Number.isInteger(n)&&n>0&&n<=1e8,'samples');const s={...from};for(let i=0;i<n;i++)addSample(s,draw(g));return s;}

export function checkChain(p:readonly (readonly number[])[]){need(p.length>0&&p.length<=64&&p.every(r=>r.length===p.length&&isDistribution(r)),'transition_matrix');}
/** Distribution after one step: row vector times transition matrix. */
export const evolve=(d:readonly number[],p:readonly (readonly number[])[])=>p.map((_,j)=>d.reduce((s,x,i)=>s+x*p[i][j],0));
/** Unique stationary distribution (Grassmann–Taksar–Heyman: no subtractions, so no cancellation). Null if the chain has several closed classes. */
export function stationary(p:readonly (readonly number[])[]):number[]|null{
 checkChain(p);const n=p.length,reach=p.map((_,i)=>{const seen=new Set([i]),q=[i];while(q.length){const a=q.pop()!;p[a].forEach((x,b)=>{if(x>0&&!seen.has(b)){seen.add(b);q.push(b);}});}return seen;});
 const closed=p.map((_,i)=>i).filter(i=>[...reach[i]].every(j=>reach[j].has(i)));if(closed.some(i=>!reach[closed[0]].has(i)))return null;
 const m=closed.length,a=closed.map(i=>closed.map(j=>p[i][j]));
 for(let k=m-1;k>0;k--){const s=a[k].slice(0,k).reduce((x,y)=>x+y,0);for(let i=0;i<k;i++)a[i][k]/=s;for(let i=0;i<k;i++)for(let j=0;j<k;j++)a[i][j]+=a[i][k]*a[k][j];}
 const w=[1];for(let k=1;k<m;k++)w.push(w.reduce((s,x,i)=>s+x*a[i][k],0));
 const total=w.reduce((x,y)=>x+y,0),out=Array(n).fill(0) as number[];closed.forEach((i,k)=>{out[i]=w[k]/total;});return out;
}
export function walkChain(g:Rng,p:readonly (readonly number[])[],start:number,steps:number):number[]{checkChain(p);need(Number.isInteger(start)&&start>=0&&start<p.length&&Number.isInteger(steps)&&steps>=0&&steps<=1e7,'walk');const out=[start];for(let i=0;i<steps;i++)out.push(pick(g,p[out[i]]));return out;}
/** One Metropolis step for a symmetric proposal. `logRatio` = log(target(proposed) / target(current)). */
export const metropolisAccept=(g:Rng,logRatio:number)=>logRatio>=0||uniform(g)<Math.exp(logRatio);
