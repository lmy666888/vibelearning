import type {PerspectiveCamera} from 'three';
import type {OrbitControls} from 'three/addons/controls/OrbitControls.js';

export interface CameraActions {zoom:(factor:number)=>void;reset:()=>void;touch:(enabled:boolean)=>void}
/** Wheel deltas are px, lines, or pages. Bound a single gesture, including corrupted input. */
export function wheelZoomFactor(delta:number,mode:number,pageHeight:number){
 if(!Number.isFinite(delta)||![0,1,2].includes(mode))return 1;
 const pixels=delta*(mode===1?16:mode===2?Math.max(1,pageHeight):1);
 return Math.exp(Math.max(-240,Math.min(240,pixels))*.002);
}
/** Local ownership only: focus + Control, never document listeners or ordinary scroll interception. */
export function installCameraInteraction(host:HTMLElement,camera:PerspectiveCamera,controls:OrbitControls,invalidate:()=>void,resetCamera:()=>void){
 const canvas=controls.domElement! as HTMLElement,scope=host.closest<HTMLElement>('.twin-scene-wrap')??host;
 const previousTouch=canvas.style.touchAction;let touchEnabled=false;
 controls.enableZoom=false;canvas.style.touchAction='pan-y pinch-zoom';
 function publish(){host.dataset.cameraDistance=String(camera.position.distanceTo(controls.target));host.dataset.cameraPosition=camera.position.toArray().join(',');host.dataset.cameraTarget=controls.target.toArray().join(',');}
 function zoom(factor:number){if(!Number.isFinite(factor)||factor<=0)return;const offset=camera.position.clone().sub(controls.target),distance=offset.length();if(!distance)return;offset.setLength(Math.max(controls.minDistance,Math.min(controls.maxDistance,distance*factor)));camera.position.copy(controls.target).add(offset);controls.update();publish();invalidate();}
 const wheel=(event:WheelEvent)=>{
  // Trackpad pinch and browser zoom may also report Ctrl. Require explicit canvas keyboard focus.
  if(!event.ctrlKey||event.metaKey||event.altKey||!scope.contains(document.activeElement)||!event.cancelable)return;
  const factor=wheelZoomFactor(event.deltaY,event.deltaMode,host.clientHeight);
  if(factor===1)return;event.preventDefault();event.stopPropagation();zoom(factor);
 };
 const pointers=new Map<number,{x:number;y:number}>();let pinch=0;
 const down=(e:PointerEvent)=>{if(e.pointerType!=='touch')return;if(!touchEnabled){e.stopImmediatePropagation();return;}pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const [a,b]=[...pointers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}};
 const move=(e:PointerEvent)=>{if(e.pointerType!=='touch'||!touchEnabled||!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const [a,b]=[...pointers.values()],distance=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>0&&distance>0)zoom(pinch/distance);pinch=distance;}};
 const up=(e:PointerEvent)=>{pointers.delete(e.pointerId);pinch=0;};
 scope.addEventListener('wheel',wheel,{passive:false,capture:true});canvas.addEventListener('pointerdown',down,true);canvas.addEventListener('pointermove',move,true);canvas.addEventListener('pointerup',up,true);canvas.addEventListener('pointercancel',up,true);controls.addEventListener('change',publish);publish();
 const actions:CameraActions={zoom,reset(){resetCamera();controls.update();publish();invalidate();},touch(enabled){touchEnabled=enabled;pointers.clear();pinch=0;canvas.style.touchAction=enabled?'none':'pan-y pinch-zoom';}};
 return {actions,dispose(){scope.removeEventListener('wheel',wheel,true);canvas.removeEventListener('pointerdown',down,true);canvas.removeEventListener('pointermove',move,true);canvas.removeEventListener('pointerup',up,true);canvas.removeEventListener('pointercancel',up,true);controls.removeEventListener('change',publish);canvas.style.touchAction=previousTouch;}};
}
