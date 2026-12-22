// npm run bench:engines   Median time of typical per-frame work for each engine. Budget: 8 ms.
import {cpus} from 'node:os';
import {withModules} from './lib.mjs';

await withModules(async load=>{
 const [o,l,r,p,d]=await Promise.all(['ode','linalg','random','probability','des'].map(n=>load(`/src/engines/${n}.ts`)));
 const g=r.createRng(1),square=n=>Array.from({length:n},()=>Array.from({length:n},()=>r.uniform(g)*2-1)),a8=square(8),a16=square(16),a64=square(64),b64=a64.map((_,i)=>i),sym=a16.map((x,i)=>x.map((v,j)=>v+a16[j][i]));
 const three=(_,y)=>{const out=[...y.slice(6),0,0,0,0,0,0];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){const x=y[2*j]-y[2*i],z=y[2*j+1]-y[2*i+1],k=(x*x+z*z+.01)**-1.5;out[6+2*i]+=k*x;out[7+2*i]+=k*z;}return out;};
 const y3=[1,0,-.5,.8,-.5,-.8,0,.6,-.5,-.3,.5,-.3],kepler=q=>{const c=Math.hypot(q[0],q[1])**-3;return [-c*q[0],-c*q[1]];},chain=Array.from({length:20},(_,i)=>Array.from({length:20},(_,j)=>j===(i+1)%20?.6:j===(i+19)%20?.4:0));
 const queue=d.createQueue({servers:3,arrival:{kind:'exponential',mean:1},service:{kind:'exponential',mean:2.4},seed:1});
 const cases=[
  ['ode','RK4, three bodies in a plane (12 variables), 200 steps',()=>o.solveFixed('rk4',three,0,y3,.005,200)],
  ['ode','Dormand–Prince, van der Pol to t = 20, rtol 1e-6',()=>o.solveAdaptive((_,[x,v])=>[v,(1-x*x)*v-x],0,[2,0],20,{rtol:1e-6,atol:1e-9})],
  ['ode','Leapfrog, Kepler orbit, 2,000 steps',()=>o.solveSymplectic('leapfrog',kepler,[1,0],[0,1],.01,2000,10)],
  ['linalg','Row reduction 8 × 8 with every step recorded',()=>l.rowReduce(a8)],
  ['linalg','Solve 64 × 64',()=>l.solve(a64,b64)],
  ['linalg','Eigenvalues 16 × 16, general',()=>l.eigenvalues(a16)],
  ['linalg','Eigenvectors 16 × 16, symmetric',()=>l.eigenSymmetric(sym)],
  ['linalg','SVD 16 × 16',()=>l.svd(a16)],
  ['random','100,000 uniform numbers',()=>{for(let i=0;i<100_000;i++)r.uniform(g);}],
  ['probability','Monte Carlo, 50,000 points for π',()=>p.monteCarlo(g,50_000,h=>r.uniform(h)**2+r.uniform(h)**2<1?4:0)],
  ['probability','20,000 normal samples into 40 bins',()=>p.histogram(Array.from({length:20_000},()=>p.normal(g)),-4,4,40)],
  ['probability','Stationary distribution, 20 states',()=>p.stationary(chain)],
  ['des','M/M/3 queue, 5,000 events',()=>d.runSim(queue,d.queueHandler,{maxEvents:5000})],
 ];
 console.log(`${cpus()[0].model}, Node ${process.version}\n| Engine | Work | Median ms | 95th percentile ms |\n|---|---|---|---|`);
 for(const [name,work,run] of cases){for(let i=0;i<20;i++)run();const t=Array.from({length:200},()=>{const s=performance.now();run();return performance.now()-s;}).sort((a,b)=>a-b);
  console.log(`| ${name} | ${work} | ${t[100].toFixed(2)} | ${t[190].toFixed(2)} |`);if(t[100]>8)process.exitCode=1;}
});
