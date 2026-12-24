/** Synchronous state machines whose output belongs to the state (Moore): running, comparing and minimising. */
export class FsmError extends Error {}
export interface Machine {inputs:string[];start:string;states:{id:string;/** Output bits while in this state. */out:string;next:Record<string,string>}[]}
export function problems(m:Machine):string[]{const ids=m.states.map(s=>s.id);return [...(new Set(ids).size===ids.length?[]:['duplicate']),...(ids.includes(m.start)?[]:['start']),...m.states.flatMap(s=>m.inputs.filter(i=>!ids.includes(s.next[i])).map(i=>`${s.id}:${i}`))];}
const checked=(m:Machine)=>{const p=problems(m);if(p.length)throw new FsmError(p[0]);return new Map(m.states.map(s=>[s.id,s]));};
/** States visited, one more than there are inputs, and the output in each. */
export function run(m:Machine,word:readonly string[]):{states:string[];outputs:string[]}{const by=checked(m),states=[m.start];for(const i of word){const to=by.get(states.at(-1)!)!.next[i];if(to===undefined)throw new FsmError(`input:${i}`);states.push(to);}return {states,outputs:states.map(s=>by.get(s)!.out)};}
/** Shortest input sequence after which two machines show different outputs, or null if they never do. */
export function difference(a:Machine,b:Machine):{word:string[];got:string;want:string}|null{
 const A=checked(a),B=checked(b);if(a.inputs.join()!==b.inputs.join())throw new FsmError('inputs');const seen=new Set([`${a.start}|${b.start}`]),todo:{a:string;b:string;word:string[]}[]=[{a:a.start,b:b.start,word:[]}];
 for(let i=0;i<todo.length;i++){const q=todo[i],x=A.get(q.a)!,y=B.get(q.b)!;if(x.out!==y.out)return {word:q.word,got:x.out,want:y.out};for(const c of a.inputs){const k=`${x.next[c]}|${y.next[c]}`;if(!seen.has(k)){seen.add(k);todo.push({a:x.next[c],b:y.next[c],word:[...q.word,c]});}}}return null;
}
export function reachable(m:Machine):string[]{const by=checked(m),out=[m.start];for(let i=0;i<out.length;i++)for(const c of m.inputs){const to=by.get(out[i])!.next[c];if(!out.includes(to))out.push(to);}return out;}
/** Smallest number of states that behaves the same (partition refinement over the reachable states). */
export function minimalStates(m:Machine):number{
 const by=checked(m),ids=reachable(m);let cls=new Map(ids.map(s=>[s,by.get(s)!.out])),n=new Set(cls.values()).size;
 for(;;){const names=new Map<string,string>(),next=new Map<string,string>();for(const s of ids){const key=[cls.get(s),...m.inputs.map(i=>cls.get(by.get(s)!.next[i]))].join('|');if(!names.has(key))names.set(key,String(names.size));next.set(s,names.get(key)!);}if(names.size===n)return n;n=names.size;cls=next;}
}
/** Flip-flops needed to tell this many states apart. */
export const flipFlops=(states:number)=>{if(!Number.isInteger(states)||states<1)throw new FsmError('states');let b=0;while(2**b<states)b++;return b;};
/** Machine that shows 1 exactly when the last inputs were `pattern`; overlapping matches count. */
export function detector(pattern:string):Machine{
 if(!/^[01]{1,8}$/.test(pattern))throw new FsmError('pattern');const n=pattern.length,fits=(s:string)=>{for(let k=Math.min(n,s.length);k>=0;k--)if(s.endsWith(pattern.slice(0,k)))return k;return 0;};
 return {inputs:['0','1'],start:'S0',states:Array.from({length:n+1},(_,k)=>({id:`S${k}`,out:k===n?'1':'0',next:Object.fromEntries(['0','1'].map(c=>[c,`S${fits(pattern.slice(0,k)+c)}`]))}))};
}
