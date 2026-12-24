/**
 * A small compiler pipeline for straight-line integer code: recursive-descent parsing → tree → three-address code →
 * constant folding, value numbering, dead-code elimination → liveness and register allocation by graph colouring.
 */
export class CompileError extends Error {}
export type Ast={k:'num';n:number}|{k:'var';name:string}|{k:'bin';op:Op;l:Ast;r:Ast};
export type Op='+'|'-'|'*';
export interface Tok {text:string;pos:number}
export interface ParseStep {rule:'expr'|'term'|'factor';depth:number;/** Token about to be read. */at:number;event:'enter'|'consume'|'leave';text?:string}
export const scan=(src:string):Tok[]=>{const out:Tok[]=[],re=/\s*(\d+|[A-Za-z_]\w*|[-+*()=;])/y;let end=0;for(;;){re.lastIndex=end;const m=re.exec(src);if(!m)break;end=re.lastIndex;out.push({text:m[1],pos:end-m[1].length});}if(src.slice(end).trim())throw new CompileError(`character:${end}`);return out;};

/** expr → term {(+|−) term}, term → factor {* factor}, factor → number | name | ( expr ). `assoc: 'right'` is the tempting but wrong grammar expr → term [(+|−) expr]. */
export function parseTokens(t:readonly Tok[],assoc:'left'|'right'='left',from=0):{ast:Ast;next:number;steps:ParseStep[]}{
 let at=from,depth=0;const steps:ParseStep[]=[],note=(rule:ParseStep['rule'],event:ParseStep['event'],text?:string)=>{steps.push({rule,depth,at,event,...(text?{text}:{})});};
 const within=<T,>(rule:ParseStep['rule'],f:()=>T):T=>{note(rule,'enter');depth++;const x=f();depth--;note(rule,'leave');return x;};
 const take=(rule:ParseStep['rule'])=>{const x=t[at];note(rule,'consume',x.text);at++;return x.text;};
 const chain=(rule:'expr'|'term',ops:string,sub:()=>Ast,self:()=>Ast):Ast=>within(rule,()=>{let l=sub();while(t[at]&&ops.includes(t[at].text)){const op=take(rule) as Op;if(assoc==='right')return {k:'bin',op,l,r:self()};l={k:'bin',op,l,r:sub()};}return l;});
 const expr=():Ast=>chain('expr','+-',term,expr),term=():Ast=>chain('term','*',factor,term);
 const factor=():Ast=>within('factor',()=>{const x=t[at];if(!x)throw new CompileError('unexpected_end');if(x.text==='('){take('factor');const e=expr();if(t[at]?.text!==')')throw new CompileError(`expected_):${at}`);take('factor');return e;}
  if(/^\d/.test(x.text))return {k:'num',n:Number(take('factor'))};if(/^[A-Za-z_]/.test(x.text))return {k:'var',name:take('factor')};throw new CompileError(`unexpected:${x.text}`);});
 return {ast:expr(),next:at,steps};
}
export function parseExpr(src:string,assoc:'left'|'right'='left'){const t=scan(src),r=parseTokens(t,assoc);if(r.next!==t.length)throw new CompileError(`unexpected:${t[r.next].text}`);return {...r,tokens:t};}
/** Integers have no −0, so a product is normalised. */
export const apply=(op:Op,a:number,b:number)=>op==='+'?a+b:op==='-'?a-b:a*b+0;
export const evaluate=(e:Ast,env:Readonly<Record<string,number>>={}):number=>{if(e.k==='num')return e.n;if(e.k==='var'){if(!Object.hasOwn(env,e.name))throw new CompileError(`unbound:${e.name}`);return env[e.name];}return apply(e.op,evaluate(e.l,env),evaluate(e.r,env));};
export const show=(e:Ast):string=>e.k==='num'?String(e.n):e.k==='var'?e.name:`(${show(e.l)} ${e.op} ${show(e.r)})`;

