import {LangError,parse,type ClassDecl,type Expr,type MethodDecl,type Program,type Span} from './lang';

/** How arguments of functions and methods are passed. Constructors always evaluate eagerly. */
export type Strategy='value'|'name'|'need';
export type Value={t:'num';n:number}|{t:'null'}|{t:'ref';id:number};
export type Cell={kind:'value';v:Value}|{kind:'thunk';id:number};
interface Env {name:string;cell:Cell;next:Env|null}

export type ObjectKind='object'|'closure'|'thunk';
export interface HeapObject {
 id:number;kind:ObjectKind;label:string;cls:string|null;fields:[string,Cell][];
 /** Frame that allocated it, and whether that frame has returned (the object then "escaped" if still referenced). */
 allocFrame:number;allocStep:number;
 thunk?:{source:string;evaluations:number;hits:number;cached:Value|null};
}
export interface FrameView {id:number;name:string;vars:{name:string;cell:Cell}[]}
export interface Snapshot {frames:FrameView[];heap:HeapObject[];popped:number[]}
export type StepKind='call'|'return'|'arg'|'force'|'hit'|'alloc'|'bind'|'set'|'lookup'|'eval'|'gc'|'result';
export interface TraceStep {i:number;kind:StepKind;span:Span;label:string;value?:string;snapshot:Snapshot}
export interface DispatchStep {receiver:string;method:string;checked:string[];found:string|null;span:Span}
export interface RunResult {
 program:Program;strategy:Strategy;value:Value;display:string;steps:TraceStep[];checkpoints:TraceStep[];dispatches:DispatchStep[];
 stats:{argEvaluations:number;byParam:Record<string,number>;thunksCreated:number;thunkHits:number;calls:number;allocations:number;maxDepth:number};
}
export interface RunOptions {strategy?:Strategy;maxSteps?:number;maxDepth?:number}

const freeVars=(e:Expr,bound:Set<string>,out:Set<string>)=>{
 const walk=(x:Expr,b:Set<string>):void=>{
  switch(x.k){
   case 'var':if(!b.has(x.name))out.add(x.name);return;
   case 'this':if(!b.has('this'))out.add('this');return;
   case 'num':case 'null':case 'gc':return;
   case 'bin':walk(x.l,b);walk(x.r,b);return;
   case 'if':walk(x.c,b);walk(x.t,b);walk(x.e,b);return;
   case 'let':walk(x.value,b);walk(x.body,new Set([...b,x.name]));return;
   case 'fun':walk(x.body,new Set([...b,...x.params]));return;
   case 'call':walk(x.fn,b);x.args.forEach(a=>walk(a,b));return;
   case 'obj':x.fields.forEach(([,v])=>walk(v,b));return;
   case 'get':walk(x.obj,b);return;
   case 'set':walk(x.obj,b);walk(x.value,b);return;
   case 'new':x.args.forEach(a=>walk(a,b));return;
   case 'mcall':walk(x.obj,b);x.args.forEach(a=>walk(a,b));return;
   case 'seq':walk(x.first,b);walk(x.rest,b);return;
  }
 };
 walk(e,bound);return out;
};
const lookupEnv=(env:Env|null,name:string)=>{for(let e=env;e;e=e.next)if(e.name===name)return e.cell;return null;};

/** Class chain from the receiver's class upward, as a method lookup walks it. */
export function classChain(classes:Map<string,ClassDecl>,name:string){const out:ClassDecl[]=[];const seen=new Set<string>();for(let c=classes.get(name);c;c=c.parent?classes.get(c.parent):undefined){if(seen.has(c.name))throw new LangError('cyclic_inheritance',c.span);seen.add(c.name);out.push(c);}return out;}
export function lookupMethod(classes:Map<string,ClassDecl>,cls:string,method:string){
 const checked:string[]=[];for(const c of classChain(classes,cls)){checked.push(c.name);const m=c.methods.find(x=>x.name===method);if(m)return {checked,found:c.name,method:m};}
 return {checked,found:null as string|null,method:null as MethodDecl|null};
}
/** Virtual method table: every callable method of a class and the class whose body runs. Base slots first. */
export function vtable(classes:Map<string,ClassDecl>,cls:string){
 const chain=classChain(classes,cls).reverse(),slots:{method:string;impl:string;overrides:string|null}[]=[];
 for(const c of chain)for(const m of c.methods){const at=slots.findIndex(s=>s.method===m.name);if(at>=0)slots[at]={method:m.name,impl:c.name,overrides:slots[at].impl};else slots.push({method:m.name,impl:c.name,overrides:null});}
 return slots;
}

