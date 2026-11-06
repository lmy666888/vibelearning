import {installCameraInteraction,type CameraActions} from '../../visualization/cameraInteraction';
import {CameraControls} from '../../visualization/CameraControls';
import {disposeObjects} from '../../computerTwin/Scene';
import {useEffect,useRef,useState} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {surface,tangentPlane,type SurfaceId,type Point} from './core';
interface Props {id:SurfaceId;point:Point;scale:number;locale:'en'|'zh-CN';path?:readonly Point[];onSelect:(point:Point)=>void}
/** On-demand rendering. Meshes, controls, observers, listeners and context all have explicit ownership. */
export default function Surface3D({id,point,scale,locale,path=[],onSelect}:Props){
 const actions=useRef<CameraActions|null>(null),rebuild=useRef<()=>void>(()=>{}),settings=useRef({id,point,scale,path}),view=useRef<{position:[number,number,number];target:[number,number,number]}|null>(null);
 const host=useRef<HTMLDivElement>(null),[failed,setFailed]=useState(false),latest=useRef(onSelect);latest.current=onSelect;settings.current={id,point,scale,path};
 useEffect(()=>{
  const el=host.current!;let renderer:T.WebGLRenderer;
  try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{setFailed(true);return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0x101d2c);const canvas=renderer.domElement;canvas.dataset.surfaceWebgl='true';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',locale==='zh-CN'?'可旋转三维曲面':'Rotatable 3D surface');canvas.tabIndex=0;el.appendChild(canvas);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.1,100);camera.position.set(...(view.current?.position??[8,7,9] as [number,number,number]));const controls=new OrbitControls(camera,canvas);if(view.current)controls.target.set(...view.current.target);controls.update();controls.enableDamping=false;controls.minDistance=3;controls.maxDistance=30;controls.listenToKeyEvents(canvas);
  scene.add(new T.HemisphereLight(0xffffff,0x294558,2.5));const light=new T.DirectionalLight(0xffffff,2);light.position.set(3,8,4);scene.add(light);
  let mesh:T.Mesh;let group=new T.Group();scene.add(group);
  const build=()=>{disposeObjects(group);scene.remove(group);group=new T.Group();scene.add(group);
  const {id,point,scale,path}=settings.current;const n=32,positions:number[]=[],colors:number[]=[],indices:number[]=[];const height=(x:number,y:number)=>surface(id,x,y,scale).value;
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=-3+6*i/n,y=-3+6*j/n,z=height(x,y);positions.push(x,z*.22,y);const color=new T.Color().setHSL(.58-.3*Math.min(1,Math.max(0,(z+10)/30)),.65,.5);colors.push(color.r,color.g,color.b);if(i<n&&j<n){const a=i*(n+1)+j,b=a+n+1;indices.push(a,b,a+1,b,b+1,a+1);}}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.75}));group.add(mesh);
  const line=(points:T.Vector3[],color:number)=>{const g=new T.BufferGeometry().setFromPoints(points),m=new T.LineBasicMaterial({color});group.add(new T.Line(g,m));};
  for(const axis of [0,1])line(Array.from({length:65},(_,i)=>{const t=-3+6*i/64,x=axis?point[0]:t,y=axis?t:point[1];return new T.Vector3(x,height(x,y)*.22+.015,y);}),axis?0xfb92bd:0xfbbf24);
  const p=surface(id,...point,scale),plane=new T.PlaneGeometry(1.4,1.4,1,1),a=plane.getAttribute('position');for(let i=0;i<a.count;i++){const x=point[0]+a.getX(i),y=point[1]+a.getY(i);a.setXYZ(i,x,.22*tangentPlane(id,point,[x,y],scale)+.02,y);}plane.computeVertexNormals();group.add(new T.Mesh(plane,new T.MeshBasicMaterial({color:0xc4a2ff,side:T.DoubleSide,transparent:true,opacity:.45})));
  const origin=new T.Vector3(point[0],.22*p.value+.08,point[1]),dir=new T.Vector3(p.gradient[0],0,p.gradient[1]);if(dir.length()>1e-8)group.add(new T.ArrowHelper(dir.normalize(),origin,1,0x72d9d2,.2,.12));
  const marker=new T.Mesh(new T.SphereGeometry(.09,10,8),new T.MeshBasicMaterial({color:0xffffff}));marker.position.copy(origin);group.add(marker);
  if(id!=='wave'){const cp=id==='regression'?[1,0]:[0,0],m=new T.Mesh(new T.SphereGeometry(.08,10,8),new T.MeshBasicMaterial({color:0xff8e8e}));m.position.set(cp[0],height(cp[0],cp[1])*.22+.04,cp[1]);group.add(m);}
  // Projected contour segments; finite grid interpolation is visualization, never a symbolic proof.
  for(const level of id==='wave'?[-.75,-.25,.25,.75].map(v=>v*scale):[-4,0,1,2,4,8].map(v=>v*scale)){
   const pts:T.Vector3[]=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const corners=[[-3+6*i/n,-3+6*j/n],[-3+6*(i+1)/n,-3+6*j/n],[-3+6*(i+1)/n,-3+6*(j+1)/n],[-3+6*i/n,-3+6*(j+1)/n]];const hits:T.Vector3[]=[];for(let k=0;k<4;k++){const u=corners[k],v=corners[(k+1)%4],zu=height(u[0],u[1]),zv=height(v[0],v[1]);if((zu<level)!==(zv<level)){const f=(level-zu)/(zv-zu);hits.push(new T.Vector3(u[0]+f*(v[0]-u[0]),-2.5,u[1]+f*(v[1]-u[1])));}}for(let k=0;k+1<hits.length;k+=2)pts.push(hits[k],hits[k+1]);}
   group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x6ac6cf})));
  }
  if(path.length>1)line(path.filter(p=>p.every(v=>Math.abs(v)<=3)).map(p=>new T.Vector3(p[0],height(...p)*.22+.08,p[1])),0xffffff);
  const axes=new T.AxesHelper(3);group.add(axes);invalidate();};
  let frame=0,stopped=false;const draw=()=>{frame=0;if(!stopped&&!document.hidden)renderer.render(scene,camera);},invalidate=()=>{if(!stopped&&!frame)frame=requestAnimationFrame(draw);};controls.addEventListener('change',invalidate);const interaction=installCameraInteraction(el,camera,controls,invalidate,()=>{camera.position.set(8,7,9);controls.target.set(0,0,0);});actions.current=interaction.actions;rebuild.current=build;build();
  const resize=new ResizeObserver(()=>{const r=el.getBoundingClientRect();if(r.width&&r.height){renderer.setSize(r.width,r.height);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();invalidate();}});resize.observe(el);
  const ray=new T.Raycaster();let down:Point|null=null;
  const onDown=(e:PointerEvent)=>{down=[e.clientX,e.clientY];},onUp=(e:PointerEvent)=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5){down=null;return;}down=null;const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera);const hit=ray.intersectObject(mesh)[0];if(hit)latest.current([Number(hit.point.x.toFixed(3)),Number(hit.point.z.toFixed(3))]);},lost=(e:Event)=>{e.preventDefault();setFailed(true);stopped=true;cancelAnimationFrame(frame);};
  canvas.addEventListener('pointerdown',onDown);canvas.addEventListener('pointerup',onUp);canvas.addEventListener('webglcontextlost',lost);document.addEventListener('visibilitychange',invalidate);invalidate();
  return()=>{interaction.dispose();actions.current=null;rebuild.current=()=>{};view.current={position:camera.position.toArray(),target:controls.target.toArray()};stopped=true;cancelAnimationFrame(frame);resize.disconnect();controls.removeEventListener('change',invalidate);controls.dispose();canvas.removeEventListener('pointerdown',onDown);canvas.removeEventListener('pointerup',onUp);canvas.removeEventListener('webglcontextlost',lost);document.removeEventListener('visibilitychange',invalidate);const gs=new Set<T.BufferGeometry>(),ms=new Set<T.Material>();scene.traverse(o=>{const m=o as T.Mesh;if(m.geometry)gs.add(m.geometry);if(m.material)(Array.isArray(m.material)?m.material:[m.material]).forEach(v=>ms.add(v));});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();canvas.remove();};
 },[]);
 useEffect(()=>{rebuild.current();},[id,point[0],point[1],scale,JSON.stringify(path)]);
 useEffect(()=>{host.current?.querySelector('canvas')?.setAttribute('aria-label',locale==='zh-CN'?'可旋转三维曲面':'Rotatable 3D surface');},[locale]);
 return <><CameraControls actions={actions} locale={locale} failed={failed}/><div ref={host} style={{width:'100%',height:340}} data-testid="surface-scene"/>{failed&&<p role="status">{locale==='zh-CN'?'WebGL 不可用；二维等高线、数值和全部键盘控件仍可使用。':'WebGL unavailable; 2D contours, numbers and all keyboard controls remain usable.'}</p>}<p>{locale==='zh-CN'?'拖动旋转；聚焦后 Control＋滚轮或按钮缩放；聚焦画布后使用方向键平移。点击曲面选点；下方数值控件为等价键盘入口。竖直高度缩放为 0.22，y 表示第二个自变量；颜色等高线为有界采样。':'Drag to rotate; focus then Control+wheel or use buttons to zoom; focus canvas and use arrows to pan. Click surface to select; numerical controls are equivalent keyboard inputs. Height scale 0.22; y denotes the second input. Contours are bounded samples.'}</p></>;
}
