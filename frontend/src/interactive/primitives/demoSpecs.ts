import {solveAdaptive,solveFixed,solveSymplectic} from '../../engines/ode';
import {eigenvalues,eigenvector,rowReduce} from '../../engines/linalg';
import {monteCarlo,normal,normalPdf,histogram} from '../../engines/probability';
import {createRng} from '../../engines/random';
import {subjectById,taxonomy,topicKey} from '../../catalog/taxonomy';
import type {Lang} from '../player/types';
import {fmt,sayer} from './kit';
import type {StateMachineSpec} from './StateMachine';
import type {ParamSimSpec} from './ParamSim';
import type {CodeStep,CodeStepperSpec} from './CodeStepper';
import type {ConceptMapSpec} from './ConceptMap';
import type {Plot2DSpec} from './Plot2D';
import type {Field2DSpec} from './Field2D';
import type {MatrixViewSpec} from './MatrixView';
import type {WaveformSpec} from './Waveform';
import type {GridSpec} from './Grid';
import type {SequenceSpec} from './Sequence';
import type {LanesSpec} from './Lanes';
import {ring,type NetworkSpec} from './Network';
import type {Balls3DSpec} from './Balls3D';
import {MOLECULES,build} from '../../engines/molecules';
import {linkState,slidingWindow,type Link} from '../../engines/network';
import {runSchedule} from '../../engines/scheduling';

