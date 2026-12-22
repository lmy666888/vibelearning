/**
 * Finite automata, regular expressions, a longest-match lexer and Turing machines. Pure and deterministic; traces are plain JSON.
 * An edge symbol is one character, or a class: `\d` a digit, `\a` a letter. `null` is an ε-move.
 */
export interface Nfa {states:string[];start:string;accept:string[];edges:{from:string;symbol:string|null;to:string}[]}
export interface Dfa {states:{id:string;set:string[]}[];start:string;accept:string[];delta:Record<string,Record<string,string>>}
export class AutomataError extends Error {}
const matches=(symbol:string,c:string)=>symbol==='\\d'?/^[0-9]$/.test(c):symbol==='\\a'?/^[A-Za-z]$/.test(c):symbol===c;

export function closure(n:Nfa,from:Iterable<string>):string[]{
 const seen=new Set(from),todo=[...seen];while(todo.length){const s=todo.pop()!;for(const e of n.edges)if(e.from===s&&e.symbol===null&&!seen.has(e.to)){seen.add(e.to);todo.push(e.to);}}
 return n.states.filter(s=>seen.has(s));
}
export const move=(n:Nfa,from:readonly string[],c:string)=>closure(n,n.edges.filter(e=>e.symbol!==null&&from.includes(e.from)&&matches(e.symbol,c)).map(e=>e.to));
/** The set of states the NFA can be in before each symbol and after the last. */
export function traceNfa(n:Nfa,word:string):string[][]{const out=[closure(n,[n.start])];for(const c of word)out.push(move(n,out.at(-1)!,c));return out;}
export const accepts=(n:Nfa,word:string)=>traceNfa(n,word).at(-1)!.some(s=>n.accept.includes(s));

/** Subset construction. Only reachable subsets are made; the empty set (a trap) is named ∅. */
export function determinize(n:Nfa,alphabet:readonly string[]):Dfa{
 const name=(s:readonly string[])=>s.length?`{${s.join(',')}}`:'∅',start=closure(n,[n.start]),states=[{id:name(start),set:start}],delta:Dfa['delta']={};
 for(let i=0;i<states.length;i++){if(states.length>4096)throw new AutomataError('too_many_states');const s=states[i];delta[s.id]={};
  for(const c of alphabet){const to=move(n,s.set,c),id=name(to);delta[s.id][c]=id;if(!states.some(x=>x.id===id))states.push({id,set:to});}}
 return {states,start:states[0].id,accept:states.filter(s=>s.set.some(x=>n.accept.includes(x))).map(s=>s.id),delta};
}
export function runDfa(d:Dfa,word:string):string[]{const out=[d.start];for(const c of word){const to=d.delta[out.at(-1)!]?.[c];if(to===undefined)throw new AutomataError(`symbol:${c}`);out.push(to);}return out;}
/** Number of states of the smallest equivalent DFA (Moore's partition refinement). */
export function minimalSize(d:Dfa):number{
 let cls=new Map(d.states.map(s=>[s.id,d.accept.includes(s.id)?1:0])),count=new Set(cls.values()).size;
 for(;;){const keys=new Map<string,number>(),next=new Map<string,number>();for(const s of d.states){const k=[cls.get(s.id),...Object.keys(d.delta[s.id]).sort().map(c=>cls.get(d.delta[s.id][c]))].join();if(!keys.has(k))keys.set(k,keys.size);next.set(s.id,keys.get(k)!);}
  if(keys.size===count)return count;count=keys.size;cls=next;}
}

/** Thompson construction for literals, `\d`, `\a`, grouping, `|`, `*`, `+` and `?`. */
export function regex(src:string):Nfa{
 let i=0,n=0;const edges:Nfa['edges']=[],fresh=()=>`q${n++}`,eps=(from:string,to:string)=>{edges.push({from,symbol:null,to});};
 type Part=[string,string];
 const alt=():Part=>{const parts=[seq()];while(src[i]==='|'){i++;parts.push(seq());}if(parts.length===1)return parts[0];const s=fresh(),e=fresh();for(const [a,b] of parts){eps(s,a);eps(b,e);}return [s,e];};
 const seq=():Part=>{let part:Part|null=null;while(i<src.length&&src[i]!=='|'&&src[i]!==')'){const next=repeat();if(part)eps(part[1],next[0]);part=part?[part[0],next[1]]:next;}if(part)return part;const s=fresh();return [s,s];};
 const repeat=():Part=>{let p=atom();while(i<src.length&&'*+?'.includes(src[i])){const op=src[i++],s=fresh(),e=fresh();eps(s,p[0]);eps(p[1],e);if(op!=='+')eps(s,e);if(op!=='?')eps(p[1],p[0]);p=[s,e];}return p;};
 const atom=():Part=>{const c=src[i++];if(c==='('){const p=alt();if(src[i++]!==')')throw new AutomataError('unclosed_group');return p;}if('*+?'.includes(c))throw new AutomataError('nothing_to_repeat');
  const symbol=c==='\\'?(src[i]==='d'||src[i]==='a'?`\\${src[i++]}`:src[i++]):c;if(symbol===undefined)throw new AutomataError('trailing_backslash');const s=fresh(),e=fresh();edges.push({from:s,symbol,to:e});return [s,e];};
 const [start,end]=alt();if(i<src.length)throw new AutomataError('unexpected_)');
 return {states:Array.from({length:n},(_,k)=>`q${k}`),start,accept:[end],edges};
}

