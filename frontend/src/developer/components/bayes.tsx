import {useMemo} from 'react';
import {mathAdvancedModel} from '../../math/advanced/core';
import {ControlPanel,ExploreStage,Readout,Slider} from '../../unit/ui';
import {placeLabels} from '../../unit/labels';
import {useSay} from '../../pages/ui';

/** Sample for steps with sliders: the real Bayes engine behind the new controls. */
export interface Factory {bad:number;hit:number;falseAlarm:number}
export const START:Factory={bad:.01,hit:.9,falseAlarm:.09};
export function chance(f:Factory,rang=true){
 const r=mathAdvancedModel({version:1,id:'math-bayes',variant:rang?0:1,a:f.bad,b:f.hit,c:f.falseAlarm,x:1,y:1}).details as {jointA:number;jointNotA:number;posterior:number};
 return {posterior:r.posterior,badRing:r.jointA*1000,goodRing:r.jointNotA*1000};
}
const n=(v:number)=>String(Math.round(v));

/** Every ringing part is one mark: filled square = bad, ring = good. Marks and labels are laid out for the given size. */
function Marks({f,width,height}:{f:Factory;width:number;height:number}){
 const {say}=useSay(),c=chance(f),bad=Math.round(c.badRing),good=Math.round(c.goodRing),total=bad+good,top=34,pad=14;
 const {cell,cols}=useMemo(()=>{let cell=26;while(cell>5&&Math.floor((width-2*pad)/cell)*Math.floor((height-top-pad)/cell)<total)cell-=.5;return {cell,cols:Math.floor((width-2*pad)/cell)};},[width,height,total]);
 const {placed}=placeLabels([{id:'title',text:say(`${total} of 1,000 parts ring`,`1000 个零件里有 ${total} 个会响`),x:pad,y:18,gap:0,sides:['right'],size:14}],{x:0,y:0,w:width,h:height});
 return <svg width={width} height={height} aria-hidden="true">{placed.map(l=><text key={l.id} x={l.x} y={l.y} fontSize={l.size} textAnchor="middle" dominantBaseline="central" fill="var(--text)">{l.text}</text>)}
  {Array.from({length:total},(_,i)=>{const x=pad+(i%cols+.5)*cell,y=top+(Math.floor(i/cols)+.5)*cell,r=cell*.34;return i<bad?<rect key={i} x={x-r} y={y-r} width={2*r} height={2*r} rx={r*.25} fill="var(--warning)"/>:<circle key={i} cx={x} cy={y} r={r*.92} fill="none" stroke="var(--subject-math)" strokeWidth={Math.max(1,cell*.09)}/>;})}</svg>;
}
export function RingingParts({f}:{f:Factory}){
 const {say}=useSay(),c=chance(f);
 return <ExploreStage label={say('All parts that ring.','所有会响的零件。')} summary={say(`${n(c.badRing)} are bad and ${n(c.goodRing)} are good.`,`其中次品 ${n(c.badRing)} 个，合格品 ${n(c.goodRing)} 个。`)} legend={[{id:'bad',text:say('Bad part','次品'),color:'var(--warning)'},{id:'good',text:say('Good part, mistaken alarm','合格品（误响）'),color:'var(--subject-math)'}]}>{s=><Marks f={f} {...s}/>}</ExploreStage>;
}
export function FactoryControls({f,onChange,all=false}:{f:Factory;onChange:(f:Factory)=>void;all?:boolean}){
 const {say}=useSay(),p={percent:true};
 return <ControlPanel><Slider label={say('Mistaken alarms on good parts','合格品的误响率')} value={f.falseAlarm} min={.01} max={.3} step={.01} format={p} onChange={v=>onChange({...f,falseAlarm:v})}/>
  <Slider label={say('Share of bad parts','次品所占比例')} value={f.bad} min={.01} max={.5} step={.01} format={p} onChange={v=>onChange({...f,bad:v})}/>
  {all&&<Slider label={say('Alarm rings on a bad part','次品触发警报的比例')} value={f.hit} min={.5} max={.99} step={.01} format={p} onChange={v=>onChange({...f,hit:v})}/>}</ControlPanel>;
}
export function FactoryReadout({f}:{f:Factory}){const {say}=useSay();return <Readout items={[{id:'p',label:say('It rang, so it is bad with a chance of','警报响了，是次品的可能性'),value:chance(f).posterior,format:{percent:true},main:true}]}/>;}
