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
 const [ds,st,di,nu,op,si,ct,dv,fs,dp]=await Promise.all(['dynsys','statistics','discrete','numerics','optimize','signals','control','devices','fsm','datapath'].map(n=>load(`/src/engines/${n}.ts`)));
 const tone=Array.from({length:4096},(_,i)=>Math.sin(i/7)),petersen={nodes:Array.from({length:10},(_,i)=>`${i}`),edges:Array.from({length:5},(_,i)=>[[`${i}`,`${(i+1)%5}`],[`${i}`,`${i+5}`],[`${i+5}`,`${(i+2)%5+5}`]]).flat()},nodes21=nu.nodes('crowded',20),loop=[{op:'addi',rd:1,ra:0,imm:40},{op:'addi',rd:1,ra:1,imm:-1},{op:'beq',ra:1,rb:0,imm:1},{op:'beq',ra:0,rb:0,imm:-3}];
 const [mo,ge,ec,nn,al,df,di2,ki,sf]=await Promise.all(['molecules','genetics','ecology','neuron','alloys','diffusion','distillation','kinetics','strength'].map(n=>load(`/src/engines/${n}.ts`)));
 const [be,tr,ob,af,pl,tk,bu]=await Promise.all(['beams','trusses','orbits','airfoil','planning','tracking','buckling'].map(n=>load(`/src/engines/${n}.ts`)));
 const truss={...tr.bridge(6,3,3,2e8),loads:[1,2,3,4,5].map(at=>({at,fy:-1e4}))},hall=pl.readMap(Array.from({length:30},(_,i)=>i%6===3?'.'.repeat(i%12===3?0:3)+'#'.repeat(37)+'.'.repeat(i%12===3?3:0):'.'.repeat(40))),boxes=[{x:3,y:0,w:1,h:7},{x:6,y:3,w:1,h:7}],zig=[[0,0],[4,0],[4,4],[8,4]];
 const g=r.createRng(1),square=n=>Array.from({length:n},()=>Array.from({length:n},()=>r.uniform(g)*2-1)),a8=square(8),a16=square(16),a64=square(64),b64=a64.map((_,i)=>i),sym=a16.map((x,i)=>x.map((v,j)=>v+a16[j][i]));
 const three=(_,y)=>{const out=[...y.slice(6),0,0,0,0,0,0];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){const x=y[2*j]-y[2*i],z=y[2*j+1]-y[2*i+1],k=(x*x+z*z+.01)**-1.5;out[6+2*i]+=k*x;out[7+2*i]+=k*z;}return out;};
 const y3=[1,0,-.5,.8,-.5,-.8,0,.6,-.5,-.3,.5,-.3],kepler=q=>{const c=Math.hypot(q[0],q[1])**-3;return [-c*q[0],-c*q[1]];},chain=Array.from({length:20},(_,i)=>Array.from({length:20},(_,j)=>j===(i+1)%20?.6:j===(i+19)%20?.4:0));
 const queue=d.createQueue({servers:3,arrival:{kind:'exponential',mean:1},service:{kind:'exponential',mean:2.4},seed:1});
 const [cl,cb,sq,rg,bf,oq,qc,ab]=await Promise.all(['climate','carbon','seismic','regression','beliefs','operations','circuits','abtest'].map(n=>load(`/src/engines/${n}.ts`))),wavy=Array.from({length:20},(_,i)=>[i/19,Math.sin(4*i/19)+.2*Math.cos(9*i)]),parts=rg.folds(20,5,g),genes=Array.from({length:50},(_,i)=>Array.from({length:500},(_,j)=>Math.sin(i*j+i*i))),sick=Array.from({length:50},(_,i)=>i%2?1:-1),fifths=rg.folds(50,5,g);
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
  ['dynsys','Predators and prey to t = 80',()=>ds.hunt({a:1,b:.1,c:.5,d:.02,e:0},30,5,80)],
  ['statistics','Permutation test, two groups of 10',()=>st.permutationTest([5,6,7,8,9,5,6,7,8,9],[3,4,5,6,7,3,4,5,6,7],g)],
  ['discrete','Smallest colouring of the Petersen graph',()=>di.chromatic(petersen)],
  ['numerics','Polynomial through 21 points at 400 places',()=>{const f=nu.interpolant(nodes21,nodes21.map(Math.sin));for(let i=0;i<400;i++)f(i/200-1);}],
  ['optimize','Gradient descent, κ = 1,000, until a millionth',()=>op.descend({a:1,b:1000},[1000,1],op.bestStep(1,1000),0,1e-6,1e5)],
  ['signals','Fourier transform of 4,096 samples',()=>si.fft(tone)],
  ['signals','Filtered square wave, 99 harmonics, 360 points',()=>{for(let i=0;i<360;i++)si.filtered('square',100,'low',250,i/18000,1,99);}],
  ['control','Rod on a cart, 15 s',()=>ct.balance({kp:60,ki:60,kd:8,tilt:5,push:1,centre:true},15)],
  ['control','Oven, 900 s',()=>ct.oven({kp:4,ki:.1,kd:0},100,900)],
  ['devices','Inverter curve, 121 points',()=>{for(let i=0;i<=120;i++)dv.inverter({k:4e-4,vt:.4,lambda:.05},1.8,1.8*i/120);}],
  ['fsm','Compare two 8-bit detectors',()=>fs.difference(fs.detector('11011011'),fs.detector('11011011'))],
  ['datapath','Loop of 120 instructions',()=>dp.trace(loop)],
  ['molecules','Six electron pairs until the energy is least',()=>mo.arrange(4,2)],
  ['genetics','Drift, 10 animals, 80 generations, 40 islands',()=>{for(let i=0;i<40;i++)ge.drift(10,.2,80,i);}],
  ['ecology','Algae and water fleas, 200 days',()=>ec.web({...ec.WEB,K:10},1.5,1,200,600)],
  ['neuron','Hodgkin–Huxley, 100 ms',()=>nn.axon([{from:0,to:100,I:10}],100)],
  ['alloys','Lead–tin diagram at 1,000 points',()=>{for(let i=0;i<1000;i++)al.solder(i/10,20+i*.3);}],
  ['diffusion','600 walkers, 400 steps',()=>df.walk(600,[400],1)],
  ['distillation','Column with 40 stages solved',()=>di2.perform({alpha:2.5,xf:.5,top:.5,reflux:2,stages:40,feed:20})],
  ['kinetics','Approach to equilibrium, 120 points',()=>ki.approach(.006,10,.04,0,60)],
  ['strength','Stress–strain curve, 300 points, and proof stress',()=>{for(let i=0;i<300;i++)sf.engineering(sf.METALS.steel,i/1e4);sf.proof(sf.METALS.steel);}],
  ['beams','Beam on three supports, 400 points',()=>be.bend({length:10,EI:5e7,supports:[{x:0,kind:'pin'},{x:5,kind:'pin'},{x:10,kind:'pin'}],loads:[],q:2e4},400)],
  ['trusses','Bridge with 12 joints and 21 bars',()=>tr.analyse(truss)],
  ['buckling','Arch, 300 load steps',()=>bu.loadPath({b:1,h:.1,EA:1e6},Array.from({length:300},(_,i)=>i))],
  ['orbits','Position at 200 times',()=>{for(let i=0;i<200;i++)ob.coast({x:7000,y:0,vx:1,vy:8.8},50*i);}],
  ['airfoil','Thin wing with 40 vortices',()=>af.plate(4,.04)],
  ['planning','A* on 30 × 40 cells with walls',()=>pl.astar(hall,[0,0],[29,39],1)],
  ['planning','Dijkstra on the same map',()=>pl.astar(hall,[0,0],[29,39],0)],
  ['planning','RRT*, 1,500 samples',()=>pl.rrt([1,1],[9,9],boxes,{size:10,step:.6,samples:1500,seed:1,rewire:true})],
  ['tracking','Line with PID, 20 s',()=>tk.followLine({kp:8,kd:6,ki:2,v:.4,off:.1,bias:.2},20)],
  ['tracking','Pure pursuit, 12 m',()=>tk.pursue(zig,{v:1,ahead:.8})],
  ['climate','Ice followed through 100 strengths of the Sun',()=>cl.follow(16,Array.from({length:100},(_,i)=>1-i/1000))],
  ['carbon','Four boxes, 1,000 years',()=>cb.pulse(1000)],
  ['seismic','Place from four stations',()=>sq.locate([{x:0,y:0,d:43},{x:100,y:10,d:71},{x:40,y:90,d:110},{x:-60,y:-50,d:102}])],
  ['seismic','40 rays through the Earth',()=>{for(let i=1;i<=40;i++)sq.ray(2*i,'P');}],
  ['regression','Five folds, polynomials of degree 1 to 9',()=>{for(let d=1;d<10;d++)rg.crossValidate(wavy,d,parts);}],
  ['regression','Choosing among 500 features in five folds',()=>rg.voteAccuracy(genes,sick,10,fifths,false)],
  ['beliefs','Chance that one option is better',()=>bf.better({a:6,b:1},{a:93,b:9})],
  ['abtest','2,000 repeated experiments',()=>ab.repeat(g,1,.5,2000)],
  ['operations','Whole plan by branch and bound',()=>oq.wholePlan({c:[5,8],A:[[1,1],[5,9]],b:[6,45]})],
  ['circuits','Grover search, 10 qubits, 25 rounds',()=>qc.grover(10,[5],25)],
  ['circuits','CHSH win rate for a grid of 100 angles',()=>{for(let i=0;i<100;i++)qc.gameWin(qc.BEST.A,[i/50,-i/50]);}],
 ];
 console.log(`${cpus()[0].model}, Node ${process.version}\n| Engine | Work | Median ms | 95th percentile ms |\n|---|---|---|---|`);
 for(const [name,work,run] of cases){for(let i=0;i<20;i++)run();const t=Array.from({length:200},()=>{const s=performance.now();run();return performance.now()-s;}).sort((a,b)=>a-b);
  console.log(`| ${name} | ${work} | ${t[100].toFixed(2)} | ${t[190].toFixed(2)} |`);if(t[100]>8)process.exitCode=1;}
});