export type Arg=string|number;
export interface Instr {dst:string;op:Op|'copy';a:Arg;b?:Arg}
export const showInstr=(i:Instr)=>i.op==='copy'?`${i.dst} = ${i.a}`:`${i.dst} = ${i.a} ${i.op} ${i.b}`;
/** Lowers `x = e; y = e; …` to three-address code with fresh temporaries t1, t2, … */
export function lower(src:string):Instr[]{
 const t=scan(src),out:Instr[]=[];let at=0,n=0;
 const go=(e:Ast):Arg=>{if(e.k==='num')return e.n;if(e.k==='var')return e.name;const a=go(e.l),b=go(e.r),dst=`t${++n}`;out.push({dst,op:e.op,a,b});return dst;};
 while(at<t.length){const name=t[at].text;if(!/^[A-Za-z_]/.test(name)||t[at+1]?.text!=='=')throw new CompileError(`statement:${at}`);const p=parseTokens(t,'left',at+2);if(p.ast.k==='bin'){const a=go(p.ast.l),b=go(p.ast.r);out.push({dst:name,op:p.ast.op,a,b});}else out.push({dst:name,op:'copy',a:go(p.ast)});at=p.next;if(t[at]){if(t[at].text!==';')throw new CompileError(`expected_;:${at}`);at++;}}
 return out;
}
export function execute(code:readonly Instr[],inputs:Readonly<Record<string,number>>={}){const env:Record<string,number>={...inputs},val=(x:Arg)=>{if(typeof x==='number')return x;if(!Object.hasOwn(env,x))throw new CompileError(`unbound:${x}`);return env[x];};for(const i of code)env[i.dst]=i.op==='copy'?val(i.a):apply(i.op,val(i.a),val(i.b!));return env;}

/** What a pass did to each input instruction. `after: null` means it was removed. */
export interface PassNote {before:Instr;after:Instr|null;why:'kept'|'folded'|'propagated'|'reused'|'dead'}
export interface PassResult {code:Instr[];notes:PassNote[]}
const same=(x:Instr,y:Instr)=>showInstr(x)===showInstr(y);
const result=(notes:PassNote[]):PassResult=>({notes,code:notes.flatMap(n=>n.after??[])});
/** Constant propagation and folding, plus x+0, x−0, x*1, x*0. */
export function foldConstants(code:readonly Instr[]):PassResult{
 const known=new Map<string,number>(),val=(x:Arg):Arg=>typeof x==='string'&&known.has(x)?known.get(x)!:x;
 return result(code.map(before=>{const a=val(before.a),b=before.b===undefined?undefined:val(before.b);let after:Instr={...before,a,...(b===undefined?{}:{b})},folded=false;
  const copy=(v:Arg)=>{after={dst:before.dst,op:'copy',a:v};folded=true;};
  if(after.op!=='copy'){if(typeof a==='number'&&typeof b==='number')copy(apply(after.op,a,b));else if(after.op==='*'&&(a===0||b===0))copy(0);else if(b===0||after.op==='*'&&b===1)copy(a);else if(after.op==='+'&&a===0||after.op==='*'&&a===1)copy(b!);}
  if(after.op==='copy'&&typeof after.a==='number')known.set(before.dst,after.a);else known.delete(before.dst);
  return {before,after,why:folded?'folded':same(before,after)?'kept':'propagated'};}));
}
/** Local value numbering: a value already in some variable is copied, not computed again. + and * are treated as commutative. */
export function valueNumber(code:readonly Instr[]):PassResult{
 let n=0;const num=new Map<string,number>(),table=new Map<string,number>();
 const vn=(x:Arg)=>{const k=typeof x==='number'?`#${x}`:x;if(!num.has(k))num.set(k,++n);return num.get(k)!;},holder=(v:number)=>[...num].find(([k,x])=>x===v&&!k.startsWith('#'))?.[0];
 return result(code.map(before=>{
  if(before.op==='copy'){const v=vn(before.a);num.set(before.dst,v);return {before,after:before,why:'kept'};}
  let [x,y]=[vn(before.a),vn(before.b!)];if(before.op!=='-'&&x>y)[x,y]=[y,x];const key=`${x}${before.op}${y}`,old=table.get(key),from=old===undefined?undefined:holder(old);
  const v=from?old!:++n;table.set(key,v);num.set(before.dst,v);return from?{before,after:{dst:before.dst,op:'copy',a:from},why:'reused'}:{before,after:before,why:'kept'};}));
}
/** Uses of a copied variable read the original instead, while neither has changed. */
export function propagateCopies(code:readonly Instr[]):PassResult{
 const of=new Map<string,Arg>(),val=(x:Arg):Arg=>typeof x==='string'?of.get(x)??x:x;
 return result(code.map(before=>{const after:Instr={...before,a:val(before.a),...(before.b===undefined?{}:{b:val(before.b)})};of.delete(before.dst);for(const [k,v] of of)if(v===before.dst)of.delete(k);if(after.op==='copy'&&after.a!==before.dst)of.set(before.dst,after.a);return {before,after,why:same(before,after)?'kept':'propagated'};}));
}
/** Variables that are still needed just after each instruction. */
export function liveAfter(code:readonly Instr[],out:readonly string[]):string[][]{let live=new Set(out);const res:string[][]=[];for(let i=code.length-1;i>=0;i--){res[i]=[...live].sort();live.delete(code[i].dst);live=new Set(live);for(const x of [code[i].a,code[i].b])if(typeof x==='string')live.add(x);}return res;}
export function removeDead(code:readonly Instr[],out:readonly string[]):PassResult{
 let live=new Set(out);const notes:PassNote[]=[];
 for(let i=code.length-1;i>=0;i--){const c=code[i];if(!live.has(c.dst)){notes.unshift({before:c,after:null,why:'dead'});continue;}live=new Set(live);live.delete(c.dst);for(const x of [c.a,c.b])if(typeof x==='string')live.add(x);notes.unshift({before:c,after:c,why:'kept'});}
 return result(notes);
}

