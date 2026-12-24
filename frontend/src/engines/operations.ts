import {simplex,type Programme} from './optimize';
import {normalCdf,normalPdf,normalQuantile} from './probability';
/** Plans in whole numbers, waiting lines in closed form, and stock keeping. */
export class OperationsError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new OperationsError(code);};
export interface Whole {x:number[];value:number;/** Bounds in the order in which the search looked at them. */tree:{limits:string[];value:number|null;x:number[]|null;end:'split'|'whole'|'worse'|'empty'}[]}
/** Branch and bound for a programme with x ≥ 0, A·x ≤ b, b ≥ 0. Extra limits x ≥ k are handled by shifting x. */
export function wholePlan(p:Programme):Whole{const n=p.c.length;let best={x:Array(n).fill(0) as number[],value:0};const tree:Whole['tree']=[];
 const visit=(lo:number[],hi:number[],limits:string[])=>{need(tree.length<2000,'too_large');const b=p.b.map((v,i)=>v-p.A[i].reduce((s,a,j)=>s+a*lo[j],0)),caps=hi.flatMap((h,j)=>h<Infinity?[j]:[]);if(b.some(v=>v<-1e-9)||caps.some(j=>hi[j]<lo[j])){tree.push({limits,value:null,x:null,end:'empty'});return;}
  const r=simplex({c:p.c,A:[...p.A,...caps.map(j=>p.c.map((_,i)=>+(i===j)))],b:[...b.map(v=>Math.max(0,v)),...caps.map(j=>hi[j]-lo[j])]});if(r.status!=='optimal')throw new OperationsError('unbounded');const x=r.corners.at(-1)!.x.slice(0,n).map((v,j)=>v+lo[j]),value=p.c.reduce((s,c,j)=>s+c*x[j],0),k=x.findIndex(v=>Math.abs(v-Math.round(v))>1e-7);
  if(value<=best.value+1e-9&&tree.length>0){tree.push({limits,value,x,end:'worse'});return;}if(k<0){best={x:x.map(Math.round),value};tree.push({limits,value,x,end:'whole'});return;}tree.push({limits,value,x,end:'split'});const f=Math.floor(x[k]);visit(lo,hi.map((h,j)=>j===k?f:h),[...limits,`x${k+1} ≤ ${f}`]);visit(lo.map((l,j)=>j===k?f+1:l),hi,[...limits,`x${k+1} ≥ ${f+1}`]);};
 visit(Array(n).fill(0) as number[],Array(n).fill(Infinity) as number[],[]);return {...best,tree};}
/** Line with c equal counters, random arrivals (rate per min) and random service (mean min). Null if it grows without end. */
export function line(rate:number,service:number,c:number){need(rate>0&&service>0&&Number.isInteger(c)&&c>=1&&c<=100,'line');const load=rate*service,busy=load/c;if(busy>=1)return null;let term=1,sum=1;for(let k=1;k<c;k++){term*=load/k;sum+=term;}const last=term*load/c/(1-busy),waits=last/(sum+last),wait=waits*service/(c*(1-busy));return {busy,/** Share that has to wait. */waits,wait,total:wait+service,length:rate*wait,/** Share that waits longer than t. */longer:(t:number)=>waits*Math.exp(-(c/service-rate)*t)};}
/** Economic order size: fixed cost per order, holding cost per piece and year, demand per year. */
export const orderSize=(demand:number,order:number,hold:number)=>{need(demand>0&&order>0&&hold>0,'stock');return Math.sqrt(2*demand*order/hold);};
export const yearlyCost=(q:number,demand:number,order:number,hold:number)=>{need(q>0,'order');return {orders:demand/q*order,holding:q/2*hold,total:demand/q*order+q/2*hold};};
/** One purchase for an uncertain day: normal demand, profit per piece sold, loss per piece left over. */
export interface Day {mean:number;sd:number;gain:number;loss:number}
export const bestStock=(d:Day)=>{need(d.sd>0&&d.gain>0&&d.loss>0,'day');return normalQuantile(d.gain/(d.gain+d.loss),d.mean,d.sd);};
/** Mean profit for a stock q. */
export function dayProfit(d:Day,q:number){need(d.sd>0,'day');const z=(q-d.mean)/d.sd,left=d.sd*(z*normalCdf(z)+normalPdf(z)),sold=q-left;return {left,sold,missed:d.mean-sold,profit:d.gain*sold-d.loss*left,soldOut:1-normalCdf(z)};}
