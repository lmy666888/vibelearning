import {useCallback,useRef,useState} from 'react';
/** What a learner has set up, kept in this browser, with undo and redo. Dragging a slider counts as one change. */
export function useSaved<T>(key:string,initial:T,valid:(v:unknown)=>v is T){
 const name=`vibelearning.unit-state.v1:${key}`,last=useRef(0);
 const [s,setS]=useState<{past:T[];now:T;future:T[]}>(()=>{let v:unknown=null;try{v=JSON.parse(localStorage.getItem(name)??'null');}catch{/* start fresh */}return {past:[],now:valid(v)?v:initial,future:[]};});
 const keep=useCallback((v:T)=>{try{localStorage.setItem(name,JSON.stringify(v));}catch{/* memory only */}},[name]);
 const set=useCallback((v:T)=>{const t=Date.now(),join=t-last.current<600;last.current=t;keep(v);setS(o=>({past:join&&o.past.length?o.past:[...o.past.slice(-49),o.now],now:v,future:[]}));},[keep]);
 const undo=()=>{const v=s.past.at(-1);if(v===undefined)return;last.current=0;keep(v);setS({past:s.past.slice(0,-1),now:v,future:[s.now,...s.future]});},redo=()=>{const v=s.future[0];if(v===undefined)return;last.current=0;keep(v);setS({past:[...s.past,s.now],now:v,future:s.future.slice(1)});};
 return {value:s.now,set,undo,redo,canUndo:s.past.length>0,canRedo:s.future.length>0,reset:()=>set(initial)};
}
