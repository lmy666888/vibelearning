/** Counting by formula and by listing, walks that use every edge once, and graph colouring. */
export class DiscreteError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new DiscreteError(code);};
const whole=(...x:number[])=>x.every(v=>Number.isInteger(v)&&v>=0);
export function choose(n:number,k:number):number{need(whole(n,k)&&n<=50,'choose');if(k>n)return 0;let r=1;for(let i=1;i<=Math.min(k,n-k);i++)r=r*(n-Math.min(k,n-k)+i)/i;return Math.round(r);}
export function falling(n:number,k:number):number{need(whole(n,k)&&n<=18,'falling');if(k>n)return 0;let r=1;for(let i=0;i<k;i++)r*=n-i;return r;}
export interface Rule {ordered:boolean;repeat:boolean}
/** Ways to pick k of n things. */
export const ways=(n:number,k:number,{ordered,repeat}:Rule)=>ordered?(repeat?n**k:falling(n,k)):repeat?(n?choose(n+k-1,k):+(k===0)):choose(n,k);
/** Every pick, written out. */
export function list(n:number,k:number,{ordered,repeat}:Rule):number[][]{need(whole(n,k)&&n**k<=2e5,'list');const out:number[][]=[],go=(p:number[])=>{if(p.length===k){out.push([...p]);return;}for(let i=ordered||!p.length?0:p.at(-1)!+(repeat?0:1);i<n;i++)if(repeat||!p.includes(i))go([...p,i]);};go([]);return out;}
/** Arrangements in which nothing is in its own place. */
export function derangements(n:number):number{need(whole(n)&&n<=18,'derangements');let a=1,b=0;if(!n)return 1;for(let i=2;i<=n;i++)[a,b]=[b,(i-1)*(a+b)];return b;}
/** 1 − 1/1! + 1/2! − …: the chance that nobody gets their own. */
export function noMatch(n:number):number{need(whole(n),'no_match');let s=1,term=1;for(let i=1;i<=Math.min(n,30);i++){term/=-i;s+=term;}return s;}
/** Numbers from 1 to n divisible by at least one divisor, by adding and subtracting overlaps. `terms` has one entry per set of divisors. */
export function divisible(n:number,by:readonly number[]):{total:number;terms:{set:number[];lcm:number;count:number;sign:1|-1}[]}{
 need(whole(n,...by)&&by.length<=6&&by.every(d=>d>0),'divisible');const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a,terms:{set:number[];lcm:number;count:number;sign:1|-1}[]=[];
 for(let m=1;m<1<<by.length;m++){const set=by.filter((_,i)=>m>>i&1),lcm=set.reduce((a,b)=>a/gcd(a,b)*b,1);terms.push({set,lcm,count:Math.floor(n/lcm),sign:set.length%2?1:-1});}
 terms.sort((a,b)=>a.set.length-b.set.length);return {total:terms.reduce((s,t)=>s+t.sign*t.count,0),terms};
}
/** Undirected graph; the same pair may appear more than once. */
export interface Graph {nodes:string[];edges:[string,string][]}
const checked=(g:Graph)=>need(g.nodes.length<=64&&g.edges.length<=400&&g.edges.every(e=>e.every(v=>g.nodes.includes(v))),'graph');
export const degree=(g:Graph,v:string)=>g.edges.reduce((s,[a,b])=>s+(a===v?1:0)+(b===v?1:0),0);
export const oddNodes=(g:Graph)=>g.nodes.filter(v=>degree(g,v)%2);
/** A walk that uses every edge exactly once, as edge indices (Hierholzer), or null. */
export function eulerWalk(g:Graph,from?:string):{start:string;edges:number[]}|null{
 checked(g);if(!g.edges.length)return null;const odd=oddNodes(g);if(odd.length>2)return null;const start=from??odd[0]??g.edges[0][0];if(odd.length===2&&!odd.includes(start))return null;
 const used=g.edges.map(()=>false),stack:{v:string;by:number}[]=[{v:start,by:-1}],out:number[]=[];
 while(stack.length){const {v,by}=stack.at(-1)!,i=g.edges.findIndex((e,k)=>!used[k]&&e.includes(v));if(i<0){stack.pop();if(by>=0)out.push(by);}else{used[i]=true;const [a,b]=g.edges[i];stack.push({v:a===v?b:a,by:i});}}
 return out.length===g.edges.length?{start,edges:out.reverse()}:null;
}
const near=(g:Graph,v:string)=>g.edges.flatMap(([a,b])=>a===v&&b!==v?[b]:b===v&&a!==v?[a]:[]);
/** Takes the nodes in order and gives each the lowest colour its neighbours do not have. */
export function greedyColour(g:Graph,order:readonly string[]=g.nodes):Record<string,number>{checked(g);need(order.length===g.nodes.length&&g.nodes.every(v=>order.includes(v)),'order');const c:Record<string,number>={};for(const v of order){const taken=new Set(near(g,v).map(u=>c[u]));let k=0;while(taken.has(k))k++;c[v]=k;}return c;}
export const colours=(c:Record<string,number>)=>new Set(Object.values(c)).size;
export const clashes=(g:Graph,c:Record<string,number>)=>g.edges.filter(([a,b])=>c[a]!==undefined&&c[a]===c[b]);
/** Smallest number of colours, by complete search. */
export function chromatic(g:Graph):number{
 checked(g);need(g.nodes.length<=14,'too_large');for(let k=0;;k++){const c:Record<string,number>={},go=(i:number,used:number):boolean=>{if(i===g.nodes.length)return true;const v=g.nodes[i],taken=new Set(near(g,v).map(u=>c[u]));for(let x=0;x<Math.min(k,used+1);x++)if(!taken.has(x)){c[v]=x;if(go(i+1,Math.max(used,x+1)))return true;delete c[v];}return false;};if(go(0,0))return k;}
}
