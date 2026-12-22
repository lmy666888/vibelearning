/**
 * Event-driven gate-level simulator with transport delays and three-valued logic (0, 1, X).
 * Components are graph nodes, wires are edges, propagation delay is the edge weight; events are
 * processed in (time, sequence) order from a binary-heap priority queue.
 */
export type Bit=0|1|'x';
export type ComponentType='switch'|'led'|'clock'|'not'|'and'|'or'|'nand'|'nor'|'xor'|'dff'|'half-adder'|'full-adder'|'bus-in'|'bus-out';
export interface Component {id:string;type:ComponentType;x:number;y:number;label?:string;fixed?:boolean}
export interface PortRef {c:string;port:string}
export interface Wire {id:string;from:PortRef;to:PortRef}
export interface Circuit {components:Component[];wires:Wire[]}

interface Kind {inputs:string[];outputs:string[];delay:number;fn?:(i:Record<string,Bit>)=>Record<string,Bit>}
const not=(a:Bit):Bit=>a==='x'?'x':a?0:1;
const and=(a:Bit,b:Bit):Bit=>a===0||b===0?0:a===1&&b===1?1:'x';
const or=(a:Bit,b:Bit):Bit=>a===1||b===1?1:a===0&&b===0?0:'x';
const xor=(a:Bit,b:Bit):Bit=>a==='x'||b==='x'?'x':(a^b) as Bit;
const BUS=['b0','b1','b2','b3'];
/** Packaged subcircuits are behavioural blocks whose delay is the critical path of their reference gate implementation. */
export const KINDS:Record<ComponentType,Kind>={
 switch:{inputs:[],outputs:['y'],delay:0},clock:{inputs:[],outputs:['y'],delay:0},'bus-in':{inputs:[],outputs:BUS,delay:0},
 led:{inputs:['a'],outputs:[],delay:0},'bus-out':{inputs:BUS,outputs:[],delay:0},
 not:{inputs:['a'],outputs:['y'],delay:1,fn:i=>({y:not(i.a)})},
 and:{inputs:['a','b'],outputs:['y'],delay:1,fn:i=>({y:and(i.a,i.b)})},
 or:{inputs:['a','b'],outputs:['y'],delay:1,fn:i=>({y:or(i.a,i.b)})},
 nand:{inputs:['a','b'],outputs:['y'],delay:1,fn:i=>({y:not(and(i.a,i.b))})},
 nor:{inputs:['a','b'],outputs:['y'],delay:1,fn:i=>({y:not(or(i.a,i.b))})},
 xor:{inputs:['a','b'],outputs:['y'],delay:1,fn:i=>({y:xor(i.a,i.b)})},
 dff:{inputs:['d','clk'],outputs:['q'],delay:1},
 'half-adder':{inputs:['a','b'],outputs:['s','c'],delay:1,fn:i=>({s:xor(i.a,i.b),c:and(i.a,i.b)})},
 'full-adder':{inputs:['a','b','cin'],outputs:['s','cout'],delay:3,fn:i=>{const p=xor(i.a,i.b);return {s:xor(p,i.cin),cout:or(and(i.a,i.b),and(p,i.cin))};}},
};
export const CLOCK_HALF_PERIOD=10;

export type WireError='output_to_output'|'input_to_input'|'already_driven'|'unknown_port'|'self_loop'|'duplicate';
/** Validates one new wire against the circuit; the direction is normalised so `from` is always an output. */
export function checkWire(c:Circuit,a:PortRef,b:PortRef):{wire:{from:PortRef;to:PortRef}}|{error:WireError}{
 const side=(p:PortRef)=>{const comp=c.components.find(x=>x.id===p.c);if(!comp)return null;const k=KINDS[comp.type];return k.outputs.includes(p.port)?'out':k.inputs.includes(p.port)?'in':null;};
 const sa=side(a),sb=side(b);if(!sa||!sb)return {error:'unknown_port'};
 if(sa==='out'&&sb==='out')return {error:'output_to_output'};if(sa==='in'&&sb==='in')return {error:'input_to_input'};
 const [from,to]=sa==='out'?[a,b]:[b,a];
 if(from.c===to.c)return {error:'self_loop'};
 if(c.wires.some(w=>w.to.c===to.c&&w.to.port===to.port))return {error:c.wires.some(w=>w.to.c===to.c&&w.to.port===to.port&&w.from.c===from.c&&w.from.port===from.port)?'duplicate':'already_driven'};
 return {wire:{from,to}};
}

