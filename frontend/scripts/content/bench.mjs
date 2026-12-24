// npm run bench:engines   Median time of typical per-frame work for each engine. Budget: 8 ms.
import {cpus} from 'node:os';
import {withModules} from './lib.mjs';

await withModules(async load=>{
 const [o,l,r,p,d]=await Promise.all(['ode','linalg','random','probability','des'].map(n=>load(`/src/engines/${n}.ts`)));
 const [au,co,cp,sc,ne,ra,db,se,gr]=await Promise.all(['automata','compiler','cpu','scheduling','network','raft','database','security','graphs'].map(n=>load(`/src/engines/${n}.ts`)));
 const kth=au.regex('(a|b)*a(a|b)(a|b)(a|b)'),source=Array.from({length:20},(_,i)=>`${'abcd'[i%4]} = p * ${i} + ${i?'abcd'[(i-1)%4]:'q'}`).join('; '),walk=cp.matrixWalk(64,'column').map(x=>x.address),jobs=Array.from({length:10},(_,i)=>({id:`J${i}`,arrival:i,burst:3+i*7%11}));
 const cluster=ra.run(ra.createCluster(5,1),100),pair=(a,b,cost)=>({a,b,cost}),wheel=Array.from({length:12},(_,i)=>pair(`R${i}`,`R${(i+1)%12}`,1+i%3)),keys=Array.from({length:60},(_,i)=>i*37%101),pipes=[...'abcdefgh'].flatMap((x,i,a)=>[{from:'s',to:x,capacity:3+i},{from:x,to:'t',capacity:9-i},...a.filter(y=>y>x).map(y=>({from:x,to:y,capacity:2}))]),block=new Uint8Array(1024);
 const [ga,sm,me,em,qu,qb,pd]=await Promise.all(['gas','statmech','mechanics','emwaves','quantum','qubits','pde'].map(n=>load(`/src/engines/${n}.ts`)));
 const gas=ga.createGas({n:100,w:20,h:20,radius:.15,temperature:2,seed:3}),magnet=sm.createIsing(32,1),yee=em.createYee(Array.from({length:600},(_,i)=>i<300?1:1.5)),wave=qu.packet(700,.08,17,2.2,.6),wall=Array.from({length:700},(_,i)=>i>=350&&i<355?1:0),rod=Array.from({length:41},(_,i)=>i%40?100:0);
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
  ['automata','Regular expression to DFA (16 states) and its minimal size',()=>au.minimalSize(au.determinize(kth,['a','b']))],
  ['automata','Busy beaver, 107 steps with every tape kept',()=>au.runMachine(au.BEAVERS[4],'',500)],
  ['compiler','20 statements: lower, all passes, colour with 4 registers',()=>{const c=co.removeDead(co.propagateCopies(co.valueNumber(co.foldConstants(co.lower(source)).code).code).code,['a','b','c','d']).code;co.colour(co.interference(c,['a','b','c','d']),4);}],
  ['cpu','Cache, 64 × 64 matrix by columns, 4,096 accesses',()=>cp.runCache({sets:16,ways:4,lineBytes:64},walk)],
  ['scheduling','Four policies on 10 jobs',()=>['fcfs','sjf','srtf','rr'].forEach(k=>sc.runSchedule(jobs,k))],
  ['scheduling','All 1,680 interleavings of three plain increments',()=>sc.allInterleavings(sc.INCREMENTS.plain,3)],
  ['network','Distance vector, ring of 12 routers, until stable',()=>ne.distanceVector(wheel)],
  ['raft','Copy a cluster of 5 and run 20 ticks',()=>ra.run(structuredClone(cluster),20)],
  ['database','60 insertions into a B+ tree of order 4',()=>keys.reduce((t,k)=>db.insertKey(t,k).tree,db.emptyTree(4))],
  ['security','SHA-256 of 1 KiB',()=>se.sha256(block)],
  ['graphs','Maximum flow, 10 nodes and 44 pipes',()=>gr.maxFlow(pipes,'s','t')],
  ['graphs','Edit distance, 60 × 60',()=>gr.editDistance('abcab'.repeat(12),'bcacb'.repeat(12))],
  ['gas','100 discs, 10 steps',()=>ga.stepGas(gas,.01,10)],
  ['statmech','Ising 32 × 32, 10 sweeps',()=>sm.sweepIsing(magnet,2.3,0,10)],
  ['mechanics','Double pendulum, RK4, 1 s in 200 steps',()=>me.runDouble('rk4',[2,2,0,0],.005,200,10)],
  ['emwaves','Yee solver, 600 cells, 20 steps',()=>em.stepYee(yee,20,t=>Math.sin(t/8))],
  ['emwaves','Ring pattern, 96 × 96',()=>{for(let i=0;i<9216;i++)em.michelson(1e5*Math.cos(i*3e-5),632.8);}],
  ['quantum','Wave packet, 700 points, 40 steps',()=>qu.evolve(wave,wall,.08,.1,40)],
  ['quantum','Six bound states on 500 points',()=>qu.boundStates(Array(500).fill(0),.012,6)],
  ['qubits','10 qubits, 20 gates',()=>{let q=qb.zeros(10);for(let i=0;i<20;i++)q=qb.applyGate(q,qb.GATES.H,i%10);}],
  ['pde','Heat, Crank–Nicolson, 41 points, 200 steps',()=>pd.stepHeat(rod,.4,'crank-nicolson',200)],
 ];
 console.log(`${cpus()[0].model}, Node ${process.version}\n| Engine | Work | Median ms | 95th percentile ms |\n|---|---|---|---|`);
 for(const [name,work,run] of cases){for(let i=0;i<20;i++)run();const t=Array.from({length:200},()=>{const s=performance.now();run();return performance.now()-s;}).sort((a,b)=>a-b);
  console.log(`| ${name} | ${work} | ${t[100].toFixed(2)} | ${t[190].toFixed(2)} |`);if(t[100]>8)process.exitCode=1;}
});
