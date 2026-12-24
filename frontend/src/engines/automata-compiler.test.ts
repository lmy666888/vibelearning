import {describe,expect,it} from 'vitest';
import * as A from './automata';
import * as C from './compiler';
import {createRng,integer} from './random';

const words=(alphabet:string,max:number)=>{let last=[''];const out=[''];for(let i=0;i<max;i++){last=last.flatMap(w=>[...alphabet].map(c=>w+c));out.push(...last);}return out;};
describe('automata',()=>{
 it('regular expressions agree with JavaScript RegExp on every word of up to 7 letters',()=>{
  for(const r of ['a*b','(a|b)*abb','a(ba)*|b+','(ab?)+','(a|b)(a|b)?','','a||b']){const n=A.regex(r),d=A.determinize(n,['a','b']),js=new RegExp(`^(?:${r})$`);for(const w of words('ab',7)){expect(A.accepts(n,w),`${r} ${w}`).toBe(js.test(w));expect(d.accept.includes(A.runDfa(d,w).at(-1)!)).toBe(js.test(w));}}
  for(const bad of ['(a','a)','*a','\\'])expect(()=>A.regex(bad)).toThrow(A.AutomataError);
 });
 it('“the k-th symbol from the end is a” needs 2ᵏ DFA states',()=>{for(const k of [1,2,3,4,5]){const d=A.determinize(A.regex(`(a|b)*a${'(a|b)'.repeat(k-1)}`),['a','b']);expect(A.minimalSize(d)).toBe(2**k);}});
 it('the lexer takes the longest match, then the earliest rule',()=>{
  const rules=[{name:'if',pattern:'if'},{name:'id',pattern:'\\a(\\a|\\d)*'},{name:'num',pattern:'\\d+(.\\d+)?'},{name:'le',pattern:'<='},{name:'lt',pattern:'<'},{name:'ws',pattern:' +',skip:true}];
  expect(A.tokens(rules,'if iffy<=3.14 <12').map(t=>`${t.rule}:${t.text}`)).toEqual(['if:if','id:iffy','le:<=','num:3.14','lt:<','num:12']);
  // "3." reads past the last accepting place and has to back up; "." alone matches nothing.
  const s=A.lex(rules,'3.x');expect(s.map(t=>[t.rule,t.text])).toEqual([['num','3'],[null,'.'],['id','x']]);expect(s[0].reads.length).toBeGreaterThan(s[0].end-s[0].from);
 });
 it('the flipped diagonal is never a row, for every 3 × 3 table',()=>{for(let m=0;m<512;m++){const t=[0,1,2].map(i=>[0,1,2].map(j=>!!(m>>(3*i+j)&1))),d=A.diagonalFlip(t);expect(t.some(r=>r.join()===d.join())).toBe(false);}});
 it('Turing machines: increment, aⁿbⁿ and the busy beaver records',()=>{
  for(let n=0;n<130;n++){const r=A.runMachine(A.INCREMENT,n.toString(2));expect(r.status).toBe('accept');expect(A.written(A.INCREMENT,r.configs.at(-1)!)).toBe((n+1).toString(2));}
  for(const w of words('ab',8)){const m=/^(a*)(b*)$/.exec(w);expect(A.runMachine(A.ANBN,w).status,w).toBe(m&&m[1].length===m[2].length?'accept':'reject');}
  // Published values: ones Σ(2,3,4) = 4, 6, 13; the 2- and 4-state champions run 6 and 107 steps.
  const b=([2,3,4] as const).map(n=>{const r=A.runMachine(A.BEAVERS[n],'',500);return [r.status,r.steps,r.configs.at(-1)!.tape.filter(x=>x==='1').length];});expect(b[0]).toEqual(['accept',6,4]);expect([b[1][0],b[1][2]]).toEqual(['accept',6]);expect(b[2]).toEqual(['accept',107,13]);
  expect(A.runMachine(A.BEAVERS[4],'',100).status).toBe('running');
 });
});
/** Random straight-line programs over inputs p, q and variables a–d. */
const program=(seed:number)=>{const g=createRng(seed),pick=(xs:readonly string[])=>xs[integer(g,xs.length)],names=['p','q'];const lines:string[]=[];for(let i=0;i<10;i++){const at=()=>integer(g,3)?pick(names):String(integer(g,3)),v=pick(['a','b','c','d']);lines.push(`${v} = ${at()} ${pick(['+','-','*'])} ${integer(g,2)?at():`(${at()} ${pick(['+','-','*'])} ${at()})`}`);if(!names.includes(v))names.push(v);}return {src:lines.join('; '),out:names.slice(2)};};
describe('compiler',()=>{
 it('parses with the usual precedence and left associativity',()=>{
  for(const s of ['8-3-2','2+3*4','(2+3)*4','10-2*3-1','7','2*3*4-5+6'])expect(C.evaluate(C.parseExpr(s).ast)).toBe(Function(`return ${s}`)());
  expect(C.show(C.parseExpr('8-3-2').ast)).toBe('((8 - 3) - 2)');expect(C.evaluate(C.parseExpr('8-3-2','right').ast)).toBe(7);for(const bad of ['1+','(1','1 2','+','1$'])expect(()=>C.parseExpr(bad)).toThrow(C.CompileError);
 });
 it('every pass keeps the meaning of 300 random programs',()=>{for(let s=0;s<300;s++){const {src,out}=program(s),code=C.lower(src);for(const [p,q] of [[3,-2],[0,7],[1,1]]){const want=C.execute(code,{p,q}),same=(c:readonly C.Instr[])=>{const got=C.execute(c,{p,q});for(const v of out)expect(got[v],`${src} | ${v}`).toBe(want[v]);};
  same(C.foldConstants(code).code);same(C.valueNumber(code).code);same(C.propagateCopies(code).code);same(C.removeDead(code,out).code);same(C.removeDead(C.propagateCopies(C.valueNumber(C.foldConstants(code).code).code).code,out).code);}}});
 it('dead-code elimination leaves nothing unneeded',()=>{const c=C.removeDead(C.lower('a = p*2; b = a+1; a = p+q'),['a']).code;expect(c.map(C.showInstr)).toEqual(['a = p + q']);});
 it('colouring never gives neighbours one register, and spills only when it runs out',()=>{
  for(let s=0;s<200;s++){const {src,out}=program(s),g=C.interference(C.lower(src),out);for(const k of [2,3,4,g.nodes.length]){const r=C.colour(g,k);for(const [a,b] of g.edges)if(r.colours[a]!==null)expect(r.colours[a]).not.toBe(r.colours[b]);if(k===g.nodes.length)expect(Object.values(r.colours)).not.toContain(null);if(!r.steps.some(x=>x.action==='spill'))expect(Object.values(r.colours)).not.toContain(null);}}
 });
 it('an allocation runs correctly on k real registers',()=>{for(let s=0;s<200;s++){const {src,out}=program(s),code=C.lower(src),{colours}=C.colour(C.interference(code,out),6),reg=(v:C.Arg)=>typeof v==='number'?v:colours[v]===null?`mem_${v}`:`r${colours[v]}`,inputs=Object.fromEntries(([['p',3],['q',5]] as const).filter(([v])=>v in colours&&C.liveAfter([{dst:'_',op:'copy',a:0},...code],out)[0].includes(v)).map(([v,x])=>[reg(v),x]));
  const got=C.execute(code.map(i=>({...i,dst:String(reg(i.dst)),a:reg(i.a),...(i.b===undefined?{}:{b:reg(i.b)})})),inputs),want=C.execute(code,{p:3,q:5});for(const v of out)expect(got[String(reg(v))]).toBe(want[v]);}});
});