/** Binary min-heap keyed by (time, seq) so simultaneous events keep a deterministic order. */
class Queue<T extends {t:number;seq:number}>{
 private h:T[]=[];get size(){return this.h.length;}
 private less(i:number,j:number){const a=this.h[i],b=this.h[j];return a.t<b.t||a.t===b.t&&a.seq<b.seq;}
 push(x:T){const h=this.h;h.push(x);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(!this.less(i,p))break;[h[i],h[p]]=[h[p],h[i]];i=p;}}
 pop():T|undefined{const h=this.h;if(!h.length)return undefined;const top=h[0],last=h.pop()!;if(h.length){h[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&this.less(l,m))m=l;if(r<h.length&&this.less(r,m))m=r;if(m===i)break;[h[i],h[m]]=[h[m],h[i]];i=m;}}return top;}
}
const key=(p:PortRef)=>`${p.c}.${p.port}`;
export type Stimulus={t:number;port:PortRef;value:Bit};
export interface SimResult {values:Map<string,Bit>;waves:Map<string,[number,Bit][]>;lastChange:number;events:number;oscillating:boolean;
 /** Value seen at an input port (the value of whatever drives it), X if undriven. */
 read:(comp:string,port:string)=>Bit}

/**
 * Runs the circuit from all-X (switches and buses default to 0) until the queue drains or `until`.
 * `watch` lists port keys ("id.port") whose transitions are recorded.
 */
export function simulate(c:Circuit,stimuli:Stimulus[],until:number,opts:{watch?:string[];initial?:Map<string,Bit>;maxEvents?:number}={}):SimResult{
 const byId=new Map(c.components.map(x=>[x.id,x])),values=new Map<string,Bit>(opts.initial??[]),waves=new Map<string,[number,Bit][]>();
 const fanout=new Map<string,PortRef[]>();for(const w of c.wires){const k=key(w.from);fanout.set(k,[...(fanout.get(k)??[]),w.to]);}
 const driver=new Map(c.wires.map(w=>[key(w.to),key(w.from)]));
 const watch=new Set(opts.watch??[]);for(const w of watch)waves.set(w,[[0,values.get(w)??'x']]);
 const q=new Queue<{t:number;seq:number;port:PortRef;value:Bit}>();let seq=0,events=0,lastChange=0;const max=opts.maxEvents??200000;
 const read=(comp:string,port:string):Bit=>{const d=driver.get(`${comp}.${port}`);return d?values.get(d)??'x':'x';};
 const dffState=new Map<string,{clk:Bit}>();
 const schedule=(t:number,port:PortRef,value:Bit)=>q.push({t,seq:seq++,port,value});
 const evaluate=(comp:Component,t:number)=>{
  const k=KINDS[comp.type];
  if(comp.type==='dff'){const st=dffState.get(comp.id)??{clk:'x'},clk=read(comp.id,'clk');if(st.clk===0&&clk===1)schedule(t+k.delay,{c:comp.id,port:'q'},read(comp.id,'d'));dffState.set(comp.id,{clk});return;}
  if(!k.fn)return;const ins:Record<string,Bit>={};for(const p of k.inputs)ins[p]=read(comp.id,p);
  const outs=k.fn(ins);for(const [p,v] of Object.entries(outs))schedule(t+k.delay,{c:comp.id,port:p},v);
 };
 // Sources: switches/buses default low; DFFs power up at 0; every gate is evaluated once at t=0.
 for(const comp of c.components){
  if(comp.type==='switch'||comp.type==='clock')schedule(0,{c:comp.id,port:'y'},values.get(`${comp.id}.y`)??0);
  if(comp.type==='bus-in')for(const p of BUS)schedule(0,{c:comp.id,port:p},values.get(`${comp.id}.${p}`)??0);
  if(comp.type==='dff')schedule(0,{c:comp.id,port:'q'},values.get(`${comp.id}.q`)??0);
 }
 for(const comp of c.components)if(KINDS[comp.type].fn)evaluate(comp,0);
 for(const s of stimuli)schedule(s.t,s.port,s.value);
 for(const comp of c.components)if(comp.type==='clock')for(let t=CLOCK_HALF_PERIOD,v:Bit=1;t<=until;t+=CLOCK_HALF_PERIOD,v=v?0:1)schedule(t,{c:comp.id,port:'y'},v);
 let oscillating=false;
 while(q.size){
  const e=q.pop()!;if(e.t>until)break;if(++events>max){oscillating=true;break;}
  const k=key(e.port);if(values.get(k)===e.value&&values.has(k))continue;
  values.set(k,e.value);lastChange=e.t;if(watch.has(k))waves.get(k)!.push([e.t,e.value]);
  for(const to of fanout.get(k)??[]){const comp=byId.get(to.c);if(comp)evaluate(comp,e.t);}
 }
 return {values,waves,lastChange,events,oscillating,read};
}
/** The output port driving an input port, if any ("id.port"). */
export const driverOf=(c:Circuit,comp:string,port:string)=>{const w=c.wires.find(x=>x.to.c===comp&&x.to.port===port);return w?key(w.from):null;};
export const portKey=key;
/** Reads a 4-bit bus display (bus-out) as a number, or null while any bit is X. */
export function busValue(r:SimResult,comp:string):number|null{let n=0;for(let i=0;i<4;i++){const v=r.read(comp,`b${i}`);if(v==='x')return null;n|=v<<i;}return n;}
