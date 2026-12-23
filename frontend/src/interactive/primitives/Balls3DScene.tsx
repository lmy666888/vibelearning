import {useEffect,useRef} from 'react';
import {AmbientLight,Color,CylinderGeometry,DirectionalLight,Group,LineBasicMaterial,LineSegments,BufferGeometry,Mesh,MeshStandardMaterial,OrthographicCamera,Quaternion,Scene as World,SphereGeometry,Vector3,WebGLRenderer} from 'three';
import type {Balls3DSpec,Vec3,View} from './Balls3D';

interface Props {spec:Balls3DSpec;view:View;centre:Vec3;scale:number;width:number;height:number;/** Changes when the page switches theme. */theme:number;onState:(ok:boolean)=>void}
const TONE={plain:'--text-muted',a:'--subject-math',b:'--subject-ml',c:'--subject-physics',d:'--subject-cs',ghost:'--text-muted'} as const;
/** The same picture as the drawing, lit and with correct overlaps. Draws only when something changes; frees everything it made. */
export default function Balls3DScene({spec,view,centre,scale,width,height,theme,onState}:Props){
 const host=useRef<HTMLDivElement>(null),kit=useRef<{renderer:WebGLRenderer;world:World;camera:OrthographicCamera;model:Group}|null>(null),report=useRef(onState);report.current=onState;
 const clear=(g:Group)=>{g.traverse(o=>{const m=o as Mesh;m.geometry?.dispose();(m.material as MeshStandardMaterial|undefined)?.dispose();});g.clear();};
 useEffect(()=>{let renderer:WebGLRenderer;try{renderer=new WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{report.current(false);return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');host.current!.appendChild(canvas);const world=new World(),camera=new OrthographicCamera(-1,1,1,-1,.1,100),model=new Group(),sun=new DirectionalLight(0xffffff,2.4);camera.position.z=50;sun.position.set(-3,4,6);world.add(model,sun,new AmbientLight(0xffffff,1.3));kit.current={renderer,world,camera,model};
  const lost=(e:Event)=>{e.preventDefault();report.current(false);};canvas.addEventListener('webglcontextlost',lost);report.current(true);
  return()=>{canvas.removeEventListener('webglcontextlost',lost);kit.current=null;clear(model);renderer.dispose();renderer.forceContextLoss();canvas.remove();};},[]);
 useEffect(()=>{const k=kit.current;if(!k)return;clear(k.model);const css=getComputedStyle(host.current!),colour=(name:string)=>new Color(css.getPropertyValue(name).trim()),at=(p:Vec3)=>new Vector3(p[0]-centre[0],p[1]-centre[1],p[2]-centre[2]);
  for(const b of spec.balls){const m=new Mesh(new SphereGeometry(b.r,32,24),new MeshStandardMaterial({color:colour(TONE[b.tone]),roughness:.55,transparent:b.tone==='ghost',opacity:b.tone==='ghost'?.35:1,depthWrite:b.tone!=='ghost'}));m.position.copy(at(b.at));k.model.add(m);}
  for(const [i,j] of spec.sticks??[]){const a=at(spec.balls[i].at),d=at(spec.balls[j].at).sub(a),m=new Mesh(new CylinderGeometry(.07,.07,d.length(),12),new MeshStandardMaterial({color:colour('--text-muted'),roughness:.7}));m.position.copy(a).addScaledVector(d,.5);m.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.clone().normalize()));k.model.add(m);}
  if(spec.lines?.length)k.model.add(new LineSegments(new BufferGeometry().setFromPoints(spec.lines.flat().map(at)),new LineBasicMaterial({color:colour('--text-muted')})));
 },[spec,centre,theme]);
 // Runs after the effect above, so a new model is drawn at once.
 useEffect(()=>{const k=kit.current;if(!k)return;k.renderer.setSize(width,height);const c=k.camera;c.left=-width/2/scale;c.right=-c.left;c.top=height/2/scale;c.bottom=-c.top;c.updateProjectionMatrix();k.model.rotation.set(view.pitch*Math.PI/180,view.yaw*Math.PI/180,0,'XYZ');k.renderer.render(k.world,c);},[spec,centre,theme,view,scale,width,height]);
 return <div ref={host} className="ip-balls-canvas"/>;
}