export interface Interference {nodes:string[];edges:[string,string][]}
/** Two variables interfere when one is written while the other is still needed. */
export function interference(code:readonly Instr[],out:readonly string[]):Interference{
 const live=liveAfter(code,out),nodes=[...new Set(code.flatMap(i=>[i.a,i.b,i.dst].filter((x):x is string=>typeof x==='string')))].sort(),seen=new Set<string>();
 const link=(a:string,b:string)=>{if(a!==b)seen.add(a<b?`${a} ${b}`:`${b} ${a}`);};
 code.forEach((c,i)=>live[i].forEach(v=>link(c.dst,v)));
 // Inputs all arrive together, so those needed at the start interfere with each other.
 const first=new Set(out);for(let i=code.length-1;i>=0;i--){first.delete(code[i].dst);for(const x of [code[i].a,code[i].b])if(typeof x==='string')first.add(x);}for(const a of first)for(const b of first)link(a,b);
 return {nodes,edges:[...seen].sort().map(e=>e.split(' ') as [string,string])};
}
export interface ColourStep {action:'simplify'|'spill'|'colour'|'memory';node:string;colour?:number;degree?:number}
/** Chaitin–Briggs: remove nodes with fewer than k neighbours, then colour in reverse. A node that finds no free colour lives in memory. */
export function colour(g:Interference,k:number):{colours:Record<string,number|null>;steps:ColourStep[]}{
 const near=(n:string)=>g.edges.flatMap(([a,b])=>a===n?b:b===n?a:[]),left=new Set(g.nodes),stack:string[]=[],steps:ColourStep[]=[],deg=(n:string)=>near(n).filter(x=>left.has(x)).length;
 while(left.size){const easy=[...left].find(n=>deg(n)<k),node=easy??[...left].reduce((a,b)=>deg(b)>deg(a)?b:a);steps.push({action:easy?'simplify':'spill',node,degree:deg(node)});left.delete(node);stack.push(node);}
 const colours:Record<string,number|null>={};
 while(stack.length){const node=stack.pop()!,used=new Set(near(node).map(x=>colours[x])),c=Array.from({length:k},(_,i)=>i).find(i=>!used.has(i));colours[node]=c??null;steps.push(c===undefined?{action:'memory',node}:{action:'colour',node,colour:c});}
 return {colours,steps};
}
