import {useId,useState,useRef,type PointerEvent,type ReactNode} from 'react';
import {useSay} from '../../pages/ui';
import {niceTicks} from '../../math/visualization/scene';
import {line} from '../labs/draw';
import {numbers,type Box} from '../sims/sim';
import {ExploreStage,Slider,type StageSize} from '../ui';
import './maths.css';

/** Room for the numbers along the axes, so that they never sit on a line of the picture. */
const M={left:38,right:10,top:10,bottom:26};
export interface View {X:(x:number)=>number;Y:(y:number)=>number;back:(px:number,py:number)=>{x:number;y:number};box:Box;/** Pixels for one unit. */kx:number;ky:number;frame:{x:number;y:number;w:number;h:number}}
/** Places a piece of the plane into a picture. With `equal`, one unit is as long upwards as sideways. */
export function view(b:Box,{width,height}:{width:number;height:number},zoom=1,focus={x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2},equal=true):View{
 const w=width-M.left-M.right,h=height-M.top-M.bottom;let kx=w/(b.x1-b.x0)*zoom,ky=h/(b.y1-b.y0)*zoom;if(equal)kx=ky=Math.min(kx,ky);
 const cx=zoom>1?focus.x:(b.x0+b.x1)/2,cy=zoom>1?focus.y:(b.y0+b.y1)/2,mx=M.left+w/2,my=M.top+h/2;
 return {X:x=>mx+(x-cx)*kx,Y:y=>my-(y-cy)*ky,back:(px,py)=>({x:(px-mx)/kx+cx,y:(my-py)/ky+cy}),box:{x0:cx-w/2/kx,x1:cx+w/2/kx,y0:cy-h/2/ky,y1:cy+h/2/ky},kx,ky,frame:{x:M.left,y:M.top,w,h}};
}
const tick=(n:number)=>String(n).replace('-','−');
/** Grid, axes and numbers. What is drawn inside is cut off at the edge. */
export function Plane({v,width,height,children,grid=true}:{v:View;width:number;height:number;children:ReactNode;grid?:boolean}){
 const id=useId(),{x,y,w,h}=v.frame,thin=(list:number[],k:number,min:number)=>{const gap=list.length>1?(list[1]-list[0])*k:min,n=Math.ceil(min/gap);return n<2?list:list.filter(t=>Math.round(t/(list[1]-list[0]))%n===0);},xs=thin(niceTicks(v.box.x0,v.box.x1),v.kx,42),ys=thin(niceTicks(v.box.y0,v.box.y1),v.ky,26);
 return <><defs><clipPath id={id}><rect x={x} y={y} width={w} height={h}/></clipPath></defs><rect x={x} y={y} width={w} height={h} fill="var(--surface)"/>
  <g clipPath={`url(#${id})`}>{grid&&<path d={xs.map(t=>`M${v.X(t)} ${y}v${h}`).join('')+ys.map(t=>`M${x} ${v.Y(t)}h${w}`).join('')} stroke="var(--border)" fill="none"/>}<path d={`M${v.X(0)} ${y}v${h}M${x} ${v.Y(0)}h${w}`} stroke="var(--border-strong)" strokeWidth={1.5} fill="none"/>{children}</g>
  <g fontSize={12.5} fill="var(--text-muted)">{xs.filter(t=>v.X(t)>x+4&&v.X(t)<x+w-6).map(t=><text key={t} x={v.X(t)} y={y+h+17} textAnchor="middle">{tick(t)}</text>)}{ys.filter(t=>v.Y(t)>y+5&&v.Y(t)<y+h-3).map(t=><text key={t} x={x-6} y={v.Y(t)+4} textAnchor="end">{tick(t)}</text>)}</g></>;
}
/** Words inside a picture, with a rim in the colour of the ground. */
export const Word=({x,y,children,anchor='start'}:{x:number;y:number;children:ReactNode;anchor?:'start'|'middle'|'end'})=><text className="m-word" x={x} y={y} textAnchor={anchor}>{children}</text>;
/** Places a word next to a point and keeps it inside the picture. */
export const Tag=({x,y,width,children}:{x:number;y:number;width:number;children:ReactNode})=><Word x={x>width*.68?x-11:x+11} y={y<34?y+22:y-10} anchor={x>width*.68?'end':'start'}>{children}</Word>;
export const place=(e:PointerEvent<SVGSVGElement>,v:View)=>{const b=e.currentTarget.getBoundingClientRect();return v.back(e.clientX-b.left,e.clientY-b.top);};
/** Reads stored settings of which some are names from a list. */
export function named<P extends object>(like:P,limits:Partial<Record<keyof P,readonly [number,number]>>,lists:Partial<Record<keyof P,readonly string[]>>){
 const names=Object.keys(lists) as (keyof P)[],read=numbers(Object.fromEntries(Object.entries(like).filter(([k])=>!names.includes(k as keyof P))) as Record<string,number>,limits as Record<string,readonly [number,number]>);
 return (v:unknown):P|null=>{const n=read(v);if(!n)return null;const o=v as P,out={...n} as unknown as P;for(const k of names){if(!lists[k]!.includes(o[k] as string))return null;out[k]=o[k];}return out;};
}
/** Settings from the page a unit had before. Most of those pages wrapped them as {version, state}. */
export function earlier<R>(key:string,read:(raw:unknown)=>R):R|null{try{const raw=localStorage.getItem(key);if(raw===null)return null;const v=JSON.parse(raw) as {version?:unknown;state?:unknown}|null;return read(v&&typeof v==='object'&&Object.keys(v).sort().join()==='state,version'&&v.version===1?v.state:v);}catch{return null;}}

