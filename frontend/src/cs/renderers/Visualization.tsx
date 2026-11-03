import {t,l,useLocale,errorText} from '../../i18n/index';
import type {CSSProperties} from 'react';
import type {HeapState,ListState,TreeState,TraceStep,VisualizationState} from '../core/contracts';
interface Point{x:number;y:number}
const motion=(p:Point):CSSProperties=>({transform:`translate(${p.x}px, ${p.y}px)`});
function Node({id,value,p,active=false,visited=false,label}:{id:string;value:number;p:Point;active?:boolean;visited?:boolean;label?:string}) {useLocale();
 return <g className={`cs-node ${active?'cs-active':''} ${visited?'cs-visited':''}`} style={motion(p)} data-node-id={id} role="img" aria-label={`${id}: ${value}${label?`, ${label}`:''}`}><circle r="22"/><text textAnchor="middle" y="5">{value}</text><text className="cs-node-id" textAnchor="middle" y="39">{id}{label?` · ${label}`:''}</text></g>;
}
function ListDiagram({state,event}:{state:ListState;event:TraceStep['event']}) {useLocale();
 const positions=new Map(state.nodes.map((n,i)=>[n.id,{x:55+(i%4)*150,y:70+Math.floor(i/4)*150}]));
 return <><div className="cs-reference-bar" aria-label={t("cs:pointer_references")}>{(['head','prev','curr','nextNode'] as const).map(k=><span key={k} data-pointer={k}>{k} → <b>{state[k]??'null'}</b></span>)}</div>
 <svg viewBox={`0 0 640 ${Math.max(180,Math.ceil(state.nodes.length/4)*150)}`} role="img" aria-label={t("cs:linked_list_objects_and_next_references")}><title>{t("cs:stable_object_ids_arrows_are_next_references_not_physical_addresses")}</title><defs><marker id="cs-list-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
 {state.nodes.map(n=>{const a=positions.get(n.id)!,b=n.next?positions.get(n.next):undefined,changed=event.operation==='pointer_update'&&event.nodeId===n.id;return b?<path className={`cs-edge ${changed?'cs-changed':''}`} key={n.id+'edge'} data-edge={`${n.id}->${n.next}`} aria-label={l(`${n.id}.next → ${n.next}`)} d={`M${a.x+24} ${a.y} Q${(a.x+b.x)/2} ${Math.min(a.y,b.y)-45} ${b.x-27} ${b.y}`} markerEnd="url(#cs-list-arrow)"/>:<g key={n.id+'null'} data-edge={`${n.id}->null`}><path className={`cs-edge ${changed?'cs-changed':''}`} d={`M${a.x} ${a.y+24}v24`}/><text x={a.x} y={a.y+65} textAnchor="middle" className="cs-null">next → null</text></g>;})}
 {state.nodes.map(n=><Node key={n.id} id={n.id} value={n.value} p={positions.get(n.id)!} active={n.id===state.curr||event.operation==='pointer_update'&&n.id===event.nodeId}/>)}
 {!state.nodes.length&&<text x="400" y="85" textAnchor="middle">{t("cs:empty_list_head_null")}</text>}</svg></>;
}
function TreeDiagram({state}:{state:TreeState}) {useLocale();
 const positions=new Map<string,Point>();let rank=0;
 const place=(id:string|null)=>{if(!id)return;const n=state.nodes.find(n=>n.id===id)!;place(n.left);positions.set(id,{x:45+rank++*(Math.max(600,state.nodes.length*55)-90)/Math.max(1,state.nodes.length-1),y:55+(n.depth-1)*80});place(n.right);};place(state.nodes[0]?.id??null);
 const height=Math.max(180,Math.max(0,...state.nodes.map(n=>n.depth))*80+30);
 return <svg viewBox={`0 0 ${Math.max(600,state.nodes.length*55)} ${height}`} role="img" aria-label={t("cs:binary_tree_traversal_diagram")}><title>{t("cs:tree_references_stay_fixed_highlighted_node_is_the_current_recursive_context")}</title>
 {state.nodes.flatMap(n=>[n.left,n.right].filter((id):id is string=>id!==null).map(id=>{const a=positions.get(n.id)!,b=positions.get(id)!;return <line className="cs-edge" key={n.id+id} data-edge={`${n.id}->${id}`} x1={a.x} y1={a.y+22} x2={b.x} y2={b.y-22}/>;}))}
 {state.nodes.map(n=><Node key={n.id} id={n.id} value={n.value} p={positions.get(n.id)!} active={state.active===n.id} visited={state.visited.includes(n.id)}/>)}
 {!state.nodes.length&&<text x="400" y="80" textAnchor="middle">{t("cs:empty_tree_visit_null")}</text>}</svg>;
}
function heapPosition(i:number):Point {const depth=Math.floor(Math.log2(i+1)),slot=i-(2**depth-1),count=2**depth;return {x:600*(slot+.5)/count,y:55+depth*90};}
function HeapDiagram({state}:{state:HeapState}) {useLocale();
 return <><div className="cs-array" aria-label={t("cs:heap_array")}>{state.items.map((n,i)=><div key={n.id} data-array-id={n.id} data-array-index={i} className={state.active.includes(i)?'cs-active':''}><small>{t("cs:index")} {i}</small><b>{n.value}</b><span>{n.id}{state.selected===i?t("cs:min"):''}</span></div>)}</div>
 <svg viewBox={`0 0 600 ${Math.max(180,Math.ceil(Math.log2(state.items.length+1))*90+35)}`} role="img" aria-label={t("cs:heap_complete_binary_tree")}><title>{t("cs:array_and_tree_share_ids_children_of_index_i_are_2i_1_and_2i_2")}</title>
 {state.items.map((n,i)=>{if(!i)return null;const a=heapPosition(Math.floor((i-1)/2)),b=heapPosition(i);return <line key={i} className="cs-edge" data-edge={`${Math.floor((i-1)/2)}->${i}`} x1={a.x} y1={a.y+22} x2={b.x} y2={b.y-22}/>;})}
 {state.items.map((n,i)=><Node key={n.id} id={n.id} value={n.value} p={heapPosition(i)} active={state.active.includes(i)} label={l('index')+' '+i+(state.selected===i?l(' · min'):'')}/>)}
 {!state.items.length&&<text x="400" y="80" textAnchor="middle">{t("cs:empty_heap_no_comparisons")}</text>}</svg></>;
}
const renderers:{[K in VisualizationState['kind']]:(step:TraceStep)=>React.ReactNode}={
 'linked-list':s=>s.state.kind==='linked-list'?<ListDiagram state={s.state} event={s.event}/>:null,
 'binary-tree':s=>s.state.kind==='binary-tree'?<TreeDiagram state={s.state}/>:null,
 'binary-heap':s=>s.state.kind==='binary-heap'?<HeapDiagram state={s.state}/>:null,
};
export function Visualization({step,animate=false}:{step:TraceStep;animate?:boolean}) {useLocale();return <div className={`cs-visualization ${animate?'cs-animate':''}`} data-testid="cs-visualization" data-operation={step.event.operation} data-step={step.index}>{renderers[step.state.kind](step)}</div>;}
