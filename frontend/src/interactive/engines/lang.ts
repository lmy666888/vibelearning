/**
 * Teaching language: a tiny expression language with let, lambdas, calls, objects, classes,
 * single inheritance and field assignment. Deterministic and side-effect free outside its heap.
 *
 *   program := class* expr
 *   class   := 'class' Name ('extends' Name)? '{' ('field' x ';' | 'method' m '(' params ')' '=' expr ';')* '}'
 *   expr    := assign (';' assign)*
 *   assign  := 'let' x '=' assign 'in' expr | 'fun' '(' params ')' '=>' assign
 *            | 'if' expr 'then' assign 'else' assign | postfix '.' f ':=' assign | compare
 *   compare := sum (('<' | '==') sum)?     sum := term (('+'|'-') term)*     term := postfix ('*' postfix)*
 *   postfix := primary ('(' args ')' | '.' f | '.' m '(' args ')')*
 *   primary := number | x | 'null' | 'this' | '(' expr ')' | '{' (f ':' assign),* '}' | 'new' Name '(' args ')' | 'gc' '(' ')'
 */
export type Span=[number,number];
export type Expr=
 |{k:'num';n:number;span:Span}|{k:'null';span:Span}|{k:'var';name:string;span:Span}|{k:'this';span:Span}
 |{k:'bin';op:'+'|'-'|'*'|'<'|'==';l:Expr;r:Expr;span:Span}|{k:'if';c:Expr;t:Expr;e:Expr;span:Span}
 |{k:'let';name:string;value:Expr;body:Expr;span:Span}|{k:'fun';params:string[];body:Expr;span:Span}
 |{k:'call';fn:Expr;args:Expr[];span:Span}|{k:'obj';fields:[string,Expr][];span:Span}
 |{k:'get';obj:Expr;field:string;span:Span}|{k:'set';obj:Expr;field:string;value:Expr;span:Span}
 |{k:'new';cls:string;args:Expr[];span:Span}|{k:'mcall';obj:Expr;method:string;args:Expr[];span:Span}
 |{k:'seq';first:Expr;rest:Expr;span:Span}|{k:'gc';span:Span};
export interface MethodDecl {name:string;params:string[];body:Expr;span:Span}
export interface ClassDecl {name:string;parent:string|null;fields:string[];methods:MethodDecl[];span:Span}
export interface Program {source:string;classes:ClassDecl[];body:Expr}

export class LangError extends Error {constructor(message:string,readonly span:Span){super(message);}}
const KEYWORDS=new Set(['let','in','fun','if','then','else','class','extends','field','method','new','this','null','gc']);
interface Token {t:'num'|'id'|'kw'|'sym'|'eof';v:string;span:Span}

export function tokenize(src:string):Token[]{
 if(src.length>4000)throw new LangError('program_too_long',[0,0]);
 const out:Token[]=[];let i=0;
 while(i<src.length){
  const c=src[i];
  if(/\s/.test(c)){i++;continue;}
  if(c==='/'&&src[i+1]==='/'){while(i<src.length&&src[i]!=='\n')i++;continue;}
  const start=i;
  if(/[0-9]/.test(c)){while(/[0-9]/.test(src[i]??''))i++;out.push({t:'num',v:src.slice(start,i),span:[start,i]});continue;}
  if(/[A-Za-z_]/.test(c)){while(/[A-Za-z0-9_]/.test(src[i]??''))i++;const v=src.slice(start,i);out.push({t:KEYWORDS.has(v)?'kw':'id',v,span:[start,i]});continue;}
  const two=src.slice(i,i+2);
  if([':=','=>','=='].includes(two)){out.push({t:'sym',v:two,span:[i,i+2]});i+=2;continue;}
  if('(){},.;:=+-*<'.includes(c)){out.push({t:'sym',v:c,span:[i,i+1]});i++;continue;}
  throw new LangError(`unexpected_character:${c}`,[i,i+1]);
 }
 out.push({t:'eof',v:'',span:[src.length,src.length]});
 return out;
}

