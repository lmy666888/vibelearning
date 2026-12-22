import {KINDS,type Circuit,type Component} from './sim';

/** Pure board geometry: part sizes and pin positions (inputs on the left edge, outputs on the right). */
export function size(c:Pick<Component,'type'>){
 const k=KINDS[c.type],pins=Math.max(k.inputs.length,k.outputs.length);
 const w=c.type==='bus-in'||c.type==='bus-out'||c.type==='full-adder'||c.type==='half-adder'?96:c.type==='switch'||c.type==='led'?64:76;
 return {w,h:Math.max(44,16+pins*24)};
}
export function pin(c:Component,port:string){
 const k=KINDS[c.type],{w,h}=size(c),ins=k.inputs.indexOf(port),outs=k.outputs.indexOf(port);
 const at=(i:number,n:number)=>c.y+h*(i+1)/(n+1);
 return ins>=0?{x:c.x,y:at(ins,k.inputs.length),side:'in' as const}:{x:c.x+w,y:at(outs,k.outputs.length),side:'out' as const};
}
/** First free slot for a new part, scanning the middle of the board so it never lands on another part. */
export function freeSpot(circuit:Circuit,kind:Component['type'],board:{w:number;h:number}){
 const s=size({type:kind});
 for(let x=180;x<=board.w-s.w-140;x+=40)for(let y=20;y<=board.h-s.h-10;y+=30){
  const hit=circuit.components.some(o=>{const t=size(o);return x<o.x+t.w+16&&x+s.w+16>o.x&&y<o.y+t.h+12&&y+s.h+12>o.y;});
  if(!hit)return {x,y};
 }
 return {x:180,y:20};
}
export const wirePath=(a:{x:number;y:number},b:{x:number;y:number})=>{const dx=Math.max(30,Math.abs(b.x-a.x)/2);return `M${a.x},${a.y} C${a.x+dx},${a.y} ${b.x-dx},${b.y} ${b.x},${b.y}`;};
