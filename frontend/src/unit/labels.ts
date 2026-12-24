/** Places drawing labels so that none overlap or leave the drawing. What does not fit goes to the legend. */
export interface Box {x:number;y:number;w:number;h:number}
export interface LabelSpec {id:string;text:string;/** The point the label belongs to. */x:number;y:number;/** Distance from that point. */gap?:number;/** Tried in this order. */sides?:readonly Side[];size?:number}
export type Side='center'|'above'|'below'|'right'|'left';
export interface PlacedLabel {id:string;text:string;/** Centre of the text; draw with textAnchor=middle and dominantBaseline=central. */x:number;y:number;size:number;box:Box}
export const MIN_FONT=12;
/** Wide characters take a full em; others about 0.6. Slightly generous, so real text always fits. */
export const textWidth=(text:string,size:number)=>[...text].reduce((w,c)=>w+(/[\u2e80-\u9fff\uff00-\uffef]/.test(c)?1:/[iIl.,:;|!' ]/.test(c)?.36:/[mwMW%]/.test(c)?.92:.62),0)*size;
export const overlaps=(a:Box,b:Box,pad=2)=>a.x<b.x+b.w+pad&&b.x<a.x+a.w+pad&&a.y<b.y+b.h+pad&&b.y<a.y+a.h+pad;
export function placeLabels(labels:readonly LabelSpec[],bounds:Box,obstacles:readonly Box[]=[]):{placed:PlacedLabel[];legend:LabelSpec[]}{
 const placed:PlacedLabel[]=[],legend:LabelSpec[]=[];
 for(const l of labels){
  const size=Math.max(MIN_FONT,l.size??14),w=textWidth(l.text,size),h=size*1.25,g=l.gap??6;
  const at:Record<Side,[number,number]>={center:[l.x,l.y],above:[l.x,l.y-g-h/2],below:[l.x,l.y+g+h/2],right:[l.x+g+w/2,l.y],left:[l.x-g-w/2,l.y]};
  const spot=(l.sides??['above','below','right','left']).map(s=>{const [x,y]=at[s];return {x,y,box:{x:x-w/2,y:y-h/2,w,h}};})
   .find(({box:b})=>b.x>=bounds.x&&b.y>=bounds.y&&b.x+b.w<=bounds.x+bounds.w&&b.y+b.h<=bounds.y+bounds.h&&!placed.some(p=>overlaps(p.box,b))&&!obstacles.some(o=>overlaps(o,b)));
  if(spot)placed.push({id:l.id,text:l.text,size,...spot});else legend.push(l);
 }
 return {placed,legend};
}
