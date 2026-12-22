import {parseSync} from 'vite';

/** Checks on the lesson's source text. Used by the scripts and their tests, never by the app. */
type Node={type:string;[k:string]:unknown};
const isNode=(v:unknown):v is Node=>!!v&&typeof v==='object'&&typeof (v as Node).type==='string';
const children=(n:Node):Node[]=>Object.values(n).flatMap(v=>Array.isArray(v)?v.filter(isNode):isNode(v)?[v]:[]);
const walk=(n:Node,visit:(n:Node)=>void)=>{visit(n);children(n).forEach(c=>walk(c,visit));};
const keyName=(n:Node)=>{const k=n.key as Node;return k.type==='Identifier'?k.name:k.value;};

/** Names an expression reads: not property names, not object keys, not types. */
function reads(n:Node,out=new Set<string>()):Set<string>{
 if(n.type==='Identifier')out.add(n.name as string);
 else if(n.type==='MemberExpression'){reads(n.object as Node,out);if(n.computed)reads(n.property as Node,out);}
 else if(n.type==='Property'){if(n.computed)reads(n.key as Node,out);reads(n.value as Node,out);}
 else if(!/^TS(Type|Interface)/.test(n.type))children(n).forEach(c=>reads(c,out));
 return out;
}
const bound=(p:Node,out:string[]=[]):string[]=>{
 if(p.type==='Identifier')out.push(p.name as string);
 else if(p.type==='ObjectPattern')(p.properties as Node[]).forEach(x=>bound((x.type==='RestElement'?x.argument:x.value) as Node,out));
 else if(p.type==='ArrayPattern')(p.elements as (Node|null)[]).forEach(x=>x&&bound(x,out));
 else if(p.type==='AssignmentPattern')bound(p.left as Node,out);
 else if(p.type==='RestElement')bound(p.argument as Node,out);
 return out;};

const isTable=(n:Node):boolean=>n.type==='TSAsExpression'||n.type==='TSSatisfiesExpression'?isTable(n.expression as Node):n.type==='ArrayExpression'&&(n.elements as (Node|null)[]).length>1&&(n.elements as (Node|null)[]).every(e=>e?.type==='ObjectExpression');

/** Imports that count as a source of computed answers. */
export const isEngineImport=(from:string)=>/(^|\/)engines?\//.test(from);

/**
 * Every question's `answer` must be computed: following the names it uses through the file has to reach
 * something imported from an engine. A typed-in answer, or one that only passes through `ensureChoice`, is reported.
 * `allowData` (humanities only) also accepts a lookup in a table the lesson declares, because no formula gives such answers.
 */
export function answerProblems(code:string,{file='lesson.tsx',allowData=false}:{file?:string;allowData?:boolean}={}):string[]{
 const parsed=parseSync(file,code);if(parsed.errors.length)return [`does not parse: ${parsed.errors[0].message}`];
 const program=parsed.program as unknown as Node,engine=new Set<string>(),uses=new Map<string,Set<string>>();
 for(const raw of program.body as Node[]){
  const s=(raw.type==='ExportNamedDeclaration'&&isNode(raw.declaration)?raw.declaration:raw) as Node;
  if(s.type==='ImportDeclaration'){if(s.importKind!=='type'&&isEngineImport((s.source as Node).value as string))for(const x of s.specifiers as Node[])if(x.importKind!=='type')engine.add((x.local as Node).name as string);}
  else if(s.type==='VariableDeclaration'){for(const d of s.declarations as Node[])if(d.init){for(const n of bound(d.id as Node))uses.set(n,reads(d.init as Node));if(allowData&&(d.id as Node).type==='Identifier'&&isTable(d.init as Node))engine.add((d.id as Node).name as string);}}
  else if(s.type==='FunctionDeclaration')uses.set((s.id as Node).name as string,reads(s.body as Node));
 }
 const computed=(names:Iterable<string>,seen=new Set<string>()):boolean=>{for(const n of names){if(engine.has(n))return true;if(seen.has(n))continue;seen.add(n);const u=uses.get(n);if(u&&computed(u,seen))return true;}return false;};
 const out:string[]=[];let found=0;
 walk(program,n=>{if(n.type!=='Property'||keyName(n)!=='question')return;
  walk(n.value as Node,m=>{if(m.type!=='Property'||keyName(m)!=='answer')return;found++;
   let v=m.value as Node;if(v.type==='CallExpression'&&(v.callee as Node).name==='ensureChoice')v=(v.arguments as Node[])[0];
   if(!computed(reads(v)))out.push(`line ${code.slice(0,m.start as number).split('\n').length}: the answer is not computed by an engine`);});});
 if(!found)out.push('no question answer found; write questions inline as {question:{…,answer:ensureChoice(…)}}');
 return out;
}

/** `'some-id':()=>import('./file')` entries of a loader table. */
export function loaderFiles(source:string):Record<string,string>{return Object.fromEntries([...source.matchAll(/'([a-z0-9-]+)':\(\)=>import\('([^']+)'\)/g)].map(m=>[m[1],m[2]]));}