/** One worked example per primitive, computed by the engines. Used by the developer gallery and the tests; not shipped to learners. */
export function divisibleBy3(input:string,at:number,lang:Lang):StateMachineSpec{
 const say=sayer(lang),next=(q:number,b:number)=>(2*q+b)%3,transitions=[0,1,2].flatMap(q=>[0,1].map(b=>({from:`r${q}`,to:`r${next(q,b)}`,label:String(b)})));
 let q=0,taken:number|null=null;for(const c of input.slice(0,at)){taken=q*2+Number(c);q=next(q,Number(c));}
 return {states:[0,1,2].map(r=>({id:`r${r}`,label:say(`r${r}`,`余${r}`),accepting:r===0})),start:'r0',transitions,current:[`r${q}`],taken,tape:{symbols:[...input],head:at}};
}
export function oscillator(k:number,c:number,lang:Lang):ParamSimSpec{
 const say=sayer(lang),at=Array.from({length:301},(_,i)=>i/10),r=solveAdaptive((_,[x,v])=>[v,-k*x-c*v],0,[1,0],30,{at,rtol:1e-8}),omega=k-c*c/4;
 return {params:[{id:'k',label:say('Stiffness k','劲度系数 k'),min:.2,max:4,step:.1,value:k,unit:'N/m'},{id:'c',label:say('Damping c','阻尼 c'),min:0,max:5,step:.05,value:c,unit:'kg/s'}],
  readouts:[...(omega>0?[{label:say('Period','周期'),value:2*Math.PI/Math.sqrt(omega),unit:'s'}]:[]),{label:say('Position at 30 s','30 s 时的位置'),value:r.y.at(-1)![0],unit:'m'}],
  plot:{x:{label:say('Time','时间'),min:0,max:30,unit:'s'},y:{label:say('Position','位置'),min:-1.1,max:1.1,unit:'m'},series:[{id:'x',label:say('Mass on a spring','弹簧上的物体'),kind:'line',points:r.t.map((t,i)=>[t,r.y[i][0]])}]}};
}
const GCD=['function gcd(a, b) {','  while (b !== 0) {','    const r = a % b;','    a = b;','    b = r;','  }','  return a;','}'];
export function gcdTrace(a:number,b:number,current:number,lang:Lang):CodeStepperSpec{
 const say=sayer(lang),steps:CodeStep[]=[];let r:number|null=null;
 const log=(line:number,note:string,changed='',output?:string)=>steps.push({line,note,vars:[{name:'a',value:String(a),changed:changed==='a'},{name:'b',value:String(b),changed:changed==='b'},...(r===null?[]:[{name:'r',value:String(r),changed:changed==='r'}])],...(output?{output}:{})});
 log(1,say('Call gcd.','调用 gcd。'));for(;;){log(2,b!==0?say(`b is ${b}, so the loop runs.`,`b 是 ${b}，循环继续。`):say('b is 0, so the loop ends.','b 是 0，循环结束。'));if(b===0)break;r=a%b;log(3,say('Keep the remainder.','保存余数。'),'r');a=b;log(4,say('a takes b’s value.','a 取 b 的值。'),'a');b=r;log(5,say('b takes the remainder.','b 取余数。'),'b');}
 log(7,say(`Return ${a}.`,`返回 ${a}。`),'',String(a));return {language:'JavaScript',lines:GCD,steps,current:Math.min(current,steps.length-1)};
}
export function subjectMap(subject:string,selected:string|null,lang:Lang):ConceptMapSpec{
 const own=taxonomy.topics.filter(t=>t.subject===subject),keys=new Set([...own.map(topicKey),...own.flatMap(t=>t.prerequisites??[])]),nodes=taxonomy.topics.filter(t=>keys.has(topicKey(t)));
 return {nodes:nodes.map(t=>({id:topicKey(t),label:t.name[lang],group:subjectById(t.subject)!.name[lang],status:t.availability==='available'?'available':'planned'})),edges:nodes.flatMap(t=>(t.prerequisites??[]).filter(p=>keys.has(p)).map(p=>({from:p,to:topicKey(t),kind:'prerequisite' as const}))),selected};
}
export function pendulum(lang:Lang):Plot2DSpec{
 const say=sayer(lang),path=(th:number,w:number):[number,number|null][]=>{const r=solveSymplectic('leapfrog',q=>[-Math.sin(q[0])],[th],[w],.02,700,4);return [...r.q.map((q,i)=>[q[0],r.v[i][0]] as [number,number]),[r.q.at(-1)![0],null]];},arrows:Plot2DSpec['arrows']=[];
 for(let x=-6;x<=6;x+=1)for(let y=-3;y<=3;y+=.75)arrows.push({x,y,dx:y,dy:-Math.sin(x)});
 return {x:{label:say('Angle θ','角度 θ'),min:-6.6,max:6.6,unit:'rad'},y:{label:say('Angular velocity ω','角速度 ω'),min:-3.4,max:3.4,unit:'rad/s'},arrows,
  series:[{id:'swing',label:say('Swings back and forth','来回摆动'),kind:'line',points:[...path(.8,0),...path(2,0)]},{id:'over',label:say('Goes over the top','越过最高点'),kind:'line',points:[...path(-6.6,2.3),...path(6.6,-2.3)]}],markers:[{x:0,y:0,label:say('rest','静止')},{x:Math.PI,y:0,label:say('upside down','倒立')}]};
}
export function convergence(lang:Lang):Plot2DSpec{
 const say=sayer(lang),hs=[.2,.1,.05,.025,.0125],line=(m:'euler'|'midpoint'|'rk4')=>hs.map(h=>{const n=Math.round(2/h),y=solveFixed(m,(_,[x,v])=>[v,-x],0,[1,0],h,n).y[n];return [h,Math.hypot(y[0]-Math.cos(2),y[1]+Math.sin(2))] as [number,number];});
 return {x:{label:say('Step size h','步长 h'),min:.01,max:.3,scale:'log'},y:{label:say('Error at t = 2','t = 2 处的误差'),min:1e-10,max:1,scale:'log'},series:[{id:'e',label:say('Euler','欧拉法'),kind:'points',points:line('euler')},{id:'m',label:say('Midpoint','中点法'),kind:'points',points:line('midpoint')},{id:'r',label:'RK4',kind:'points',points:line('rk4')}]};
}
export function sampleHistogram(n:number,lang:Lang):Plot2DSpec{
 const say=sayer(lang),g=createRng(4),xs:number[]=[];monteCarlo(g,n,r=>{const x=normal(r);xs.push(x);return x;});const h=histogram(xs,-4,4,32);
 return {x:{label:say('Value','数值'),min:-4,max:4},y:{label:say('Density','密度'),min:0,max:.5},series:[{id:'h',label:say(`${n} samples`,`${n} 个样本`),kind:'bars',points:h.counts.map((c,i)=>[h.lo+(i+.5)*h.width,c/n/h.width])},{id:'p',label:say('Normal density','正态密度'),kind:'line',points:Array.from({length:161},(_,i)=>[-4+i/20,normalPdf(-4+i/20)])}]};
}
/** Two opposite charges, in units where k·q = 1. Potential is clipped near the charges, where it diverges. */
export function dipole(lang:Lang):Field2DSpec{
 const say=sayer(lang),nx=72,ny=48,values:number[]=[],u:number[]=[],v:number[]=[];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=-3+(i+.5)*6/nx,y=-2+(j+.5)*4/ny,a=Math.hypot(x+1,y),b=Math.hypot(x-1,y),ex=(x+1)/a**3-(x-1)/b**3,ey=y/a**3-y/b**3,m=Math.hypot(ex,ey);values.push(Math.max(-3,Math.min(3,1/a-1/b)));u.push(ex/m);v.push(ey/m);}
 return {x:{label:'x',min:-3,max:3},y:{label:'y',min:-2,max:2},nx,ny,values,quantity:{label:say('Potential, clipped at ±3','电势（截断到 ±3）')},scale:'diverging',vectors:{u,v,label:say('the direction of the electric field','电场方向')}};
}
export function elimination(step:number):{spec:MatrixViewSpec;steps:number}{
 const a=[[2,1,-1,8],[-3,-1,2,-11],[-2,1,2,-3]],r=rowReduce(a,3),s=r.steps[step-1];
 return {steps:r.steps.length,spec:s?{name:'[A | b]',matrix:s.matrix,augment:3,operation:s.op,cells:[...s.matrix.flatMap((row,i)=>row.flatMap((x,j)=>x!==(r.steps[step-2]?.matrix??a)[i][j]&&!(i===s.pivot[0]&&j===s.pivot[1])?[{row:i,col:j,role:'changed' as const}]:[])),{row:s.pivot[0],col:s.pivot[1],role:'pivot' as const}]}:{name:'[A | b]',matrix:a,augment:3}};
}
export function eigenDemo():MatrixViewSpec{const a=[[2,1],[1,2]];return {name:'A',matrix:a,eigen:eigenvalues(a).map(e=>({value:fmt(e.re),vector:eigenvector(a,e.re)}))};}
export function rcResponse(lang:Lang):WaveformSpec{
 const say=sayer(lang),n=401,clock=(t:number)=>+(t%4<2),at=Array.from({length:n},(_,i)=>i/20),y=[0];
 // Integrate each half-period separately, so no step crosses a jump of the input.
 for(let k=0;k<10;k++){const t0=2*k,r=solveAdaptive((_,[v])=>[5*(k%2?0:1)-v],t0,[y.at(-1)!],t0+2,{at:at.slice(40*k+1,40*k+41),rtol:1e-8});y.push(...r.y.map(v=>v[0]));}
 return {domain:'time',axis:{label:say('Time','时间'),unit:'s',start:0,step:.05},signals:[{id:'in',label:say('Switch','开关'),kind:'digital',samples:at.map(clock)},{id:'out',label:say('Capacitor voltage, RC = 1 s','电容电压（RC = 1 s）'),kind:'analog',unit:'V',samples:y}]};
}
/** Fourier amplitudes of a 0/5 V square wave: 10/(πn) for odd n, before and after an RC filter with RC = 1 s and period 4 s. */
export function squareSpectrum(lang:Lang):WaveformSpec{
 const say=sayer(lang),amp=Array.from({length:16},(_,n)=>n===0?2.5:n%2?10/(Math.PI*n):0);
 return {domain:'frequency',axis:{label:say('Frequency','频率'),unit:'Hz',start:0,step:.25},signals:[{id:'in',label:say('Square wave','方波'),kind:'analog',unit:'V',samples:amp},{id:'out',label:say('After the RC filter','经过 RC 滤波后'),kind:'analog',unit:'V',samples:amp.map((a,n)=>a/Math.hypot(1,2*Math.PI*n/4))}]};
}
export const GLIDER=(()=>{const c=Array(16*24).fill(0) as number[];for(const [r,k] of [[1,2],[2,3],[3,1],[3,2],[3,3]])c[r*24+k]=1;return c;})();
/** One generation of Conway's Life on a 16 × 24 torus. */
export function life(c:readonly number[],rows=16,cols=24){return c.map((x,i)=>{const r=Math.floor(i/cols),k=i%cols;let n=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(a||b)n+=c[(r+a+rows)%rows*cols+(k+b+cols)%cols];return +(n===3||(x===1&&n===2));});}
export const lifeSpec=(cells:number[],lang:Lang):GridSpec=>{const say=sayer(lang);return {rows:16,cols:24,cells,states:[{label:say('dead','死'),tone:'empty'},{label:say('alive','活'),tone:'full'}]};};
/** Breadth-first distances in a small maze, and the shortest path found from them. */
export function maze(lang:Lang):GridSpec{
 const say=sayer(lang),m=['S.#.....','..#.##..','.##..#.#','....#...','.##...#T'],rows=m.length,cols=m[0].length,d=new Map<number,number>([[0,0]]),from=new Map<number,number>(),q=[0],goal=rows*cols-1;
 while(q.length){const i=q.shift()!,r=Math.floor(i/cols),c=i%cols;for(const [a,b] of [[r-1,c],[r,c+1],[r+1,c],[r,c-1]])if(a>=0&&a<rows&&b>=0&&b<cols&&m[a][b]!=='#'&&!d.has(a*cols+b)){d.set(a*cols+b,d.get(i)!+1);from.set(a*cols+b,i);q.push(a*cols+b);}}
 const path:[number,number][]=[];for(let i:number|undefined=goal;i!==undefined;i=from.get(i))path.unshift([Math.floor(i/cols),i%cols]);
 return {rows,cols,cells:[...m.join('')].map(c=>c==='#'?1:c==='S'?2:c==='T'?3:0),states:[{label:say('free','空地'),tone:'empty'},{label:say('wall','墙'),tone:'cross'},{label:say('start','起点'),tone:'ring'},{label:say('goal','终点'),tone:'diamond'}],text:[...d].filter(([i])=>i!==0&&i!==goal).map(([i,v])=>({row:Math.floor(i/cols),col:i%cols,value:String(v)})),path};
}