export interface TokenRule {name:string;pattern:string;skip?:boolean}
/** One token search: how far the automata read, and the last place where some rule accepted. */
export interface LexStep {from:number;reads:{pos:number;alive:string[];accepting:string[]}[];end:number;rule:string|null;text:string}
/** Longest match; between rules that match the same length, the earlier rule wins. A character no rule accepts becomes one step with `rule: null`. */
export function lex(rules:readonly TokenRule[],input:string):LexStep[]{
 const nfas=rules.map(r=>({name:r.name,nfa:regex(r.pattern)})),out:LexStep[]=[];
 for(let from=0;from<input.length;){
  let sets=nfas.map(r=>closure(r.nfa,[r.nfa.start])),end=from,rule:string|null=null;const reads:LexStep['reads']=[];
  for(let pos=from;pos<input.length;pos++){
   sets=sets.map((s,k)=>move(nfas[k].nfa,s,input[pos]));const alive=nfas.filter((_,k)=>sets[k].length).map(r=>r.name),accepting=nfas.filter((r,k)=>sets[k].some(s=>r.nfa.accept.includes(s))).map(r=>r.name);
   reads.push({pos,alive,accepting});if(accepting.length){end=pos+1;rule=accepting[0];}if(!alive.length)break;}
  if(rule===null)end=from+1;out.push({from,reads,end,rule,text:input.slice(from,end)});from=end;
 }
 return out;
}
export const tokens=(rules:readonly TokenRule[],input:string)=>lex(rules,input).filter(s=>!rules.find(r=>r.name===s.rule)?.skip).map(s=>({rule:s.rule,text:s.text}));

export interface Rule {state:string;read:string;write:string;move:-1|0|1;next:string}
export interface Machine {start:string;accept:string;reject:string;blank:string;rules:Rule[]}
export interface Config {state:string;head:number;/** Tape cells from `offset` on. */tape:string[];offset:number;rule:number|null}
export interface TmResult {status:'accept'|'reject'|'running';steps:number;configs:Config[]}
/** Runs at most `maxSteps`. `running` means only that it has not halted yet: no bound can turn that into “never halts”. A missing rule rejects. */
export function runMachine(m:Machine,input:string,maxSteps=1000,keep=2000):TmResult{
 const tape=new Map<number,string>([...input].map((c,i)=>[i,c]));let state=m.start,head=0,lo=0,hi=Math.max(0,input.length-1);const configs:Config[]=[];
 const snap=(rule:number|null)=>{if(configs.length<keep)configs.push({state,head,offset:lo,rule,tape:Array.from({length:hi-lo+1},(_,i)=>tape.get(lo+i)??m.blank)});};
 snap(null);let steps=0;
 while(state!==m.accept&&state!==m.reject&&steps<maxSteps){const read=tape.get(head)??m.blank,k=m.rules.findIndex(r=>r.state===state&&r.read===read);if(k<0){state=m.reject;snap(null);break;}
  const r=m.rules[k];tape.set(head,r.write);head+=r.move;state=r.next;lo=Math.min(lo,head);hi=Math.max(hi,head);steps++;snap(k);}
 return {status:state===m.accept?'accept':state===m.reject?'reject':'running',steps,configs};
}
/** Cantor’s diagonal: flip entry i of row i. The result differs from every row of a square table. */
export const diagonalFlip=(table:readonly (readonly boolean[])[])=>table.map((row,i)=>!row[i]);
export const written=(m:Machine,c:Config)=>c.tape.join('').replaceAll(m.blank,' ').trim().replaceAll(' ',m.blank);
const rules=(text:string):Rule[]=>text.trim().split(/\s*;\s*/).map(l=>{const [state,read,write,mv,next]=l.split(/\s+/);return {state,read,write,move:mv==='R'?1:mv==='L'?-1:0,next};});
/** Adds 1 to a binary number. */
export const INCREMENT:Machine={start:'right',accept:'done',reject:'no',blank:'_',rules:rules('right 0 0 R right; right 1 1 R right; right _ _ L carry; carry 1 0 L carry; carry 0 1 S done; carry _ 1 S done')};
/** Accepts aⁿbⁿ by crossing off one a and one b per round trip. */
export const ANBN:Machine={start:'find-a',accept:'yes',reject:'no',blank:'_',rules:rules('find-a a X R find-b; find-a Y Y R check; find-a _ _ S yes; find-b a a R find-b; find-b Y Y R find-b; find-b b Y L back; back a a L back; back Y Y L back; back X X R find-a; check Y Y R check; check _ _ S yes')};
/** The 2-, 3- and 4-state machines that write the most ones before halting (Radó’s busy beaver). */
export const BEAVERS:Record<2|3|4,Machine>=Object.fromEntries(([[2,'A 0 1 R B; A 1 1 L B; B 0 1 L A; B 1 1 R H'],[3,'A 0 1 R B; A 1 1 R H; B 0 0 R C; B 1 1 R B; C 0 1 L C; C 1 1 L A'],[4,'A 0 1 R B; A 1 1 L B; B 0 1 L A; B 1 0 L C; C 0 1 R H; C 1 1 L D; D 0 1 R D; D 1 0 R A']] as const).map(([n,r])=>[n,{start:'A',accept:'H',reject:'no',blank:'0',rules:rules(r)}])) as Record<2|3|4,Machine>;
