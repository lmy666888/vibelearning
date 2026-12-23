/** Finding a way for a robot: search on a grid, and random trees in open space. */
import {createRng,uniform} from './random';
export class PlanningError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new PlanningError(code);};
export type Cell=[row:number,col:number];
export interface GridMap {rows:number;cols:number;/** Row-major, true is blocked. */wall:readonly boolean[]}
/** A map drawn as text: # is a wall. */
export function readMap(lines:readonly string[]):GridMap{const cols=lines[0]?.length??0;need(cols>0&&lines.every(l=>l.length===cols),'map');return {rows:lines.length,cols,wall:[...lines.join('')].map(c=>c==='#')};}
export interface Search {/** Cells in the order in which they were settled. */seen:Cell[];path:Cell[]|null;cost:number}
/** A* with steps up, down, left and right. The estimate is the grid distance times `weight`: 0 is Dijkstra, 1 is A*, more is greedy. Ties go to the cell that is further along, then to the older entry. */
export function astar(m:GridMap,start:Cell,goal:Cell,weight=1):Search{
 const n=m.rows*m.cols,id=([r,c]:Cell)=>r*m.cols+c,ok=([r,c]:Cell)=>r>=0&&c>=0&&r<m.rows&&c<m.cols&&!m.wall[id([r,c])];need(n<=2500&&m.wall.length===n&&weight>=0&&ok(start)&&ok(goal),'search');
 const h=([r,c]:Cell)=>weight*(Math.abs(r-goal[0])+Math.abs(c-goal[1])),g=Array(n).fill(Infinity) as number[],from=Array(n).fill(-1) as number[],done=Array(n).fill(false) as boolean[],open:{c:Cell;f:number;g:number}[]=[{c:start,f:h(start),g:0}],seen:Cell[]=[];g[id(start)]=0;
 while(open.length){let k=0;for(let i=1;i<open.length;i++)if(open[i].f<open[k].f-1e-9||Math.abs(open[i].f-open[k].f)<=1e-9&&open[i].g>open[k].g)k=i;const {c,g:gc}=open.splice(k,1)[0],i=id(c);if(done[i]||gc>g[i])continue;done[i]=true;seen.push(c);
  if(c[0]===goal[0]&&c[1]===goal[1]){const path:Cell[]=[];for(let j=i;j>=0;j=from[j])path.unshift([Math.floor(j/m.cols),j%m.cols]);return {seen,path,cost:g[i]};}
  for(const [dr,dc] of [[-1,0],[0,1],[1,0],[0,-1]]){const b:Cell=[c[0]+dr,c[1]+dc];if(!ok(b))continue;const j=id(b),v=g[i]+1;if(v<g[j]){g[j]=v;from[j]=i;done[j]=false;open.push({c:b,g:v,f:v+h(b)});}}}
 return {seen,path:null,cost:Infinity};
}
export type Spot=[x:number,y:number];
export interface Box {x:number;y:number;w:number;h:number}
/** Whether the straight way from a to b misses all boxes (their edges count as blocked). */
export function clear(a:Spot,b:Spot,boxes:readonly Box[]){return boxes.every(q=>{let lo=0,hi=1;for(const [p,d,s,e] of [[a[0],b[0]-a[0],q.x,q.x+q.w],[a[1],b[1]-a[1],q.y,q.y+q.h]]){if(d===0){if(p<s||p>e)return true;continue;}const u=(s-p)/d,v=(e-p)/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));}return lo>hi;});}
export const wayLength=(p:readonly Spot[])=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
export interface Tree {nodes:Spot[];/** Number of the node before each node, −1 for the root. */parent:number[];path:Spot[]|null}
/** Rapidly-exploring random tree in the square 0…size. One sample in twenty is the goal itself. With `rewire` nodes choose the shortest connection nearby and the search uses all samples (RRT*). */
export function rrt(start:Spot,goal:Spot,boxes:readonly Box[],o:{size:number;step:number;samples:number;seed:number;rewire?:boolean}):Tree{
 need(o.size>0&&o.step>0&&Number.isInteger(o.samples)&&o.samples>=1&&o.samples<=3000&&clear(start,start,boxes)&&clear(goal,goal,boxes),'tree');
 const g=createRng(o.seed),nodes:Spot[]=[start],parent=[-1],cost=[0],children:number[][]=[[]],xs=new Float64Array(o.samples+1),ys=new Float64Array(o.samples+1),dist=(a:Spot,b:Spot)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=2.5*o.step,back=(i:number)=>{const p:Spot[]=[goal];for(let j=i;j>=0;j=parent[j])p.unshift(nodes[j]);return p;};xs[0]=start[0];ys[0]=start[1];
 for(let k=0;k<o.samples;k++){const s:Spot=uniform(g)<.05?goal:[o.size*uniform(g),o.size*uniform(g)];let i=0,d2=Infinity;for(let j=0;j<nodes.length;j++){const x=xs[j]-s[0],y=ys[j]-s[1],e=x*x+y*y;if(e<d2){d2=e;i=j;}}if(d2===0)continue;const f=Math.min(1,o.step/Math.sqrt(d2)),n:Spot=[nodes[i][0]+f*(s[0]-nodes[i][0]),nodes[i][1]+f*(s[1]-nodes[i][1])];if(!clear(nodes[i],n,boxes))continue;
  // Only connections that would shorten something are tested against the boxes.
  let p=i,c=cost[i]+dist(nodes[i],n);const around:[number,number][]=[];if(o.rewire)for(let j=0;j<nodes.length;j++){const x=xs[j]-n[0],y=ys[j]-n[1],e=x*x+y*y;if(e<=near*near){const l=Math.sqrt(e);around.push([j,l]);if(cost[j]+l<c&&clear(nodes[j],n,boxes)){c=cost[j]+l;p=j;}}}
  const me=nodes.push(n)-1;xs[me]=n[0];ys[me]=n[1];parent.push(p);cost.push(c);children.push([]);children[p].push(me);for(const [j,l] of around)if(c+l<cost[j]-1e-12&&clear(n,nodes[j],boxes)){const less=cost[j]-c-l,old=children[parent[j]];old.splice(old.indexOf(j),1);parent[j]=me;children[me].push(j);const sink=(x:number)=>{cost[x]-=less;children[x].forEach(sink);};sink(j);}
  if(!o.rewire&&dist(n,goal)<=o.step&&clear(n,goal,boxes))return {nodes,parent,path:back(me)};}
 if(o.rewire){let best=-1,c=Infinity;nodes.forEach((n,j)=>{const v=cost[j]+dist(n,goal);if(v<c&&dist(n,goal)<=near&&clear(n,goal,boxes)){c=v;best=j;}});if(best>=0)return {nodes,parent,path:back(best)};}
 return {nodes,parent,path:null};
}
/** Replaces parts of a way by straight lines wherever nothing is in between, greedily from the start. */
export function shortcut(p:readonly Spot[],boxes:readonly Box[]):Spot[]{const out:Spot[]=[p[0]];let i=0;while(i<p.length-1){let j=p.length-1;while(j>i+1&&!clear(p[i],p[j],boxes))j--;out.push(p[j]);i=j;}return out;}
/** Length of the shortest way around the boxes inside the square 0…size, from the graph of their corners (moved out by a hair). */
export function shortest(start:Spot,goal:Spot,boxes:readonly Box[],size:number):number{const h=1e-6,p:Spot[]=[start,goal,...boxes.flatMap(b=>[[b.x-h,b.y-h],[b.x+b.w+h,b.y-h],[b.x-h,b.y+b.h+h],[b.x+b.w+h,b.y+b.h+h]] as Spot[]).filter(q=>q.every(v=>v>=0&&v<=size))],d=p.map(()=>Infinity),done=p.map(()=>false);d[0]=0;for(;;){let i=-1;d.forEach((v,j)=>{if(!done[j]&&v<Infinity&&(i<0||v<d[i]))i=j;});if(i<0)return d[1];done[i]=true;if(i===1)return d[1];p.forEach((q,j)=>{if(!done[j]&&clear(p[i],q,boxes))d[j]=Math.min(d[j],d[i]+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]));});}}