export function lossyWindow(lang:Lang):SequenceSpec{const say=sayer(lang);return {actors:[{id:'sender',label:say('Sender','发送方')},{id:'receiver',label:say('Receiver','接收方')}],messages:slidingWindow({packets:5,window:3,delay:2,lost:[1],timeout:6,mode:'selective'}).messages};}
export function gantt(lang:Lang):LanesSpec{const say=sayer(lang),r=runSchedule([{id:'A',arrival:0,burst:5},{id:'B',arrival:1,burst:3},{id:'C',arrival:2,burst:1}],'rr',2);return {axis:{label:say('Time (ticks)','时间（刻）'),min:0,max:9},lanes:r.jobs.map(j=>({id:j.id,label:j.id})),spans:r.slices.flatMap(s=>s.id?[{lane:s.id,from:s.from,to:s.to,label:s.id,slot:'ABC'.indexOf(s.id)}]:[])};}
const LINKS:Link[]=[{a:'A',b:'B',cost:2},{a:'A',b:'C',cost:5},{a:'B',b:'C',cost:1},{a:'C',b:'D',cost:2},{a:'B',b:'E',cost:7},{a:'D',b:'E',cost:1}];
export function routes(lang:Lang):NetworkSpec{const say=sayer(lang),t=linkState(LINKS,'A'),p=ring(['A','B','C','D','E']);return {nodes:t.map(n=>({id:n.node,label:n.node,...p[n.node as 'A'],tone:n.node==='A'?'a':'plain',badge:say(`cost ${n.cost}`,`代价 ${n.cost}`)})),edges:LINKS.map(l=>({from:l.a,to:l.b,label:String(l.cost),state:t.some(n=>n.node===l.b&&n.via===l.a||n.node===l.a&&n.via===l.b)?'hot':'normal'}))};}
export function water(lang:Lang):Balls3DSpec{const say=sayer(lang),m=build(MOLECULES.H2O);return {balls:[{at:[0,0,0],r:.45,tone:'d',label:'O'},...m.bonds.map(at=>({at,r:.3,tone:'plain' as const,label:'H'}))],sticks:[[0,1],[0,2]],key:[{tone:'d',label:say('oxygen','氧')},{tone:'plain',label:say('hydrogen','氢')}],text:say(`Water: the bonds enclose ${m.angles[0].toFixed(0)}°.`,`水分子：两条键的夹角为 ${m.angles[0].toFixed(0)}°。`)};}
