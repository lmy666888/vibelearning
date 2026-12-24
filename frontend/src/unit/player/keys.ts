import {useEffect,useRef} from 'react';

interface Keys {/** A panel is open; it handles its own keys. */off:boolean;left?:()=>void;right?:()=>void;hint?:()=>void;redo?:()=>void}
const TYPING='input,textarea,select,[contenteditable=true],.monaco-editor',PICTURE='button,a,summary,svg,canvas,[role],[tabindex="0"]';
/** What a key press means on a unit page, or null when it belongs to the thing that has the focus. */
export function meaning(e:Pick<KeyboardEvent,'key'|'metaKey'|'ctrlKey'|'altKey'|'shiftKey'|'defaultPrevented'>,at:Element|null):'left'|'right'|'play'|'hint'|'redo'|null{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||at?.closest(TYPING))return null;
 const k=e.key.toLowerCase();if(k==='h')return 'hint';if(k==='r')return 'redo';
 // Arrows inside a picture or a list of answers move there. Space presses whatever button has the focus.
 if(k==='arrowleft'||k==='arrowright')return at?.closest('.u-main')&&at.closest(PICTURE)?null:k==='arrowleft'?'left':'right';
 return k===' '&&!at?.closest(PICTURE)?'play':null;
}
/** The keys of the older lesson page: arrows, Space, H and R. */
export function useKeys(keys:Keys){
 const now=useRef(keys);useEffect(()=>{now.current=keys;});
 useEffect(()=>{const press=(e:KeyboardEvent)=>{const k=now.current;if(k.off)return;const m=meaning(e,e.target instanceof Element?e.target:null);
   if(m==='play'){const b=document.querySelector<HTMLButtonElement>('.u-main [data-play]');if(b){e.preventDefault();b.click();}return;}
   const act=m&&k[m];if(act){e.preventDefault();act();}};
  addEventListener('keydown',press);return()=>removeEventListener('keydown',press);},[]);
}
