import {breaks,valueAt,derivativeAt,rootsIn,type FunctionModel} from '../core/functions';
import {slopes,integrate,convergence,type Cell} from '../core/calculus';
import type {MathState} from '../state';
export interface Point {x:number;y:number}
export interface Viewport {cx:number;cy:number;spanX:number;spanY:number}
export interface Curve {id:string;points:Point[];tone:'function'|'derivative'|'error'}
export interface Segment {id:string;from:Point;to:Point;tone:'secant'|'tangent'|'vector'}
export interface Marker {id:string;point:Point;open?:boolean}
export interface Region {id:string;points:Point[];negative:boolean}
export interface Scene {curves:Curve[];lines:Segment[];markers:Marker[];regions:Region[]}
export const initialViewport:Viewport={cx:0,cy:0,spanX:12,spanY:10};
export function boundViewport(v:Viewport):Viewport{const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,Number.isFinite(n)?n:0));return {cx:clamp(v.cx,-50,50),cy:clamp(v.cy,-50,50),spanX:clamp(v.spanX,.5,80),spanY:clamp(v.spanY,.5,80)};}
export function bounds(v:Viewport){return {left:v.cx-v.spanX/2,right:v.cx+v.spanX/2,bottom:v.cy-v.spanY/2,top:v.cy+v.spanY/2};}
export function zoom(v:Viewport,factor:number):Viewport{return boundViewport({...v,spanX:v.spanX*factor,spanY:v.spanY*factor});}
export function pan(v:Viewport,dx:number,dy:number):Viewport{return boundViewport({...v,cx:v.cx+dx*v.spanX,cy:v.cy+dy*v.spanY});}
export function niceTicks(lo:number,hi:number):number[]{const raw=(hi-lo)/8,power=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].map(n=>n*power).find(n=>n>=raw)??power*10,result:number[]=[];for(let n=Math.ceil(lo/step);n*step<=hi&&result.length<24;n++)result.push(Number((n*step).toPrecision(10)));return result;}
/** Known mathematical breaks are explicit cuts, not a jump-size heuristic. */
export function sampleCurve(p:FunctionModel,v:Viewport,derivative=false):Curve[]{
 const b=bounds(v),cuts=[b.left,...breaks(p).filter(x=>x>b.left&&x<b.right),b.right].sort((a,b)=>a-b),result:Curve[]=[];const evaluate=derivative?derivativeAt:valueAt;
 for(let s=0;s<cuts.length-1;s++){const lo=cuts[s],hi=cuts[s+1],n=Math.max(4,Math.ceil(600*(hi-lo)/v.spanX));let points:Point[]=[];const flush=()=>{if(points.length>1)result.push({id:`${derivative?'d':'f'}-${s}-${result.length}`,points,tone:derivative?'derivative':'function'});points=[];};
  for(let i=0;i<=n;i++){const x=lo+(hi-lo)*i/n;const atCut=breaks(p).some(c=>Math.abs(c-x)<1e-12);const y=atCut?null:evaluate(p,x);if(y===null||Math.abs(y)>1e6){flush();continue;}points.push({x,y});}flush();
 }return result;
}
export function cellRegions(cell:Cell,i:number):Region[]{
 const polygon=(id:string,left:number,right:number,vl:number,vr:number):Region=>({id,negative:vl+vr<0,points:[{x:left,y:0},{x:left,y:vl},{x:right,y:vr},{x:right,y:0}]});
 if(cell.heightLeft*cell.heightRight<0){const crossing=cell.left+(cell.right-cell.left)*Math.abs(cell.heightLeft)/(Math.abs(cell.heightLeft)+Math.abs(cell.heightRight));return [polygon(`cell-${i}-left`,cell.left,crossing,cell.heightLeft,0),polygon(`cell-${i}-right`,crossing,cell.right,0,cell.heightRight)];}
 return [polygon(`cell-${i}`,cell.left,cell.right,cell.heightLeft,cell.heightRight)];
}
const line=(id:string,x:number,y:number,slope:number,v:Viewport,tone:Segment['tone']):Segment=>{const b=bounds(v);return {id,tone,from:{x:b.left,y:y+slope*(b.left-x)},to:{x:b.right,y:y+slope*(b.right-x)}};};
export function buildScene(s:MathState):Scene{
 const p=s.model,scene:Scene={curves:sampleCurve(p,s.viewport),lines:[],markers:[],regions:[]},b=bounds(s.viewport),inspected=valueAt(p,s.probe);
 if(inspected!==null)scene.markers.push({id:'inspection',point:{x:s.probe,y:inspected}});
 const roots=rootsIn(p,b.left,b.right);for(const [i,x]of roots.values.entries())scene.markers.push({id:`root-${i}`,point:{x,y:0}});
 if(p.family==='removable'&&p.scale!==0){const x=p.shift+1/p.scale;scene.markers.push({id:'hole',point:{x,y:2*p.amplitude+p.offset},open:true});}
 if(s.topic==='math-derivatives'){
  const r=slopes(p,s.a,s.h);if(r.point!==null){scene.markers.push({id:'a',point:{x:s.a,y:r.point}});if(r.numerical!==null&&Math.abs(r.numerical)<1e6)scene.lines.push(line('secant',s.a,r.point,r.numerical,s.viewport,'secant'));if(r.analytical!==null&&Math.abs(r.analytical)<1e6)scene.lines.push(line('tangent',s.a,r.point,r.analytical,s.viewport,'tangent'));}
  if(r.neighbor!==null)scene.markers.push({id:'a+h',point:{x:s.a+s.h,y:r.neighbor}});if(s.showDerivative)scene.curves.push(...sampleCurve(p,s.viewport,true));
 }
 if(s.topic==='math-integrals'){const r=integrate(p,s.lower,s.upper,s.subdivisions,s.method);scene.regions=r.cells.flatMap(cellRegions);}
 return scene;
}
export function convergenceScene(s:MathState):{scene:Scene;viewport:Viewport}{const rows=convergence(s.model,s.lower,s.upper,s.method).filter(r=>r.error!==null);const max=Math.max(.001,...rows.map(r=>r.error!));return {scene:{curves:[{id:'errors',tone:'error',points:rows.map(r=>({x:r.n,y:r.error!}))}],markers:[],lines:[],regions:[]},viewport:{cx:130,cy:max/2,spanX:280,spanY:max*1.3}};}
export const emptyScene=():Scene=>({curves:[],lines:[],markers:[],regions:[]});
