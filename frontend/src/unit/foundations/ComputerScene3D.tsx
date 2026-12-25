import {useEffect,useRef,type RefObject} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {disposeObjects} from '../../computerTwin/Scene';
import {installCameraInteraction} from '../../visualization/cameraInteraction';
import type {Look,Scene3DActions} from './Computer3D';
import {boxesOf,wires} from './parts';

interface Props {look:Look;picked:string|null;alone:boolean;apart:boolean;names:(id:string)=>string;width:number;height:number;label:string;actions:RefObject<Scene3DActions|null>;onPick:(id:string)=>void;/** The list takes over when 3D is not possible. */onFail:()=>void}
const HOME={inside:[6,7,8],board:[8,9,10]} as const;
/** Draws only when something changes, and frees everything it made. */
export default function ComputerScene3D(p:Props){
 const host=useRef<HTMLDivElement>(null),layer=useRef<HTMLDivElement>(null),now=useRef(p),kit=useRef<{renderer:T.WebGLRenderer;camera:T.PerspectiveCamera;model:T.Group;draw:()=>void;tags:Map<string,HTMLElement>}|null>(null);now.current=p;const {look:{kind}}=p,{actions}=p;
 useEffect(()=>{
  const el=host.current!;let renderer:T.WebGLRenderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{now.current.onFail();return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));const canvas=renderer.domElement;canvas.setAttribute('role','img');canvas.tabIndex=0;el.prepend(canvas);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,100),model=new T.Group(),sun=new T.DirectionalLight(0xffffff,2.2),home=HOME[kind],tags=new Map<string,HTMLElement>();sun.position.set(3,8,5);scene.add(model,sun,new T.AmbientLight(0xffffff,1.6));
  let raf=0,stopped=false;const at=new T.Vector3();
  // Names stand next to the parts. A name that would cover another one is left out; the list has them all.
  const paint=()=>{raf=0;if(stopped)return;renderer.render(scene,camera);const taken:[number,number,number][]=[];for(const [id,tag] of tags){const m=model.getObjectByName(id);if(!m){tag.hidden=true;continue;}m.getWorldPosition(at).project(camera);const {width:w,height:h}=now.current,half=tag.textContent!.length*(/[\u4e00-\u9fff]/.test(tag.textContent!)?7.5:4.2)+8,x=Math.max(half,Math.min(w-half,(at.x+1)*w/2)),y=(1-at.y)*h/2-14,free=y>12&&y<h-12&&taken.every(([a,b,c])=>Math.abs(a-x)>half+c||Math.abs(b-y)>26);tag.hidden=!free;if(free){taken.push([x,y,half]);tag.style.transform=`translate(${x-half}px,${y-12}px)`;tag.style.width=`${half*2}px`;}}};
  const draw=()=>{if(!raf&&!stopped)raf=requestAnimationFrame(paint);};
  const controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.enablePan=false;controls.minDistance=5;controls.maxDistance=30;controls.addEventListener('change',draw);
  const reset=()=>{camera.position.set(home[0],home[1],home[2]);controls.target.set(0,1,0);},camera3=installCameraInteraction(el,camera,controls,draw,reset);reset();controls.update();
  const turn=(d:number)=>{camera.position.sub(controls.target).applyAxisAngle(new T.Vector3(0,1,0),d*Math.PI/180).add(controls.target);controls.update();draw();};
  actions.current={...camera3.actions,turn};kit.current={renderer,camera,model,draw,tags};
  const ray=new T.Raycaster(),mouse=new T.Vector2();let from:[number,number]|null=null;
  const down=(e:PointerEvent)=>{from=[e.clientX,e.clientY];},up=(e:PointerEvent)=>{if(!from||Math.hypot(e.clientX-from[0],e.clientY-from[1])>5)return;from=null;const r=canvas.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);const hit=ray.intersectObjects(model.children.filter(o=>o.name&&!o.userData.ghost),false)[0];if(hit)now.current.onPick(hit.object.name);};
  const key=(e:KeyboardEvent)=>{const d=e.key==='ArrowLeft'?-15:e.key==='ArrowRight'?15:0;if(d){e.preventDefault();turn(d);}},lost=(e:Event)=>{e.preventDefault();stopped=true;now.current.onFail();};
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up);canvas.addEventListener('keydown',key);canvas.addEventListener('webglcontextlost',lost);
  return()=>{stopped=true;cancelAnimationFrame(raf);camera3.dispose();actions.current=null;kit.current=null;controls.removeEventListener('change',draw);controls.dispose();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('keydown',key);canvas.removeEventListener('webglcontextlost',lost);disposeObjects(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove();tags.forEach(t=>t.remove());};
 },[actions,kind]);
 useEffect(()=>{const k=kit.current;if(!k)return;k.renderer.setSize(p.width,p.height);k.camera.aspect=p.width/p.height;k.camera.updateProjectionMatrix();k.draw();},[p.width,p.height,kind]);
 const flows=p.look.flows.map(f=>f.join('>')).join(),active=p.look.active.join();
 useEffect(()=>{const k=kit.current;if(!k)return;const {look,picked,alone,apart,names}=now.current;k.renderer.domElement.setAttribute('aria-label',p.label);disposeObjects(k.model);k.model.clear();
  const css=getComputedStyle(host.current!),paint=(n:string)=>new T.Color(css.getPropertyValue(n).trim()||'#888'),box=new T.BoxGeometry(1,1,1),rod=new T.CylinderGeometry(1,1,1,8),tip=new T.ConeGeometry(.12,.3,10),all=boxesOf(look.kind),place=(id:string)=>{const b=all.find(x=>x.id===id)!;return new T.Vector3(b.position[0],b.position[1]+(apart?b.lift:0),b.position[2]);};
  const tone={on:paint('--accent'),pick:paint('--warning'),off:paint('--text-muted'),wire:paint('--border-strong')};
  for(const b of all){if(alone&&picked&&b.id!==picked)continue;const on=look.active.includes(b.id),m=new T.Mesh(box,new T.MeshStandardMaterial({color:b.id===picked?tone.pick:on?tone.on:tone.off,roughness:.65,metalness:.15,transparent:!!b.ghost||b.size[1]<=.15,opacity:b.ghost?.08:b.size[1]<=.15?.55:1,depthWrite:!b.ghost}));m.name=b.id;m.userData.ghost=b.ghost;m.position.copy(place(b.id));m.scale.set(...b.size);k.model.add(m);}
  const join=(a:string,b:string,r:number,color:T.Color,arrow:boolean)=>{const p0=place(a),p1=place(b),d=p1.clone().sub(p0),len=d.length();if(len<.01)return;const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),m=new T.Mesh(rod,new T.MeshBasicMaterial({color}));m.position.copy(p0).addScaledVector(d,.5);m.scale.set(r,len,r);m.quaternion.copy(q);k.model.add(m);if(arrow){const c=new T.Mesh(tip,new T.MeshBasicMaterial({color}));c.position.copy(p0).addScaledVector(d,.62);c.quaternion.copy(q);k.model.add(c);}};
  if(!(alone&&picked)){for(const [a,b] of wires(look.kind))join(a,b,.012,tone.wire,false);for(const [a,b] of look.flows)join(a,b,.035,tone.pick,true);}
  k.tags.forEach(t=>t.remove());k.tags.clear();for(const id of [...new Set([...(picked?[picked]:[]),...look.active])]){const t=document.createElement('span');t.textContent=names(id);t.setAttribute('aria-hidden','true');if(id===picked)t.dataset.picked='true';layer.current!.append(t);k.tags.set(id,t);}
  k.draw();},[p.picked,p.alone,p.apart,p.label,flows,active,kind]);
 return <div ref={host} className="f-scene"><div ref={layer} className="f-tags"/></div>;
}
