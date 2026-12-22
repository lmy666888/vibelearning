/** Teaching models of a set-associative LRU cache (also used as a TLB), branch predictors and a five-stage pipeline. They count events; they do not predict times on a real CPU. */
export class CpuError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new CpuError(code);};
export interface CacheShape {sets:number;ways:number;lineBytes:number}
export interface Access {address:number;set:number;tag:number;hit:boolean;/** Tag thrown out to make room. */evicted:number|null}
export interface CacheRun {accesses:Access[];hits:number;misses:number;/** Tags per set, most recently used first. */sets:number[][]}
export function runCache(c:CacheShape,addresses:readonly number[],keep=true):CacheRun{
 need([c.sets,c.ways,c.lineBytes].every(x=>Number.isInteger(x)&&x>0),'shape');
 const sets:number[][]=Array.from({length:c.sets},()=>[]),accesses:Access[]=[];let hits=0;
 for(const address of addresses){need(Number.isInteger(address)&&address>=0,'address');const line=Math.floor(address/c.lineBytes),set=line%c.sets,tag=Math.floor(line/c.sets),s=sets[set],i=s.indexOf(tag),hit=i>=0;let evicted:number|null=null;
  if(hit){hits++;s.splice(i,1);}else if(s.length===c.ways)evicted=s.pop()!;s.unshift(tag);if(keep)accesses.push({address,set,tag,hit,evicted});}
 return {accesses,hits,misses:addresses.length-hits,sets};
}
/** Addresses of an n × n row-major matrix visited row by row, column by column, or in b × b blocks. */
export function matrixWalk(n:number,order:'row'|'column'|'block',elementBytes=8,block=4):{row:number;col:number;address:number}[]{
 const out:{row:number;col:number;address:number}[]=[],add=(row:number,col:number)=>out.push({row,col,address:(row*n+col)*elementBytes});
 if(order==='block')for(let i=0;i<n;i+=block)for(let j=0;j<n;j+=block)for(let r=i;r<Math.min(n,i+block);r++)for(let c=j;c<Math.min(n,j+block);c++)add(r,c);
 else for(let i=0;i<n;i++)for(let j=0;j<n;j++)order==='row'?add(i,j):add(j,i);
 return out;
}
/** Average cycles per access when a hit costs `hit` and a miss costs `hit + penalty`. */
export const averageAccess=(missRate:number,hit:number,penalty:number)=>hit+missRate*penalty;

export type Predictor='always'|'one-bit'|'two-bit';
export interface Prediction {taken:boolean;predicted:boolean;/** Counter before the branch: 0–1 predicts not taken, 2–3 taken. */counter:number}
export function predictBranches(kind:Predictor,outcomes:readonly boolean[],start=0):{log:Prediction[];wrong:number}{
 let counter=start;const log=outcomes.map(taken=>{const predicted=kind==='always'||counter>=2,p={taken,predicted,counter};counter=kind==='one-bit'?(taken?3:0):Math.max(0,Math.min(3,counter+(taken?1:-1)));return p;});
 return {log,wrong:log.filter(p=>p.taken!==p.predicted).length};
}

export interface PipeInstr {text:string;kind:'alu'|'load'|'store'|'branch';dst?:string;src:string[]}
export type Stage='IF'|'ID'|'EX'|'MEM'|'WB'|'stall';
/**
 * In-order IF ID EX MEM WB. Registers are written in the first half of WB and read in the second half of ID.
 * With forwarding, an ALU result reaches the next EX and a loaded value the EX after MEM. A taken branch resolved in EX flushes two fetches; none is modelled as taken here.
 */
export function pipeline(code:readonly PipeInstr[],forwarding:boolean):{rows:{instr:PipeInstr;start:number;stages:Stage[]}[];cycles:number;stalls:number}{
 const ex:number[]=[],rows:{instr:PipeInstr;start:number;stages:Stage[]}[]=[];let stalls=0;
 code.forEach((instr,i)=>{
  const start=i?ex[i-1]-1:0,id=i?Math.max(start+1,ex[i-1]):1;let at=id+1;
  for(const s of instr.src)for(let j=i-1;j>=0;j--)if(code[j].dst===s){at=Math.max(at,forwarding?ex[j]+(code[j].kind==='load'?2:1):ex[j]+3);break;}
  ex.push(at);const wait=at-start-2;stalls+=wait;rows.push({instr,start,stages:['IF',...Array<Stage>(wait).fill('stall'),'ID','EX','MEM','WB']});});
 return {rows,cycles:rows.length?ex.at(-1)!+3:0,stalls};
}