export function parse(source:string):Program{
 const toks=tokenize(source);let p=0;
 const peek=()=>toks[p],next=()=>toks[p++];
 const is=(v:string)=>peek().v===v&&(peek().t==='sym'||peek().t==='kw');
 const expect=(v:string)=>{if(!is(v))throw new LangError(`expected:${v}`,peek().span);return next();};
 const ident=()=>{const t=next();if(t.t!=='id')throw new LangError('expected:identifier',t.span);return t;};
 const sp=(a:number,b:{span:Span}|Token):Span=>[a,b.span[1]];
 const list=<T>(close:string,item:()=>T)=>{const xs:T[]=[];if(!is(close)){do xs.push(item());while(is(',')&&next());}expect(close);return xs;};

 function program():Program{
  const classes:ClassDecl[]=[];
  while(is('class'))classes.push(classDecl());
  const body=expr();if(peek().t!=='eof')throw new LangError('expected:end',peek().span);
  return {source,classes,body};
 }
 function classDecl():ClassDecl{
  const start=next().span[0],name=ident().v;let parent:string|null=null;
  if(is('extends')){next();parent=ident().v;}
  expect('{');const fields:string[]=[],methods:MethodDecl[]=[];
  while(!is('}')){
   if(is('field')){next();fields.push(ident().v);expect(';');continue;}
   const m=expect('method').span[0],mname=ident().v;expect('(');const params=list(')',()=>ident().v);expect('=');const body=expr();
   methods.push({name:mname,params,body,span:[m,body.span[1]]});expect(';');
  }
  const end=expect('}');return {name,parent,fields,methods,span:[start,end.span[1]]};
 }
 function expr():Expr{
  const first=assign();
  if(is(';')&&!memberEnd()){next();const rest=expr();return {k:'seq',first,rest,span:[first.span[0],rest.span[1]]};}
  return first;
 }
 /** In a class body `;` terminates a member: it is not a sequence when `method`, `field` or `}` follows. */
 function memberEnd(){const n=toks[p+1];return n.t==='eof'||(n.t==='kw'&&(n.v==='method'||n.v==='field'))||(n.t==='sym'&&n.v==='}');}
 function assign():Expr{
  const t=peek();
  if(is('let')){next();const name=ident().v;expect('=');const value=assign();expect('in');const body=expr();return {k:'let',name,value,body,span:sp(t.span[0],body)};}
  if(is('fun')){next();expect('(');const params=list(')',()=>ident().v);expect('=>');const body=assign();return {k:'fun',params,body,span:sp(t.span[0],body)};}
  if(is('if')){next();const c=expr();expect('then');const th=assign();expect('else');const el=assign();return {k:'if',c,t:th,e:el,span:sp(t.span[0],el)};}
  const left=compare();
  if(is(':=')){next();if(left.k!=='get')throw new LangError('assign_to_field_only',left.span);const value=assign();return {k:'set',obj:left.obj,field:left.field,value,span:[left.span[0],value.span[1]]};}
  return left;
 }
 function compare():Expr{const l=sum();if(is('<')||is('==')){const op=next().v as '<'|'==';const r=sum();return {k:'bin',op,l,r,span:[l.span[0],r.span[1]]};}return l;}
 function sum():Expr{let l=term();while(is('+')||is('-')){const op=next().v as '+'|'-';const r=term();l={k:'bin',op,l,r,span:[l.span[0],r.span[1]]};}return l;}
 function term():Expr{let l=postfix();while(is('*')){next();const r=postfix();l={k:'bin',op:'*',l,r,span:[l.span[0],r.span[1]]};}return l;}
 function postfix():Expr{
  let e=primary();
  for(;;){
   if(is('(')){next();const args=list(')',assign);e={k:'call',fn:e,args,span:[e.span[0],toks[p-1].span[1]]};continue;}
   if(is('.')){next();const f=ident();if(is('(')){next();const args=list(')',assign);e={k:'mcall',obj:e,method:f.v,args,span:[e.span[0],toks[p-1].span[1]]};}else e={k:'get',obj:e,field:f.v,span:[e.span[0],f.span[1]]};continue;}
   return e;
  }
 }
 function primary():Expr{
  const t=next();
  if(t.t==='num'){const n=Number(t.v);if(!Number.isSafeInteger(n))throw new LangError('number_too_large',t.span);return {k:'num',n,span:t.span};}
  if(t.t==='id')return {k:'var',name:t.v,span:t.span};
  if(t.v==='null'&&t.t==='kw')return {k:'null',span:t.span};
  if(t.v==='this'&&t.t==='kw')return {k:'this',span:t.span};
  if(t.v==='gc'&&t.t==='kw'){expect('(');const end=expect(')');return {k:'gc',span:[t.span[0],end.span[1]]};}
  if(t.v==='('&&t.t==='sym'){const e=expr();expect(')');return e;}
  if(t.v==='{'&&t.t==='sym'){const fields=list('}',()=>{const f=ident().v;expect(':');return [f,assign()] as [string,Expr];});return {k:'obj',fields,span:[t.span[0],toks[p-1].span[1]]};}
  if(t.v==='new'&&t.t==='kw'){const cls=ident().v;expect('(');const args=list(')',assign);return {k:'new',cls,args,span:[t.span[0],toks[p-1].span[1]]};}
  throw new LangError(`unexpected:${t.v||'end'}`,t.span);
 }
 return program();
}
