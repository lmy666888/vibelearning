import {describe,expect,it} from 'vitest';
import {LangError,parse} from './lang';
import {lookupMethod,run,vtable,type Strategy} from './interp';
import {cut,escapedObjects,graphOf,markSweep,minorGC,refCountCollect,refCounts} from './gc';

const STRATEGIES:Strategy[]=['value','name','need'];
const SQUARE='let square = fun(x) => x * x in square(1 + 2)';
const UNUSED='let first = fun(a, b) => a in first(1, 2 * 3 * 4)';
const SHAPES=`class Shape { field name; method area() = 0; method describe() = this.area() + 1000; }
class Rect extends Shape { field w; field h; method area() = this.w * this.h; }
class Square extends Rect { }
let s = new Square(1, 3, 3) in s.describe()`;
const CYCLE=`class Node { field next; }
let a = new Node(null) in let b = new Node(a) in let c = new Node(null) in
a.next := b; gc()`;

describe('teaching language parser',()=>{
 it('respects precedence, keeps source spans and parses classes',()=>{
  const p=parse('1 + 2 * 3 < 10');expect(p.body.k).toBe('bin');
  const r=run('1 + 2 * 3');expect(r.display).toBe('7');
  const sq=parse(SQUARE);expect(SQUARE.slice(...(sq.body as {value:{span:[number,number]}}).value.span)).toBe('fun(x) => x * x');
  expect(parse(SHAPES).classes.map(c=>[c.name,c.parent,c.fields,c.methods.map(m=>m.name)])).toEqual([['Shape',null,['name'],['area','describe']],['Rect','Shape',['w','h'],['area']],['Square','Rect',[],[]]]);
 });
 it('reports errors with positions',()=>{
  expect(()=>parse('let x = in 1')).toThrow(LangError);
  try{run('let x = 1 in y');}catch(e){expect((e as LangError).message).toBe('unbound:y');expect((e as LangError).span).toEqual([13,14]);}
  expect(()=>run('let f = fun(n) => f(n) in f(1)')).toThrow(/stack_overflow/);
  expect(()=>parse('1 $ 2')).toThrow(/unexpected_character/);
 });
});

describe('evaluation strategies (known answers)',()=>{
 it('square(1 + 2): by value evaluates the argument once, by name twice, by need once then reuses it',()=>{
  const [v,n,d]=STRATEGIES.map(strategy=>run(SQUARE,{strategy}));
  expect([v.display,n.display,d.display]).toEqual(['9','9','9']);
  expect([v.stats.byParam['square.x'],n.stats.byParam['square.x'],d.stats.byParam['square.x']]).toEqual([1,2,1]);
  expect([v.stats.thunkHits,n.stats.thunkHits,d.stats.thunkHits]).toEqual([0,0,1]);
  expect([v.stats.thunksCreated,n.stats.thunksCreated,d.stats.thunksCreated]).toEqual([0,1,1]);
 });
 it('an unused argument is evaluated only by value',()=>{
  const r=Object.fromEntries(STRATEGIES.map(s=>[s,run(UNUSED,{strategy:s}).stats.byParam['first.b']]));
  expect(r).toEqual({value:1,name:0,need:0});
 });
 it('higher-order and recursive programs agree across strategies',()=>{
  for(const strategy of STRATEGIES){
   expect(run('let twice = fun(f, x) => f(f(x)) in let inc = fun(n) => n + 1 in twice(inc, 5)',{strategy}).display).toBe('7');
   const fact=run('let fact = fun(n) => if n < 2 then 1 else n * fact(n - 1) in fact(5)',{strategy});
   expect(fact.display).toBe('120');expect(fact.stats.maxDepth).toBe(6);
  }
  // by name, the parameter is re-evaluated at every use: the work grows, the answer does not
  const name=run('let fact = fun(n) => if n < 2 then 1 else n * fact(n - 1) in fact(5)',{strategy:'name'}).stats.argEvaluations;
  const need=run('let fact = fun(n) => if n < 2 then 1 else n * fact(n - 1) in fact(5)',{strategy:'need'}).stats.argEvaluations;
  expect(name).toBeGreaterThan(need);
 });
 it('is deterministic',()=>{expect(run(SHAPES,{strategy:'need'})).toEqual(run(SHAPES,{strategy:'need'}));});
});

