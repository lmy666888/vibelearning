import {lazy,Suspense,useEffect,useId,useMemo,useState,type PointerEvent} from 'react';
import {arr,checkShape,int,num,obj,oneOf,str} from './schema';
import {Figure,Invalid,sayer,useThemeVersion,useValid,useWidth,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** Balls, sticks and thin lines in space: molecules and unit cells. Colour is never the only carrier: tones are named in the key, and balls can carry a label. */
export const BALL_TONES=['plain','a','b','c','d','ghost'] as const;
export type Vec3=[number,number,number];
export interface Balls3DSpec {balls:{at:Vec3;r:number;tone:typeof BALL_TONES[number];label?:string}[];/** Pairs of ball numbers. */sticks?:[number,number][];/** Thin lines, such as the edges of a cell. */lines?:[Vec3,Vec3][];arrow?:{from:Vec3;to:Vec3;label:string};key:{tone:typeof BALL_TONES[number];label:string}[];/** One sentence that says what the picture shows. */text:string}
const vec=arr(num(),3,3),schema=obj({balls:arr(obj({at:vec,r:num(),tone:oneOf(...BALL_TONES),label:str(12)},['at','r','tone']),200,1),sticks:arr(arr(int(0,199),2,2),200),lines:arr(arr(vec,2,2),60),arrow:obj({from:vec,to:vec,label:str(30)}),key:arr(obj({tone:oneOf(...BALL_TONES),label:str(60)}),6),text:str(400)},['balls','key','text']);
export const checkBalls3D=(s:Balls3DSpec)=>checkShape('balls-3d',schema,s,v=>[...(v.balls.every(b=>b.r>0)?[]:['$.balls: radius']),...((v.sticks??[]).every(([a,b])=>a!==b&&a<v.balls.length&&b<v.balls.length)?[]:['$.sticks: unknown ball']),...(v.balls.every(b=>v.key.some(k=>k.tone===b.tone))?[]:['$.key: a tone has no name'])]);
export const summarizeBalls=(s:Balls3DSpec,lang:Lang)=>s.text+(lang==='zh-CN'?`模型由 ${s.balls.length} 个球组成，可以转动。`:` The model has ${s.balls.length} balls and can be turned.`);

export interface View {yaw:number;pitch:number}
/** Turns a point: right and up on the screen, and towards the viewer. The WebGL scene uses the same turn. */
export function turn([x,y,z]:Vec3,{yaw,pitch}:View):Vec3{const a=yaw*Math.PI/180,b=pitch*Math.PI/180,u=x*Math.cos(a)+z*Math.sin(a),w=-x*Math.sin(a)+z*Math.cos(a);return [u,y*Math.cos(b)-w*Math.sin(b),y*Math.sin(b)+w*Math.cos(b)];}
/** Centre and half size of everything that is drawn, independent of the view. */
export function frame(s:Balls3DSpec):{centre:Vec3;reach:number}{const p=[...s.balls.map(b=>b.at),...(s.lines??[]).flat()],centre=[0,1,2].map(k=>(Math.min(...p.map(q=>q[k]))+Math.max(...p.map(q=>q[k])))/2) as Vec3,far=(q:Vec3,r:number)=>Math.hypot(q[0]-centre[0],q[1]-centre[1],q[2]-centre[2])+r;return {centre,reach:Math.max(...s.balls.map(b=>far(b.at,b.r)),...(s.lines??[]).flat().map(q=>far(q,0)),...(s.arrow?[far(s.arrow.from,.1),far(s.arrow.to,.1)]:[]))};}
/** three.js is loaded only here, after the lesson, and only in a browser. The drawing below works without it. */
const Scene=lazy(()=>import('./Balls3DScene'));

export function Balls3D({spec:raw,lang,label,start={yaw:28,pitch:18}}:PrimitiveProps<Balls3DSpec>&{start?:View}){
 const {spec,error}=useValid(checkBalls3D,raw),{ref,width:full}=useWidth(420,520),theme=useThemeVersion(),say=sayer(lang),id=useId().replace(/[^a-zA-Z0-9]/g,''),[view,setView]=useState(start),[mode,setMode]=useState<'drawing'|'loading'|'webgl'>('drawing'),[grab,setGrab]=useState<{x:number;y:number;view:View}|null>(null);
 useEffect(()=>{if(typeof WebGLRenderingContext!=='undefined')setMode('loading');},[]);
 const box=useMemo(()=>spec?frame(spec):null,[spec]);if(!spec||!box)return <Invalid error={error}/>;
 const width=full,H=Math.min(360,Math.round(width*.72)),k=(Math.min(width,H)/2-14)/box.reach,at=(p:Vec3)=>{const q=turn([p[0]-box.centre[0],p[1]-box.centre[1],p[2]-box.centre[2]],view);return {x:width/2+k*q[0],y:H/2-k*q[1],z:q[2]};},ball=spec.balls.map(b=>at(b.at)),flat=mode!=='webgl';
 const items=[...(spec.lines??[]).map(([a,b],i)=>{const p=at(a),q=at(b);return {z:(p.z+q.z)/2-.01,el:<line key={`l${i}`} className="ip-ball-line" x1={p.x} y1={p.y} x2={q.x} y2={q.y}/>};}),...(spec.sticks??[]).map(([a,b],i)=>{const p=ball[a],q=ball[b];return {z:(p.z+q.z)/2,el:<line key={`s${i}`} className="ip-ball-stick" x1={p.x} y1={p.y} x2={q.x} y2={q.y}/>};}),...spec.balls.map((b,i)=>({z:ball[i].z,el:<g key={`b${i}`} className="ip-ball" data-tone={b.tone}><circle cx={ball[i].x} cy={ball[i].y} r={k*b.r}/><circle cx={ball[i].x} cy={ball[i].y} r={k*b.r} fill={`url(#${id})`} className="ip-ball-shine"/></g>}))].sort((a,b)=>a.z-b.z);
 const clamp=(v:number)=>Math.max(-90,Math.min(90,v)),wrap=(v:number)=>((v+180)%360+360)%360-180;
 const move=(e:PointerEvent)=>{if(grab)setView({yaw:Math.round(wrap(grab.view.yaw+(e.clientX-grab.x)*.6)),pitch:Math.round(clamp(grab.view.pitch+(e.clientY-grab.y)*.6))});};
 const arrow=spec.arrow&&{a:at(spec.arrow.from),b:at(spec.arrow.to),label:spec.arrow.label};
 return <Figure label={label} summary={summarizeBalls(spec,lang)} className="ip-balls" data-mode={mode}><div ref={ref}><div className="ip-balls-box" style={{width,height:H}} onPointerDown={e=>{if(e.pointerType==='touch')return;e.currentTarget.setPointerCapture(e.pointerId);setGrab({x:e.clientX,y:e.clientY,view});}} onPointerMove={move} onPointerUp={()=>setGrab(null)} onPointerCancel={()=>setGrab(null)}>
   {mode!=='drawing'&&<Suspense fallback={null}><Scene spec={spec} view={view} centre={box.centre} scale={k} width={width} height={H} theme={theme} onState={ok=>setMode(ok?'webgl':'drawing')}/></Suspense>}
   <svg width={width} height={H} role="img" aria-label={summarizeBalls(spec,lang)}><defs><radialGradient id={id} cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#fff" stopOpacity=".65"/><stop offset=".5" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".35"/></radialGradient><marker id={`${id}a`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path className="ip-ball-tip" d="M0,0L10,5L0,10z"/></marker></defs>
    {flat&&items.map(i=>i.el)}
    {arrow&&<g className="ip-ball-arrow"><line x1={arrow.a.x} y1={arrow.a.y} x2={arrow.b.x} y2={arrow.b.y} markerEnd={`url(#${id}a)`}/><text x={arrow.b.x+8} y={arrow.b.y-6} textAnchor={arrow.b.x>width*.7?'end':'start'}>{arrow.label}</text></g>}
    {spec.balls.map((b,i)=>b.label&&<text key={i} className="ip-ball-label" x={ball[i].x} y={ball[i].y+5} textAnchor="middle">{b.label}</text>)}
   </svg></div></div>
  <ul className="ip-legend">{spec.key.map(t=><li key={t.tone}><svg width="16" height="16" aria-hidden="true" className="ip-ball" data-tone={t.tone}><circle cx="8" cy="8" r="7"/></svg>{t.label}</li>)}</ul>
  <div className="ip-inspect" role="group" aria-label={say('Turn the model','转动模型')}><label className="ip-probe"><span>{say('Turn','左右')}</span><input type="range" min={-180} max={180} step={2} value={view.yaw} aria-valuetext={`${view.yaw}°`} onChange={e=>setView(v=>({...v,yaw:Number(e.target.value)}))}/></label><label className="ip-probe"><span>{say('Tilt','上下')}</span><input type="range" min={-90} max={90} step={2} value={view.pitch} aria-valuetext={`${view.pitch}°`} onChange={e=>setView(v=>({...v,pitch:Number(e.target.value)}))}/></label></div></Figure>;
}
