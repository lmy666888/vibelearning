import {useEffect,useRef,type RefObject} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {installCameraInteraction,type CameraActions} from '../../visualization/cameraInteraction';
import {disposeObjects} from '../../computerTwin/Scene';
import type {Frame} from './fieldModel';

export interface SceneActions extends CameraActions {turn:(degrees:number)=>void}
interface Props {frame:Frame;show:{field:boolean;force:boolean;motion:boolean;trail:boolean};height:number;width:number;label:string;actions:RefObject<SceneActions|null>;/** The drawing takes over when 3D is not possible. */onFail:()=>void}
const SIZE=8,HOME:[number,number,number]=[4.5,4,12];
/** The flat picture with depth. Draws only when something changes and frees everything it made. */
export default function FieldScene3D({frame,show,height,width,label,actions,onFail}:Props){
 const host=useRef<HTMLDivElement>(null),kit=useRef<{renderer:T.WebGLRenderer;scene:T.Scene;camera:T.PerspectiveCamera;model:T.Group;draw:()=>void}|null>(null),fail=useRef(onFail);fail.current=onFail;
 useEffect(()=>{
  const el=host.current!;let renderer:T.WebGLRenderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{fail.current();return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));const canvas=renderer.domElement;canvas.setAttribute('role','img');canvas.tabIndex=0;el.appendChild(canvas);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,100),model=new T.Group(),sun=new T.DirectionalLight(0xffffff,2.2);camera.position.set(...HOME);sun.position.set(-3,6,5);scene.add(model,sun,new T.AmbientLight(0xffffff,1.4));
  let raf=0,stopped=false;const draw=()=>{if(!raf&&!stopped)raf=requestAnimationFrame(()=>{raf=0;if(!stopped)renderer.render(scene,camera);});};
  const controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.enablePan=false;controls.minDistance=5;controls.maxDistance=30;controls.addEventListener('change',draw);
  const camera3=installCameraInteraction(el,camera,controls,draw,()=>{camera.position.set(...HOME);controls.target.set(0,0,0);});
  const turn=(d:number)=>{camera.position.sub(controls.target).applyAxisAngle(new T.Vector3(0,1,0),d*Math.PI/180).add(controls.target);controls.update();draw();};
  actions.current={...camera3.actions,turn};kit.current={renderer,scene,camera,model,draw};
  const key=(e:KeyboardEvent)=>{const d=e.key==='ArrowLeft'?-15:e.key==='ArrowRight'?15:0;if(d){e.preventDefault();turn(d);}},lost=(e:Event)=>{e.preventDefault();stopped=true;fail.current();};
  canvas.addEventListener('keydown',key);canvas.addEventListener('webglcontextlost',lost);
  return()=>{stopped=true;cancelAnimationFrame(raf);camera3.dispose();actions.current=null;kit.current=null;controls.removeEventListener('change',draw);controls.dispose();canvas.removeEventListener('keydown',key);canvas.removeEventListener('webglcontextlost',lost);disposeObjects(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove();};
 },[actions]);
 useEffect(()=>{const k=kit.current;if(!k)return;k.renderer.setSize(width,height);k.camera.aspect=width/height;k.camera.updateProjectionMatrix();k.draw();},[width,height]);
 useEffect(()=>{const k=kit.current;if(!k)return;k.renderer.domElement.setAttribute('aria-label',label);
  disposeObjects(k.model);k.model.clear();const css=getComputedStyle(host.current!),paint=(n:string)=>new T.Color(css.getPropertyValue(n).trim()||'#888');
  const {box}=frame,scale=SIZE/Math.max(box.x1-box.x0,box.y1-box.y0),cx=(box.x0+box.x1)/2,cy=(box.y0+box.y1)/2,p=(x:number,y:number,z=0)=>new T.Vector3((x-cx)*scale,(y-cy)*scale,z);
  const line=(pts:T.Vector3[],color:T.Color,dashed=false)=>{const g=new T.BufferGeometry().setFromPoints(pts),l=new T.Line(g,dashed?new T.LineDashedMaterial({color,dashSize:.15,gapSize:.12}):new T.LineBasicMaterial({color}));if(dashed)l.computeLineDistances();k.model.add(l);};
  const arrow=(from:T.Vector3,x:number,y:number,length:number,color:T.Color,thick:number)=>{const d=new T.Vector3(x,y,0).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),m=new T.MeshStandardMaterial({color,roughness:.6}),shaft=new T.Mesh(new T.CylinderGeometry(thick,thick,length*.75,8),m),tip=new T.Mesh(new T.ConeGeometry(thick*2.8,length*.25,12),m);shaft.position.copy(from).addScaledVector(d,length*.375);tip.position.copy(from).addScaledVector(d,length*.875);shaft.quaternion.copy(q);tip.quaternion.copy(q);k.model.add(shaft,tip);};
  const s=frame.setup,now=frame.now,at=p(now.x,now.y);
  if(show.field&&(s.ex||s.ey))for(const z of [-2,2])for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)arrow(new T.Vector3(i*1.9,j*2,z),s.ex,s.ey,.9,paint('--text-muted'),.022);
  if(show.trail&&frame.done.length>1){const pts=frame.done.map(q=>p(q.x,q.y));if(pts[0].distanceTo(pts[pts.length-1])>.01||pts.some(q=>q.distanceTo(pts[0])>.01))k.model.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),80,.045,8),new T.MeshStandardMaterial({color:paint('--accent')})));}
  if(frame.kept.length>1)line(frame.kept.map(q=>p(q.x,q.y)),paint('--text-muted'),true);
  if(frame.target){const ring=new T.Mesh(new T.TorusGeometry(Math.max(.18,frame.target.near*scale),.05,10,32),new T.MeshStandardMaterial({color:paint('--success')}));ring.position.copy(p(frame.target.x,frame.target.y));ring.rotation.y=Math.PI/2;k.model.add(ring);}
  const ball=new T.Mesh(new T.SphereGeometry(.24,28,20),new T.MeshStandardMaterial({color:paint(s.q>0?'--subject-physics':s.q<0?'--subject-math':'--text-muted'),roughness:.4}));ball.position.copy(at);k.model.add(ball);
  if(show.force&&now.f)arrow(at,now.fx,now.fy,1.5,paint('--warning'),.06);if(show.motion&&now.speed)arrow(at,now.vx,now.vy,1.5,paint('--subject-math'),.05);
  const grid=new T.GridHelper(SIZE*1.25,10,paint('--border-strong'),paint('--border'));grid.position.y=-SIZE/2.4;k.model.add(grid);k.draw();
 },[frame,show,label]);
 return <div ref={host} style={{width,height}}/>;
}
