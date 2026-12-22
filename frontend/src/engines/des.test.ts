import {describe,expect,it} from 'vitest';
import {createQueue,createSim,exactWait,queueAverages,queueHandler,runSim,schedule,SimError,stepSim,type Draw,type Handler} from './des';

const log:Handler<string[],null>=(s,e)=>{s.push(`${e.time}:${e.type}`);};
describe('event kernel',()=>{
 it('runs in time order; simultaneous events run in the order they were scheduled',()=>{
  const s=createSim<string[],null>([],1,[{delay:3,type:'c',payload:null},{delay:1,type:'a1',payload:null},{delay:1,type:'a2',payload:null},{delay:2,type:'b',payload:null},{delay:1,type:'a3',payload:null}]);
  expect(runSim(s,log)).toBe('idle');expect(s.state).toEqual(['1:a1','1:a2','1:a3','2:b','3:c']);
 });
 it('sorts 5000 random times',()=>{const s=createSim<number[],null>([],1,[]);let x=1;for(let i=0;i<5000;i++){x=x*48271%2147483647;schedule(s,x%997,'e',null);}runSim(s,(st,e)=>{st.push(e.time);});expect(s.state).toHaveLength(5000);expect(s.state.every((t,i)=>!i||t>=s.state[i-1])).toBe(true);});
 it('a cancelled timer never fires; a handler can schedule more',()=>{
  // Retransmission timer: the acknowledgement at t = 2 cancels the timeout at t = 5.
  const s=createSim<{log:string[];timer:number},null>({log:[],timer:-1},1,[{delay:0,type:'send',payload:null}]);
  runSim(s,(st,e,api)=>{st.log.push(e.type);if(e.type==='send'){st.timer=api.schedule(5,'timeout',null);api.schedule(2,'ack',null);}else if(e.type==='ack')api.cancel(st.timer);});
  expect(s.state.log).toEqual(['send','ack']);expect(s.queue).toEqual([]);expect(s.cancelled).toEqual([]);
 });
 it('stops at `until`, at `maxEvents`, and refuses to schedule in the past',()=>{
  const tick:Handler<{n:number},null>=(s,_,api)=>{s.n++;api.schedule(1,'tick',null);},s=createSim({n:0},1,[{delay:1,type:'tick',payload:null}]);
  expect(runSim(s,tick,{until:10})).toBe('until');expect(s.state.n).toBe(10);expect(s.now).toBe(10);expect(runSim(s,tick,{maxEvents:5})).toBe('max_events');expect(s.state.n).toBe(15);
  expect(()=>schedule(s,-1,'x',null)).toThrow(SimError);expect(()=>schedule(s,NaN,'x',null)).toThrow(SimError);
 });
 it('saved to JSON and resumed, it continues exactly',()=>{
  const make=()=>createQueue({servers:2,arrival:{kind:'exponential',mean:1},service:{kind:'exponential',mean:1.5},seed:5}),a=make(),b=make();
  runSim(a,queueHandler,{maxEvents:2000});runSim(b,queueHandler,{maxEvents:700});const c=JSON.parse(JSON.stringify(b)) as typeof b;runSim(c,queueHandler,{maxEvents:1300});expect(c).toEqual(a);
 });
 it('stepSim returns undefined when nothing is left',()=>{expect(stepSim(createSim<string[],null>([],1,[]),log)).toBeUndefined();});
});
describe('queues against exact results',()=>{
 /** Mean of independent runs with its standard error. */
 const runs=(servers:number,arrival:Draw,service:Draw)=>{const w:number[]=[],l:number[]=[];for(let seed=1;seed<=20;seed++){const q=createQueue({servers,arrival,service,warmup:2000,seed});runSim(q,queueHandler,{maxEvents:60_000});const a=queueAverages(q)!;w.push(a.wait);l.push(a.inSystem);}const m=(x:number[])=>x.reduce((a,b)=>a+b)/x.length,se=(x:number[])=>Math.sqrt(x.reduce((s,y)=>s+(y-m(x))**2,0)/(x.length-1)/x.length);return {wait:m(w),waitSe:se(w),l:m(l),lSe:se(l)};};
 it.each([['M/M/1, ρ = 0.7',1,1,{kind:'exponential',mean:.7}],['M/M/3, ρ = 0.8',3,1,{kind:'exponential',mean:2.4}],['M/D/1, ρ = 0.8',1,1,{kind:'constant',value:.8}]] as const)('%s: mean wait and Little’s law',(_,c,inter,service)=>{
  const exact=exactWait(c,inter,service)!,r=runs(c,{kind:'exponential',mean:inter},service),mean=service.kind==='constant'?service.value:service.mean;
  expect(Math.abs(r.wait-exact)).toBeLessThan(4*r.waitSe);expect(r.waitSe/exact).toBeLessThan(.03);
  expect(Math.abs(r.l-(exact+mean)/inter)).toBeLessThan(4*r.lSe); // L = λW
 });
 it('closed forms: M/M/1 at ρ = 0.5 waits one service time; M/D/1 waits half of M/M/1; ρ ≥ 1 has no average',()=>{
  expect(exactWait(1,2,{kind:'exponential',mean:1})).toBeCloseTo(1,13);expect(exactWait(1,2,{kind:'constant',value:1})).toBeCloseTo(.5,13);expect(exactWait(2,1,{kind:'exponential',mean:1})).toBeCloseTo(1/3,13);expect(exactWait(1,1,{kind:'exponential',mean:1})).toBeNull();
 });
 it('evenly spaced arrivals with shorter constant service never wait',()=>{const q=createQueue({servers:1,arrival:{kind:'constant',value:2},service:{kind:'constant',value:1},seed:1});runSim(q,queueHandler,{until:1000});expect(queueAverages(q)!.wait).toBe(0);expect(queueAverages(q)!.inSystem).toBeCloseTo(.5,2);});
});
