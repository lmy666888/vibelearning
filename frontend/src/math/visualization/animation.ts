import {useEffect,useRef} from 'react';
/** At most 20 UI updates/s; no pending frame while idle, cleanup on unmount. */
export function useAnimationFrames(active:boolean,frame:(elapsed:number)=>void){const callback=useRef(frame);callback.current=frame;useEffect(()=>{if(!active)return;let handle=0,start:number|null=null,last=-Infinity;const tick=(time:number)=>{start??=time;if(time-last>=50){callback.current(time-start);last=time;}handle=requestAnimationFrame(tick);};handle=requestAnimationFrame(tick);return()=>cancelAnimationFrame(handle);},[active]);}
