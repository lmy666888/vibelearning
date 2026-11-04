import {useId,useRef,useState,useLayoutEffect} from 'react';
import {niceTicks,type Point,type Scene} from './scene';
import {bounds,pan,zoom,type Viewport} from '../core/viewport';
const W=900,H=500,P=46;
export function project(p:Point,v:Viewport,width=W,height=H):Point{const b=bounds(v);const clamp=(n:number)=>Math.max(-1e7,Math.min(1e7,n));return {x:clamp(P+(p.x-b.left)/v.spanX*(width-2*P)),y:clamp(height-P-(p.y-b.bottom)/v.spanY*(height-2*P))};}
export function unproject(p:Point,v:Viewport,width=W,height=H):Point{const b=bounds(v);return {x:b.left+(p.x-P)/(width-2*P)*v.spanX,y:b.bottom+(height-P-p.y)/(height-2*P)*v.spanY};}
const coords=(p:Point)=>`${p.x.toFixed(3)},${p.y.toFixed(3)}`;
/** Renderer knows geometry only; no curriculum IDs, function models or calculus. SVG is DPI-independent. */
export function CartesianGraph({scene,viewport,label,help,readoutLabel,onViewport,onInspect,onMovePoint}:{scene:Scene;viewport:Viewport;label:string;help:string;readoutLabel:string;onViewport?:(v:Viewport)=>void;onInspect?:(x:number)=>void;onMovePoint?:(x:number)=>void}){
 const id=useId().replaceAll(':',''),svg=useRef<SVGSVGElement>(null),drag=useRef<{x:number;y:number;v:Viewport;distance:number}|null>(null),[readout,setReadout]=useState<Point|null>(null),b=bounds(viewport);
 const [size,setSize]=useState({width:900,height:500});const W=size.width,H=size.height;
 const movingPoint=useRef(false);
 useLayoutEffect(()=>{const element=svg.current;if(!element||typeof ResizeObserver==='undefined')return;const resize=()=>{const r=element.getBoundingClientRect();if(r.width>100&&r.height>100)setSize(old=>old.width===r.width&&old.height===r.height?old:{width:r.width,height:r.height});};resize();const observer=new ResizeObserver(resize);observer.observe(element);return()=>observer.disconnect();},[]);
 const screen=(p:Point)=>project(p,viewport,W,H),world=(p:Point)=>unproject(p,viewport,W,H);
 const tickLabel=(n:number)=>n!==0&&Math.abs(n)<.001?n.toExponential(1):String(Number(n.toPrecision(5)));
 const path=(ps:Point[])=>ps.map(p=>coords(screen(p))).join(' ');
 function local(clientX:number,clientY:number){const r=svg.current!.getBoundingClientRect();return {x:(clientX-r.left)/r.width*W,y:(clientY-r.top)/r.height*H};}
 return <figure className="math-graph"><svg ref={svg} data-testid="math-graph" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label} aria-describedby={`${id}-help`} tabIndex={onViewport?0:undefined}
 onKeyDown={e=>{if(!onViewport)return;const deltas:Record<string,[number,number]>={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]};if(deltas[e.key]){e.preventDefault();onViewport(pan(viewport,...deltas[e.key]));}else if(['+','=','-'].includes(e.key)){e.preventDefault();onViewport(zoom(viewport,e.key==='-'?1.25:.8));}}}
 onPointerDown={e=>{if(onMovePoint&&(e.target as Element).closest('[data-movable-point]')){movingPoint.current=true;e.currentTarget.setPointerCapture(e.pointerId);return;}if(!onViewport)return;const p=local(e.clientX,e.clientY);drag.current={...p,v:viewport,distance:0};e.currentTarget.setPointerCapture(e.pointerId);}}
 onPointerMove={e=>{const p=local(e.clientX,e.clientY);setReadout(world(p));if(movingPoint.current&&onMovePoint){onMovePoint(world(p).x);return;}const d=drag.current;if(d&&onViewport){d.distance=Math.max(d.distance,Math.hypot(p.x-d.x,p.y-d.y));onViewport(pan(d.v,-(p.x-d.x)/(W-2*P),(p.y-d.y)/(H-2*P)));}}}
 onPointerUp={e=>{const d=drag.current,wasMoving=movingPoint.current;drag.current=null;movingPoint.current=false;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(!wasMoving&&(!d||d.distance<5)&&onInspect)onInspect(world(local(e.clientX,e.clientY)).x);}}
 onLostPointerCapture={()=>{drag.current=null;movingPoint.current=false;}} onPointerCancel={()=>{drag.current=null;movingPoint.current=false;}}>
 <title>{label}</title><desc>{help}</desc><defs><clipPath id={`${id}-clip`}><rect x={P} y={P} width={W-2*P} height={H-2*P}/></clipPath><marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b"/></marker></defs>
 <rect x={P} y={P} width={W-2*P} height={H-2*P} fill="#102034"/>
 {niceTicks(b.left,b.right).map(x=>{const p=screen({x,y:0});return <g key={`x${x}`}><line x1={p.x} x2={p.x} y1={P} y2={H-P} stroke="#294159"/><text x={p.x} y={H-P+22} textAnchor="middle">{tickLabel(x)}</text></g>;})}
 {niceTicks(b.bottom,b.top).map(y=>{const p=screen({x:0,y});return <g key={`y${y}`}><line x1={P} x2={W-P} y1={p.y} y2={p.y} stroke="#294159"/><text x={P-8} y={p.y+4} textAnchor="end">{tickLabel(y)}</text></g>;})}
 <g clipPath={`url(#${id}-clip)`}>
 {b.left<=0&&b.right>=0&&<line x1={screen({x:0,y:0}).x} x2={screen({x:0,y:0}).x} y1={P} y2={H-P} stroke="#c3d9ee"/>}{b.bottom<=0&&b.top>=0&&<line x1={P} x2={W-P} y1={screen({x:0,y:0}).y} y2={screen({x:0,y:0}).y} stroke="#c3d9ee"/>}
 {scene.regions.map(r=><polygon key={r.id} data-kind="riemann-cell" points={path(r.points)} fill={r.negative?'#f472b6':'#38bdf8'} fillOpacity=".23" stroke={r.negative?'#f472b6':'#38bdf8'} strokeWidth=".6"/>)}
 {scene.curves.map(c=><polyline key={c.id} data-kind={c.tone} points={path(c.points)} fill="none" stroke={c.tone==='function'?'#6ee7df':c.tone==='derivative'?'#c4a2ff':'#fbbf24'} strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>)}
 {scene.lines.map(l=>{const a=screen(l.from),b=screen(l.to);return <line key={l.id} data-kind={l.tone} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={l.tone==='secant'?'#fbbf24':l.tone==='vector'?'#f59e0b':'#f472b6'} strokeDasharray={l.tone==='secant'?'8 5':undefined} strokeWidth="2" markerEnd={l.tone==='vector'?`url(#${id}-arrow)`:undefined} vectorEffect="non-scaling-stroke"/>;})}
 {scene.markers.map(m=>{const p=screen(m.point);return <g key={m.id}><circle data-movable-point={m.id==='a'&&onMovePoint?'a':undefined} cx={p.x} cy={p.y} r={m.id==='a'&&onMovePoint?9:5} fill={m.open?'#102034':'#fff'} stroke="#fff" strokeWidth="2"/><text x={p.x+8} y={p.y-9}>{m.id==='inspection'?'P':m.id==='hole'?'○':m.id.startsWith('root')?'x₀':m.id}</text></g>;})}
 </g><text x={W-P+16} y={H-P+5}>x</text><text x={P-8} y={P-16}>y</text>
 </svg><figcaption id={`${id}-help`}>{help}</figcaption>{onInspect&&<output aria-label={readoutLabel}>{readout?`x=${readout.x.toFixed(3)}, y=${readout.y.toFixed(3)}`:'—'}</output>}</figure>;
}