type Height=(x:number,y:number)=>number;
/** Lines of equal height on a square grid, joined straight inside each cell. */
export function contours(f:Height,b:Box,levels:readonly number[],v:View,n=48):string{
 const X=(i:number)=>b.x0+(b.x1-b.x0)*i/n,Y=(j:number)=>b.y0+(b.y1-b.y0)*j/n,z=Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,j)=>f(X(i),Y(j))));let d='';
 for(const l of levels)for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],hit:string[]=[];
  for(let k=0;k<4;k++){const [a,p]=c[k],[q,r]=c[(k+1)%4],s=z[a][p],t=z[q][r];if((s<l)!==(t<l)){const u=(l-s)/(t-s);hit.push(`${v.X(X(a)+(X(q)-X(a))*u).toFixed(1)} ${v.Y(Y(p)+(Y(r)-Y(p))*u).toFixed(1)}`);}}
  for(let k=0;k+1<hit.length;k+=2)d+=`M${hit[k]}L${hit[k+1]}`;
 }return d;
}
export const levels=(lo:number,hi:number,n=10)=>Array.from({length:n},(_,i)=>lo+(hi-lo)*(i+.5)/n);
export function reach(f:Height,b:Box,n=24):[number,number]{let lo=Infinity,hi=-Infinity;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const z=f(b.x0+(b.x1-b.x0)*i/n,b.y0+(b.y1-b.y0)*j/n);lo=Math.min(lo,z);hi=Math.max(hi,z);}return [lo,hi];}
/** A map: the darker, the higher, with lines of equal height. */
export function HeightMap({f,box,v,n=24}:{f:Height;box:Box;v:View;n?:number}){
 const [lo,hi]=reach(f,box),w=(box.x1-box.x0)/n,h=(box.y1-box.y0)/n,bands=Array.from({length:10},()=>'');
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=box.x0+i*w,y=box.y0+j*h,k=hi>lo?Math.min(9,Math.floor((f(x+w/2,y+h/2)-lo)/(hi-lo)*10)):0;bands[Math.max(0,k)]+=`M${v.X(x).toFixed(2)} ${v.Y(y+h).toFixed(2)}h${(w*v.kx).toFixed(2)}v${(h*v.ky).toFixed(2)}h${(-w*v.kx).toFixed(2)}z`;}
 return <g>{bands.map((d,i)=>d&&<path key={i} d={d} fill="var(--accent)" fillOpacity={.04+i*.05} shapeRendering="crispEdges"/>)}<path d={contours(f,box,levels(lo,hi),v)} fill="none" stroke="var(--accent)" strokeOpacity={.75} strokeWidth={1.2}/></g>;
}
/** The same landscape seen from the side. Drag it, or use the two sliders. */
export function Hill({f,box,name,point,path=[]}:{f:Height;box:Box;name:string;point?:{x:number;y:number};path?:readonly {x:number;y:number}[]}){
 const {say}=useSay(),[turn,setTurn]=useState(35),[tilt,setTilt]=useState(30),drag=useRef<{x:number;y:number;turn:number;tilt:number}|null>(null);
 return <section className="m-hill"><ExploreStage label={name} summary={say('Drag to turn it, or use the sliders.','拖动可以旋转，也可以用滑块。')} ratio={.6} minHeight={240} maxHeight={360}>{({width,height}:StageSize)=>{
  const n=18,[lo,hi]=reach(f,box),half=(box.x1-box.x0)/2,mx=(box.x0+box.x1)/2,my=(box.y0+box.y1)/2,a=turn*Math.PI/180,b=tilt*Math.PI/180,k=Math.min(width/3.1,height/2.3),up=hi>lo?1.1/(hi-lo):0,
   at=(x:number,y:number,z=f(x,y))=>{const p=(x-mx)/half,q=(y-my)/half,r=(Math.max(lo,Math.min(hi,z))-(lo+hi)/2)*up,s=p*Math.cos(a)-q*Math.sin(a),deep=p*Math.sin(a)+q*Math.cos(a);return {x:width/2+s*k,y:height/2-(deep*Math.sin(b)+r*Math.cos(b))*k,deep};},
   X=(i:number)=>box.x0+(box.x1-box.x0)*i/n,Y=(j:number)=>box.y0+(box.y1-box.y0)*j/n,cells=Array.from({length:n*n},(_,c)=>{const i=c%n,j=Math.floor(c/n),pts=[at(X(i),Y(j)),at(X(i+1),Y(j)),at(X(i+1),Y(j+1)),at(X(i),Y(j+1))];return {c,pts,deep:pts.reduce((s,q)=>s+q.deep,0),z:hi>lo?(f(X(i+.5),Y(j+.5))-lo)/(hi-lo):0};}).sort((p,q)=>q.deep-p.deep),
   here=point&&at(point.x,point.y),walk=path.length>1&&line(path.map(q=>{const r=at(q.x,q.y);return [r.x,r.y] as const;}));
  return <svg className="m-turn" width={width} height={height} aria-hidden="true" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,turn,tilt};}} onPointerMove={e=>{const d=drag.current;if(!d)return;setTurn(((Math.round(d.turn+(e.clientX-d.x)*.5))%360+360)%360);setTilt(Math.max(5,Math.min(85,Math.round(d.tilt+(e.clientY-d.y)*.4))));}} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
   {cells.map(({c,pts,z})=><g key={c}><path d={line(pts.map(q=>[q.x,q.y] as const))+'z'} fill="var(--surface)"/><path d={line(pts.map(q=>[q.x,q.y] as const))+'z'} fill="var(--accent)" fillOpacity={.08+.6*z} stroke="var(--accent)" strokeOpacity={.5} strokeWidth={.7}/></g>)}
   {walk&&<path d={walk} fill="none" stroke="var(--text)" strokeWidth={2.5}/>}{here&&<circle cx={here.x} cy={here.y} r={6} fill="var(--warning)" stroke="var(--surface)" strokeWidth={2}/>}</svg>;}}</ExploreStage>
  <div className="u-controls"><Slider label={say('Turn the view','旋转视角')} value={turn} min={0} max={360} step={5} format={{unit:'°'}} onChange={setTurn}/><Slider label={say('Tilt the view','抬高视角')} value={tilt} min={5} max={85} step={5} format={{unit:'°'}} onChange={setTilt}/></div></section>;
}
