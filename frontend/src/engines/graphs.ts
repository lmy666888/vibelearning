import {createRng,integer} from './random';
/** Maximum flow, randomized minimum cut, edit distance and a reduction from 3-SAT, each with the trace a lesson replays. */
export class GraphError extends Error {}
export interface Pipe {from:string;to:string;capacity:number}
export interface Augment {path:string[];/** Whether each hop runs along a pipe or cancels flow on it. */back:boolean[];amount:number;flow:number[];total:number}
/** Edmonds–Karp. With `cancel: false` it never undoes earlier flow, which can get stuck below the maximum. */
export function maxFlow(pipes:readonly Pipe[],source:string,sink:string,{cancel=true,first=[]}:{cancel?:boolean;/** Paths to try before breadth-first search. */first?:readonly (readonly string[])[]}={}):{steps:Augment[];total:number;reachable:string[]}{
 if(source===sink||pipes.some(p=>!(p.capacity>=0)))throw new GraphError('network');const flow=pipes.map(()=>0),steps:Augment[]=[];let total=0;
 type Hop={i:number;back:boolean;to:string};const hops=(n:string):Hop[]=>pipes.flatMap((p,i)=>[...(p.from===n&&flow[i]<p.capacity?[{i,back:false,to:p.to}]:[]),...(cancel&&p.to===n&&flow[i]>0?[{i,back:true,to:p.from}]:[])]);
 const search=()=>{const via=new Map<string,Hop&{from:string}>(),seen=new Set([source]),queue=[source];while(queue.length){const n=queue.shift()!;for(const h of hops(n))if(!seen.has(h.to)){seen.add(h.to);via.set(h.to,{...h,from:n});queue.push(h.to);}}return {via,seen};};
 for(let round=0;;round++){let chosen:(Hop&{from:string})[]=[];const wish=first[round];
  if(wish)chosen=wish.slice(1).map((to,k)=>{const h=hops(wish[k]).find(x=>x.to===to);if(!h)throw new GraphError('path');return {...h,from:wish[k]};});
  else{const {via,seen}=search();if(!via.has(sink))return {steps,total,reachable:[...seen].sort()};for(let n=sink;n!==source;n=via.get(n)!.from)chosen.unshift(via.get(n)!);}
  const amount=Math.min(...chosen.map(h=>h.back?flow[h.i]:pipes[h.i].capacity-flow[h.i]));for(const h of chosen)flow[h.i]+=h.back?-amount:amount;total+=amount;steps.push({path:[source,...chosen.map(h=>h.to)],back:chosen.map(h=>h.back),amount,flow:[...flow],total});}
}
export interface Cut {size:number;side:string[];merges:[string,string][]}
/** One run of Karger’s contraction: merge the ends of random edges until two groups are left. */
export function contract(edges:readonly (readonly [string,string])[],seed:number):Cut{
 const g=createRng(seed),nodes=[...new Set(edges.flat())].sort(),group=new Map(nodes.map(n=>[n,n])),merges:[string,string][]=[];let live=[...edges];
 for(let k=nodes.length;k>2;k--){if(!live.length)throw new GraphError('disconnected');const [a,b]=live[integer(g,live.length)],x=group.get(a)!,y=group.get(b)!;merges.push([a,b]);for(const n of nodes)if(group.get(n)===y)group.set(n,x);live=live.filter(([p,q])=>group.get(p)!==group.get(q));}
 return {size:live.length,side:nodes.filter(n=>group.get(n)===group.get(nodes[0])),merges};
}
export function minCut(edges:readonly (readonly [string,string])[]):number{const nodes=[...new Set(edges.flat())];if(nodes.length>16)throw new GraphError('size');let best=Infinity;for(let m=1;m<2**(nodes.length-1);m++){const inside=(n:string)=>m>>nodes.indexOf(n)&1;best=Math.min(best,edges.filter(([a,b])=>inside(a)!==inside(b)).length);}return best;}
/** Lower bound on the chance that one contraction run finds a minimum cut. */
export const contractionBound=(n:number)=>2/(n*(n-1));
export const successAfter=(p:number,runs:number)=>1-(1-p)**runs;

export type Edit='keep'|'replace'|'delete'|'insert';
export function editDistance(a:string,b:string):{table:number[][];path:{row:number;col:number;edit:Edit}[];distance:number}{
 const t=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i?j?0:i:j));for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)t[i][j]=Math.min(t[i-1][j-1]+ +(a[i-1]!==b[j-1]),t[i-1][j]+1,t[i][j-1]+1);
 const path:{row:number;col:number;edit:Edit}[]=[];let i=a.length,j=b.length;while(i||j){const diff=i&&j?+(a[i-1]!==b[j-1]):9,edit:Edit=i&&j&&t[i][j]===t[i-1][j-1]+diff?(diff?'replace':'keep'):i&&t[i][j]===t[i-1][j]+1?'delete':'insert';path.unshift({row:i,col:j,edit});if(edit!=='insert')i--;if(edit!=='delete')j--;}
 return {table:t,path,distance:t[a.length][b.length]};
}
/** Calls made by the plain recursion, to compare with the (m+1)(n+1) table cells. */
export function recursionCalls(m:number,n:number):number{const t=Array.from({length:m+1},()=>Array(n+1).fill(1) as number[]);for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)t[i][j]=1+t[i-1][j-1]+t[i-1][j]+t[i][j-1];return t[m][n];}

/** A literal is a variable number, negative for “not”. */
export type Clause=readonly number[];
export function satisfy(clauses:readonly Clause[]):boolean[]|null{const n=Math.max(0,...clauses.flat().map(Math.abs));if(n>20)throw new GraphError('size');for(let m=0;m<2**n;m++){const v=Array.from({length:n},(_,i)=>!!(m>>i&1));if(clauses.every(c=>c.some(l=>v[Math.abs(l)-1]===l>0)))return v;}return null;}
/** One node per literal occurrence; edges inside a clause and between x and not-x. The formula is satisfiable exactly when an independent set of one node per clause exists. */
export function satToIndependentSet(clauses:readonly Clause[]):{nodes:{id:string;clause:number;literal:number}[];edges:{a:string;b:string;why:'same clause'|'contradiction'}[];target:number}{
 const nodes=clauses.flatMap((c,i)=>c.map((literal,j)=>({id:`${i}.${j}`,clause:i,literal}))),edges:{a:string;b:string;why:'same clause'|'contradiction'}[]=[];nodes.forEach((x,i)=>nodes.slice(i+1).forEach(y=>{if(x.clause===y.clause)edges.push({a:x.id,b:y.id,why:'same clause'});else if(x.literal===-y.literal)edges.push({a:x.id,b:y.id,why:'contradiction'});}));return {nodes,edges,target:clauses.length};
}
export function largestIndependentSet(ids:readonly string[],edges:readonly {a:string;b:string}[]):string[]{const near=new Map(ids.map(i=>[i,new Set<string>()]));for(const {a,b} of edges){near.get(a)!.add(b);near.get(b)!.add(a);}let best:string[]=[];const go=(left:string[],got:string[])=>{if(got.length>best.length)best=got;if(got.length+left.length<=best.length)return;const [x,...rest]=left;go(rest.filter(y=>!near.get(x)!.has(y)),[...got,x]);go(rest,got);};go([...ids],[]);return best;}
