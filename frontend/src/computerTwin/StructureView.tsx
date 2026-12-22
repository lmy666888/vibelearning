import type {TwinStep,TwinAlgorithm} from './engine';
/** Presentation only. Edges always come from the selected immutable model snapshot. */
export function StructureView({step,algorithm,locale}:{step:TwinStep;algorithm:TwinAlgorithm;locale:'en'|'zh-CN'}){
 if(algorithm!=='bst'&&algorithm!=='heap-sort')return null;
 const nodes=algorithm==='bst'?step.nodes:step.array.slice(0,Number(step.locals.heapSize??step.array.length)).map((key,i)=>({key,left:2*i+1<Number(step.locals.heapSize??step.array.length)?2*i+1:null,right:2*i+2<Number(step.locals.heapSize??step.array.length)?2*i+2:null}));
 const positions=new Map<number,{x:number;y:number}>();let rank=0,maxDepth=0;
 function place(i:number|null,depth:number){if(i===null)return;const n=nodes[i];place(n.left,depth+1);positions.set(i,{x:30+rank++*45,y:30+depth*55});maxDepth=Math.max(maxDepth,depth);place(n.right,depth+1);}if(nodes.length)place(0,0);
 return <svg viewBox={`0 0 ${Math.max(280,nodes.length*45+30)} ${Math.max(110,maxDepth*55+60)}`} role="img" aria-label={locale==='zh-CN'?'当前树结构':'Current tree structure'} style={{width:'100%',maxHeight:300}}>{nodes.flatMap((n,i)=>[n.left,n.right].filter((j):j is number=>j!==null).map(j=>{const a=positions.get(i)!,b=positions.get(j)!;return <line key={`${i}:${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--text-muted)"/>;}))}{nodes.map((n,i)=>{const p=positions.get(i)!,active=algorithm==='bst'?step.locals.node===i:step.active.includes(i);return <g key={i} transform={`translate(${p.x},${p.y})`}><circle r="18" fill={active?'#287b73':'#233c53'} stroke="#68ded0"/><text textAnchor="middle" y="5" fill="white" fontSize="12">{n.key}</text><text textAnchor="middle" y="32" fill="var(--text-muted)" fontSize="10">#{i}</text></g>;})}</svg>;
}
