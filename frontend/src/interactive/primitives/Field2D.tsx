import {useEffect,useRef,useState,type PointerEvent} from 'react';
import {arr,checkShape,int,num,obj,oneOf,str} from './schema';
import {axisProblems,axisSchema,axisTitle,Figure,fmt,Invalid,Probe,sayer,ticks,useThemeVersion,useValid,useWidth,withUnit,type Axis,type PrimitiveProps} from './kit';
import type {Lang} from '../player/types';

/** Values on a regular grid, one per cell, rows from the lowest y upward. `vectors` (same layout, optional) draws a vector field on top. */
export interface Field2DSpec {x:Axis;y:Axis;nx:number;ny:number;values:number[];quantity:{label:string;unit?:string};/** Diverging puts zero at the neutral midpoint. Light is brightness from 0 to 1, dark to bright in both themes. */scale:'sequential'|'diverging'|'light';vectors?:{u:number[];v:number[];label:string}}
const MAX=128*128,schema=obj({x:axisSchema,y:axisSchema,nx:int(2,128),ny:int(2,128),values:arr(num(),MAX,4),quantity:obj({label:str(60),unit:str(20)},['label']),scale:oneOf('sequential','diverging','light'),vectors:obj({u:arr(num(),MAX),v:arr(num(),MAX),label:str(60)})},['x','y','nx','ny','values','quantity','scale']);
export const checkField2D=(s:Field2DSpec)=>checkShape('field-2d',schema,s,v=>[...axisProblems('$.x',v.x),...axisProblems('$.y',v.y),...(v.scale==='light'&&v.values.some(x=>x<0||x>1)?['$.values: brightness goes from 0 to 1']:[]),...(v.x.scale==='log'||v.y.scale==='log'?['$: field axes are linear']:[]),
 ...([v.values,...(v.vectors?[v.vectors.u,v.vectors.v]:[])].every(a=>a.length===v.nx*v.ny)?[]:['$: expected nx × ny values'])]);