export function run(source:string|Program,options:RunOptions={}):RunResult{
 const program=typeof source==='string'?parse(source):source,strategy=options.strategy??'value',maxSteps=options.maxSteps??2000,maxDepth=options.maxDepth??120;
 const classes=new Map<string,ClassDecl>();
 for(const c of program.classes){if(classes.has(c.name))throw new LangError(`duplicate_class:${c.name}`,c.span);classes.set(c.name,c);}
 for(const c of program.classes){if(c.parent&&!classes.has(c.parent))throw new LangError(`unknown_class:${c.parent}`,c.span);classChain(classes,c.name);}
 const heap=new Map<number,HeapObject>(),frames:{id:number;name:string;vars:{name:string;cell:Cell}[]}[]=[],popped:number[]=[];
 const steps:TraceStep[]=[],checkpoints:TraceStep[]=[],dispatches:DispatchStep[]=[];
 const stats:RunResult['stats']={argEvaluations:0,byParam:{},thunksCreated:0,thunkHits:0,calls:0,allocations:0,maxDepth:1};
 let nextId=1,nextFrame=1;const src=program.source;
 const text=(s:Span)=>src.slice(s[0],s[1]);
 const show=(v:Value)=>v.t==='num'?String(v.n):v.t==='null'?'null':`#${v.id}`;
 const snapshot=():Snapshot=>({frames:frames.map(f=>({id:f.id,name:f.name,vars:f.vars.map(v=>({name:v.name,cell:structuredClone(v.cell)}))})),heap:[...heap.values()].map(o=>structuredClone(o)),popped:[...popped]});
 function record(kind:StepKind,span:Span,label:string,value?:Value){
  if(steps.length>=maxSteps)throw new LangError('step_limit',span);
  const step:TraceStep={i:steps.length,kind,span,label,value:value&&show(value),snapshot:snapshot()};steps.push(step);return step;
 }
 const frame=()=>frames[frames.length-1];
 function alloc(kind:ObjectKind,label:string,cls:string|null,fields:[string,Cell][],span:Span,thunk?:HeapObject['thunk']){
  const o:HeapObject={id:nextId++,kind,label,cls,fields,allocFrame:frame().id,allocStep:steps.length,thunk};heap.set(o.id,o);
  if(kind==='thunk')stats.thunksCreated++;else stats.allocations++;
  record('alloc',span,`allocate ${label} #${o.id}`,{t:'ref',id:o.id});return o;
 }
 const capture=(e:Expr,bound:string[],env:Env|null):[string,Cell][]=>[...freeVars(e,new Set(bound),new Set())].flatMap(n=>{const c=lookupEnv(env,n);return c?[[n,c] as [string,Cell]]:[];});
 const closures=new Map<number,{params:string[];body:Expr;env:Env|null;name:string}>(),thunks=new Map<number,{expr:Expr;env:Env|null;key:string}>();
 const truthy=(v:Value)=>v.t==='num'?v.n!==0:v.t==='ref';
 const object=(v:Value,span:Span)=>{if(v.t!=='ref')throw new LangError('not_an_object',span);const o=heap.get(v.id)!;if(o.kind!=='object')throw new LangError('not_an_object',span);return o;};

 function force(cell:Cell,name:string,span:Span):Value{
  if(cell.kind==='value')return cell.v;
  const o=heap.get(cell.id)!,t=thunks.get(cell.id)!;
  if(strategy==='need'&&o.thunk!.cached){o.thunk!.hits++;stats.thunkHits++;record('hit',span,`${name}: reuse cached value`,o.thunk!.cached);return o.thunk!.cached;}
  record('force',span,`${name}: evaluate ${o.thunk!.source}`);
  const v=evaluate(t.expr,t.env);o.thunk!.evaluations++;stats.argEvaluations++;stats.byParam[t.key]=(stats.byParam[t.key]??0)+1;
  if(strategy==='need')o.thunk!.cached=v;
  record('eval',t.expr.span,`${name} = ${show(v)}`,v);return v;
 }
 function bindArgs(params:string[],args:Expr[],env:Env|null,owner:string,span:Span):{name:string;cell:Cell}[]{
  return params.map((p,i)=>{
   const a=args[i];if(!a)return {name:p,cell:{kind:'value',v:{t:'null'}}};
   const key=`${owner}.${p}`;
   if(strategy==='value'){const v=evaluate(a,env);stats.argEvaluations++;stats.byParam[key]=(stats.byParam[key]??0)+1;record('arg',a.span,`${p} = ${show(v)}`,v);return {name:p,cell:{kind:'value',v}};}
   const o=alloc('thunk',`thunk ${text(a.span)}`,null,capture(a,[],env),a.span,{source:text(a.span),evaluations:0,hits:0,cached:null});
   thunks.set(o.id,{expr:a,env,key});stats.byParam[key]??=0;return {name:p,cell:{kind:'thunk',id:o.id}};
  });
 }
 function invoke(name:string,params:string[],body:Expr,closureEnv:Env|null,args:Expr[],argEnv:Env|null,span:Span,self:Value|null){
  if(args.length!==params.length)throw new LangError(`arity:${name}`,span);
  const bound=bindArgs(params,args,argEnv,name,span);
  if(frames.length>=maxDepth)throw new LangError('stack_overflow',span);
  let env=closureEnv;if(self)env={name:'this',cell:{kind:'value',v:self},next:env};
  for(const b of bound)env={name:b.name,cell:b.cell,next:env};
  const f={id:nextFrame++,name,vars:[...(self?[{name:'this',cell:{kind:'value',v:self} as Cell}]:[]),...bound]};frames.push(f);stats.calls++;stats.maxDepth=Math.max(stats.maxDepth,frames.length);
  record('call',span,`call ${name}(${params.join(', ')})`);
  const v=evaluate(body,env);
  frames.pop();popped.push(f.id);record('return',span,`${name} returns ${show(v)}`,v);return v;
 }
 function evaluate(e:Expr,env:Env|null):Value{
  switch(e.k){
   case 'num':return {t:'num',n:e.n};
   case 'null':return {t:'null'};
   case 'var':case 'this':{const name=e.k==='this'?'this':e.name,cell=lookupEnv(env,name);if(!cell)throw new LangError(`unbound:${name}`,e.span);return force(cell,name,e.span);}
   case 'bin':{
    const l=evaluate(e.l,env),r=evaluate(e.r,env);let v:Value;
    if(e.op==='=='){v={t:'num',n:show(l)===show(r)?1:0};}
    else{if(l.t!=='num'||r.t!=='num')throw new LangError('arithmetic_on_non_number',e.span);const n=e.op==='+'?l.n+r.n:e.op==='-'?l.n-r.n:e.op==='*'?l.n*r.n:l.n<r.n?1:0;if(!Number.isSafeInteger(n))throw new LangError('number_too_large',e.span);v={t:'num',n};}
    record('eval',e.span,`${text(e.span)} = ${show(v)}`,v);return v;
   }
   case 'if':return evaluate(truthy(evaluate(e.c,env))?e.t:e.e,env);
   case 'let':{
    let v:Value;
    if(e.value.k==='fun'){const o=alloc('closure',`fun ${e.name}(${e.value.params.join(', ')})`,null,capture(e.value.body,[...e.value.params,e.name],env),e.value.span);const self:Env={name:e.name,cell:{kind:'value',v:{t:'ref',id:o.id}},next:env};
     closures.set(o.id,{params:e.value.params,body:e.value.body,env:self,name:e.name});v={t:'ref',id:o.id};
     frame().vars.push({name:e.name,cell:self.cell});record('bind',e.span,`${e.name} = closure #${o.id}`,v);
     const out=evaluate(e.body,self);frame().vars=frame().vars.filter(x=>x.cell!==self.cell);return out;}
    v=evaluate(e.value,env);const cell:Cell={kind:'value',v};frame().vars.push({name:e.name,cell});record('bind',e.span,`${e.name} = ${show(v)}`,v);
    const out=evaluate(e.body,{name:e.name,cell,next:env});frame().vars=frame().vars.filter(x=>x.cell!==cell);return out;
   }
   case 'fun':{const o=alloc('closure',`fun(${e.params.join(', ')})`,null,capture(e.body,e.params,env),e.span);closures.set(o.id,{params:e.params,body:e.body,env,name:'λ'});return {t:'ref',id:o.id};}
   case 'call':{
    const f=evaluate(e.fn,env);if(f.t!=='ref'||!closures.has(f.id))throw new LangError('not_a_function',e.fn.span);
    const c=closures.get(f.id)!;return invoke(c.name,c.params,c.body,c.env,e.args,env,e.span,null);
   }
   case 'obj':{const fields:[string,Cell][]=e.fields.map(([k,x])=>[k,{kind:'value',v:evaluate(x,env)}]);const o=alloc('object','object',null,fields,e.span);return {t:'ref',id:o.id};}
   case 'new':{
    const chain=classes.has(e.cls)?classChain(classes,e.cls).reverse():null;if(!chain)throw new LangError(`unknown_class:${e.cls}`,e.span);
    const names=chain.flatMap(c=>c.fields);if(e.args.length>names.length)throw new LangError(`arity:${e.cls}`,e.span);
    const vals=e.args.map(a=>evaluate(a,env));
    const o=alloc('object',e.cls,e.cls,names.map((n,i)=>[n,{kind:'value',v:vals[i]??{t:'null'}}]),e.span);return {t:'ref',id:o.id};
   }
   case 'get':{const o=object(evaluate(e.obj,env),e.obj.span),f=o.fields.find(x=>x[0]===e.field);if(!f)throw new LangError(`no_field:${e.field}`,e.span);const v=(f[1] as {kind:'value';v:Value}).v;record('eval',e.span,`${text(e.span)} = ${show(v)}`,v);return v;}
   case 'set':{const o=object(evaluate(e.obj,env),e.obj.span),v=evaluate(e.value,env),f=o.fields.find(x=>x[0]===e.field);if(!f)throw new LangError(`no_field:${e.field}`,e.span);f[1]={kind:'value',v};record('set',e.span,`#${o.id}.${e.field} := ${show(v)}`,v);return v;}
   case 'mcall':{
    const recv=evaluate(e.obj,env),o=object(recv,e.obj.span);if(!o.cls)throw new LangError('no_class',e.span);
    const r=lookupMethod(classes,o.cls,e.method);dispatches.push({receiver:o.cls,method:e.method,checked:r.checked,found:r.found,span:e.span});
    record('lookup',e.span,r.found?`${o.cls}.${e.method}: ${r.checked.join(' → ')} ✓ ${r.found}`:`${o.cls}.${e.method}: not found`);
    if(!r.method)throw new LangError(`no_method:${e.method}`,e.span);
    return invoke(`${r.found}.${e.method}`,r.method.params,r.method.body,null,e.args,env,e.span,recv);
   }
   case 'seq':evaluate(e.first,env);return evaluate(e.rest,env);
   case 'gc':{checkpoints.push(record('gc',e.span,'collector checkpoint'));return {t:'null'};}
  }
 }
 frames.push({id:nextFrame++,name:'main',vars:[]});
 const value=evaluate(program.body,null);
 record('result',program.body.span,`result ${show(value)}`,value);
 return {program,strategy,value,display:show(value),steps,checkpoints,dispatches,stats};
}