describe('stack and heap trace',()=>{
 const program='class Node { field value; field next; }\nlet make = fun(v) => new Node(v, null) in\nlet a = make(1) in let b = make(2) in\na.next := b; gc()';
 it('pushes and pops frames, allocates objects on the heap, and shows that they escape their frame',()=>{
  const r=run(program);
  const calls=r.steps.filter(s=>s.kind==='call').map(s=>s.label),returns=r.steps.filter(s=>s.kind==='return').length;
  expect(calls).toEqual(['call make(v)','call make(v)']);expect(returns).toBe(2);
  const inside=r.steps.find(s=>s.kind==='alloc'&&s.label.startsWith('allocate Node'))!;
  expect(inside.snapshot.frames.map(f=>f.name)).toEqual(['main','make']);
  const at=r.checkpoints[0].snapshot;
  expect(at.frames.map(f=>f.name)).toEqual(['main']);
  expect(at.frames[0].vars.map(v=>v.name)).toEqual(['make','a','b']);
  const nodes=at.heap.filter(o=>o.cls==='Node').map(o=>o.id);
  expect(escapedObjects(at)).toEqual(nodes); // both Nodes outlived make()'s frame
  expect(at.heap.find(o=>o.id===nodes[0])!.fields.find(f=>f[0]==='next')![1]).toEqual({kind:'value',v:{t:'ref',id:nodes[1]}});
 });
});

describe('garbage collection on the interpreter heap',()=>{
 const at=run(CYCLE).checkpoints[0].snapshot,g=graphOf(at);
 const [a,b,c]=at.heap.map(o=>o.id);
 it('builds the reference graph with stack roots',()=>{
  expect(g.roots.map(r=>[r.name,r.to])).toEqual([['a',a],['b',b],['c',c]]);
  expect(g.edges).toEqual([{from:a,field:'next',to:b},{from:b,field:'next',to:a}]);
  expect(refCounts(g)).toEqual(new Map([[a,2],[b,2],[c,1]]));
 });
 it('mark–sweep marks depth-first from roots and sweeps what is unreachable',()=>{
  const dropped=cut(cut(g,{root:'a'}),{root:'b'});
  expect(markSweep(g)).toMatchObject({order:[a,b,c],swept:[]});
  expect(markSweep(dropped)).toMatchObject({order:[c],swept:[a,b]});
 });
 it('reference counting frees chains but leaks an unreachable cycle',()=>{
  const dropped=cut(cut(g,{root:'a'}),{root:'b'});
  expect(refCountCollect(dropped)).toMatchObject({freed:[],leaked:[a,b]});
  const broken=cut(dropped,{from:a,field:'next'}); // break the cycle by hand
  expect(refCountCollect(broken)).toMatchObject({freed:[b,a],leaked:[]});
 });
 it('a minor collection traces only young objects and uses the remembered set',()=>{
  const old=new Set([a]);
  const r=minorGC(cut(cut(g,{root:'b'}),{root:'c'}),old);
  expect(r.remembered).toEqual([{from:a,field:'next',to:b}]);
  expect(r.promoted).toEqual([b]);expect(r.collected).toEqual([c]);
  const floating=minorGC(cut(cut(cut(g,{root:'a'}),{root:'b'}),{root:'c'}),old);
  expect(floating.floating).toEqual([a]); // unreachable old object waits for a major collection
 });
});

describe('dynamic dispatch',()=>{
 it('looks methods up from the receiver class upward and runs the most derived override',()=>{
  const r=run(SHAPES);
  expect(r.display).toBe('1009');
  expect(r.dispatches.map(d=>[d.receiver,d.method,d.checked,d.found])).toEqual([['Square','describe',['Square','Rect','Shape'],'Shape'],['Square','area',['Square','Rect'],'Rect']]);
 });
 it('builds vtables with base slots first and records overrides',()=>{
  const classes=new Map(parse(SHAPES).classes.map(c=>[c.name,c]));
  expect(vtable(classes,'Square')).toEqual([{method:'area',impl:'Rect',overrides:'Shape'},{method:'describe',impl:'Shape',overrides:null}]);
  expect(lookupMethod(classes,'Shape','area').found).toBe('Shape');
  expect(()=>run(SHAPES.replace('s.describe()','s.perimeter()'))).toThrow(/no_method:perimeter/);
 });
});