const extremes=(a:readonly number[])=>{let lo=0,hi=0;for(let i=1;i<a.length;i++){if(a[i]<a[lo])lo=i;if(a[i]>a[hi])hi=i;}return {lo,hi};};
/** Centre of cell i in data units. */
const cell=(s:Field2DSpec,i:number)=>({x:s.x.min+(i%s.nx+.5)*(s.x.max-s.x.min)/s.nx,y:s.y.min+(Math.floor(i/s.nx)+.5)*(s.y.max-s.y.min)/s.ny});
export function summarizeField(s:Field2DSpec,lang:Lang){
 const say=sayer(lang),{lo,hi}=extremes(s.values),v=(i:number)=>withUnit(s.values[i],s.quantity.unit,3),p=(i:number)=>{const c=cell(s,i);return `(${fmt(c.x,3)}, ${fmt(c.y,3)})`;};
 const flat=s.values[lo]===s.values[hi];
 return (flat?say(`${s.quantity.label} is ${v(lo)} everywhere.`,`${s.quantity.label}处处为 ${v(lo)}。`):say(`${s.quantity.label} runs from ${v(lo)} at ${p(lo)} to ${v(hi)} at ${p(hi)}.`,`${s.quantity.label}最低 ${v(lo)}，在 ${p(lo)}；最高 ${v(hi)}，在 ${p(hi)}。`))+(s.vectors?say(` Arrows show ${s.vectors.label}.`,`箭头表示${s.vectors.label}。`):'');
}
type RGB=[number,number,number];
const hex=(name:string,fallback:RGB):RGB=>{let h=getComputedStyle(document.documentElement).getPropertyValue(name).trim().slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');const n=parseInt(h,16);return h.length===6&&Number.isFinite(n)?[n>>16,n>>8&255,n&255]:fallback;};
const mix=(stops:RGB[],p:number):RGB=>{const q=Math.max(0,Math.min(1,p))*(stops.length-1),i=Math.min(stops.length-2,Math.floor(q)),f=q-i;return stops[i].map((c,k)=>Math.round(c+(stops[i+1][k]-c)*f)) as RGB;};
export function Field2D({spec:raw,lang,label}:PrimitiveProps<Field2DSpec>){
 const {spec,error}=useValid(checkField2D,raw),{ref,width}=useWidth(560,620),canvas=useRef<HTMLCanvasElement>(null),theme=useThemeVersion(),[at,setAt]=useState<number|null>(null),say=sayer(lang);
 const {lo,hi}=spec?extremes(spec.values):{lo:0,hi:0},a=spec?.values[lo]??0,b=spec?.values[hi]??1,big=Math.max(Math.abs(a),Math.abs(b))||1,range:[number,number]=spec?.scale==='light'?[0,1]:spec?.scale==='diverging'?[-big,big]:[a,b>a?b:a+1];
 useEffect(()=>{
  const c=canvas.current;if(!c||!spec)return;const g=c.getContext?.('2d');if(!g)return;
  // Both ramps change lightness steadily in one direction from their neutral end, in either theme.
  const stops:RGB[]=spec.scale==='light'?[[8,10,20],[120,110,190],[255,255,255]]:spec.scale==='sequential'?[hex('--surface-2',[28,40,58]),hex('--accent',[157,139,255]),hex('--text',[231,237,248])]:[hex('--subject-math',[92,165,255]),hex('--surface-2',[28,40,58]),hex('--subject-ml',[245,186,103])];
  const lut=Array.from({length:256},(_,i)=>mix(stops,i/255)),img=g.createImageData(spec.nx,spec.ny);
  for(let r=0;r<spec.ny;r++)for(let k=0;k<spec.nx;k++){const q=lut[Math.round((spec.values[r*spec.nx+k]-range[0])/(range[1]-range[0])*255)],o=((spec.ny-1-r)*spec.nx+k)*4;img.data[o]=q[0];img.data[o+1]=q[1];img.data[o+2]=q[2];img.data[o+3]=255;}
  g.putImageData(img,0,0);
 },[spec,theme,range[0],range[1]]); // eslint-disable-line react-hooks/exhaustive-deps
 if(!spec)return <Invalid error={error}/>;
 const L=50,B=44,T=8,R=10,sx=spec.x.max-spec.x.min,sy=spec.y.max-spec.y.min,PW=Math.min(width-L-R,440*Math.max(sx/sy,.4)),PH=Math.min(440,Math.max(90,PW*sy/sx)),text=summarizeField(spec,lang),X=(v:number)=>L+(v-spec.x.min)/sx*PW,Y=(v:number)=>T+(1-(v-spec.y.min)/sy)*PH;
 const shown=at??0,p=cell(spec,shown),reading=`${axisTitle(spec.x)} ${fmt(p.x,3)}, ${axisTitle(spec.y)} ${fmt(p.y,3)}: ${withUnit(spec.values[shown],spec.quantity.unit)}`;
 const hover=(e:PointerEvent<SVGSVGElement>)=>{const r=e.currentTarget.getBoundingClientRect(),c=Math.floor(((e.clientX-r.left)*(L+PW+R)/r.width-L)/PW*spec.nx),y=Math.floor((1-((e.clientY-r.top)*(T+PH+B)/r.height-T)/PH)*spec.ny);setAt(c>=0&&c<spec.nx&&y>=0&&y<spec.ny?y*spec.nx+c:null);};
 const every=Math.max(1,Math.ceil(spec.nx/(PW/24))),everyY=Math.max(1,Math.ceil(spec.ny/(PH/24))),vec=spec.vectors,longest=vec?Math.max(1e-300,...vec.u.map((u,i)=>Math.hypot(u,vec.v[i]))):1,arrows:number[]=[];
 if(vec)for(let r=everyY>>1;r<spec.ny;r+=everyY)for(let c=every>>1;c<spec.nx;c+=every)arrows.push(r*spec.nx+c);
 return <Figure label={label} summary={text} className="ip-field"><div ref={ref}><div className="ip-field-box" style={{width:L+PW+R,height:T+PH+B}}>
  <canvas ref={canvas} data-labels="[]" width={spec.nx} height={spec.ny} aria-hidden="true" style={{left:L,top:T,width:PW,height:PH}}/>
  <svg width={L+PW+R} height={T+PH+B} role="img" aria-label={text} onPointerMove={hover} onPointerLeave={()=>setAt(null)}>
   {ticks(spec.x,4).map(t=><g key={t}><line className="ip-axis" x1={X(t)} x2={X(t)} y1={T+PH} y2={T+PH+4}/><text className="ip-tick" x={X(t)} y={T+PH+17} textAnchor="middle">{fmt(t)}</text></g>)}
   {ticks(spec.y,4).map(t=><g key={t}><line className="ip-axis" x1={L-4} x2={L} y1={Y(t)} y2={Y(t)}/><text className="ip-tick" x={L-7} y={Y(t)+4} textAnchor="end">{fmt(t)}</text></g>)}
   <rect className="ip-axis" x={L} y={T} width={PW} height={PH}/><text className="ip-axis-title" x={L+PW/2} y={T+PH+37} textAnchor="middle">{axisTitle(spec.x)}</text><text className="ip-axis-title" transform={`translate(12 ${T+PH/2}) rotate(-90)`} textAnchor="middle">{axisTitle(spec.y)}</text>
   {arrows.map(i=>{const m=Math.hypot(vec!.u[i],vec!.v[i]);if(!m)return null;const n=5+13*m/longest,dx=vec!.u[i]/m*n,dy=-vec!.v[i]/m*n,c=cell(spec,i);return <path key={i} className="ip-vector ip-vector-strong" d={`M${X(c.x)-dx/2},${Y(c.y)-dy/2}l${dx},${dy}m${-dx*.4-dy*.25},${-dy*.4+dx*.25}L${X(c.x)+dx/2},${Y(c.y)+dy/2}l${-dx*.4+dy*.25},${-dy*.4-dx*.25}`}/>;})}
   {at!==null&&<rect className="ip-field-cursor" x={X(p.x)-Math.max(8,PW/spec.nx)/2} y={Y(p.y)-Math.max(8,PH/spec.ny)/2} width={Math.max(8,PW/spec.nx)} height={Math.max(8,PH/spec.ny)}/>}
  </svg></div></div>
  <div className="ip-colorbar" data-scale={spec.scale}><span>{withUnit(range[0],spec.quantity.unit,3)}</span><i aria-hidden="true"/><span>{withUnit(range[1],spec.quantity.unit,3)}</span><b>{spec.quantity.label}</b></div>
  <div className="ip-inspect"><Probe label={say(`Position along ${spec.x.label}`,`${spec.x.label}方向位置`)} max={spec.nx-1} value={shown%spec.nx} onChange={c=>setAt(Math.floor(shown/spec.nx)*spec.nx+c)} text={reading}/><Probe label={say(`Position along ${spec.y.label}`,`${spec.y.label}方向位置`)} max={spec.ny-1} value={Math.floor(shown/spec.nx)} onChange={r=>setAt(r*spec.nx+shown%spec.nx)} text={reading}/><output>{at===null?say('Move over the field to read values.','在图上移动可读取数值。'):reading}</output></div>
 </Figure>;
}
