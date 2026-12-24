import {useMemo} from 'react';
import {useSay} from '../../pages/ui';
import {formatValue} from '../format';
import {placeLabels} from '../labels';
import {ControlPanel,ExploreStage,Readout,Segmented,Slider} from '../ui';
import {chance,START,type Factory} from './bayesModel';
export {chance,START,type Factory};
const n=(v:number)=>String(Math.round(v)),pct=(v:number)=>formatValue(v,{percent:true});

/** Every ringing (or quiet) part is one mark: filled square = bad, ring = good. Marks and labels are laid out for the given size. */
function Marks({f,rang,width,height}:{f:Factory;rang:boolean;width:number;height:number}){
 const {say}=useSay(),c=chance(f,rang),bad=Math.round(c.badRing),good=Math.round(c.goodRing),total=bad+good,top=34,pad=14;
 const {cell,cols}=useMemo(()=>{let cell=26;while(cell>3&&Math.floor((width-2*pad)/cell)*Math.floor((height-top-pad)/cell)<total)cell-=.25;return {cell,cols:Math.floor((width-2*pad)/cell)};},[width,height,total]);
 const {placed}=placeLabels([{id:'title',text:rang?say(`${total} of 1,000 parts ring`,`1000 个零件里有 ${total} 个会响`):say(`${total} of 1,000 parts stay quiet`,`1000 个零件里有 ${total} 个不响`),x:pad,y:18,gap:0,sides:['right'],size:14}],{x:0,y:0,w:width,h:height});
 return <svg width={width} height={height} aria-hidden="true">{placed.map(l=><text key={l.id} x={l.x} y={l.y} fontSize={l.size} textAnchor="middle" dominantBaseline="central" fill="var(--text)">{l.text}</text>)}
  {Array.from({length:total},(_,i)=>{const x=pad+(i%cols+.5)*cell,y=top+(Math.floor(i/cols)+.5)*cell,r=cell*.34;return i<bad?<rect key={i} x={x-r} y={y-r} width={2*r} height={2*r} rx={r*.25} fill="var(--warning)"/>:<circle key={i} cx={x} cy={y} r={r*.92} fill="none" stroke="var(--subject-math)" strokeWidth={Math.max(.8,cell*.09)}/>;})}</svg>;
}
export function RingingParts({f,rang=true}:{f:Factory;rang?:boolean}){
 const {say}=useSay(),c=chance(f,rang);
 return <ExploreStage label={rang?say('All parts that ring.','所有会响的零件。'):say('All parts that stay quiet.','所有不响的零件。')} summary={say(`${n(c.badRing)} are bad and ${n(c.goodRing)} are good.`,`其中次品 ${n(c.badRing)} 个，合格品 ${n(c.goodRing)} 个。`)} legend={[{id:'bad',text:say('Bad part','次品'),color:'var(--warning)'},{id:'good',text:rang?say('Good part, mistaken alarm','合格品（误响）'):say('Good part','合格品'),color:'var(--subject-math)'}]}>{s=><Marks f={f} rang={rang} {...s}/>}</ExploreStage>;
}
/** 1,000 parts, one square each, in four steps: all, the bad ones, the ringing ones, only the ringing ones. */
export function Thousand({f,stage}:{f:Factory;stage:number}){
 const {say}=useSay(),c=chance(f),badAll=Math.round(f.bad*1000),bad=Math.round(c.badRing),good=Math.round(c.goodRing);
 const words=[say('1,000 parts.','一共 1000 个零件。'),say(`${badAll} are bad (yellow).`,`其中 ${badAll} 个是次品（黄色）。`),say(`${bad} bad parts and ${good} good parts ring.`,`会响的有 ${bad} 个次品和 ${good} 个合格品。`),say(`Of the ${bad+good} ringing parts, ${bad} are bad.`,`${bad+good} 个会响的里面，只有 ${bad} 个是次品。`)];
 return <ExploreStage label={say('One square is one part.','一个小方块是一个零件。')} summary={words[stage]} ratio={.62} minHeight={230} maxHeight={360} legend={[{id:'g',text:say('Good','合格'),color:'var(--border-strong)'},...(stage>0?[{id:'b',text:say('Bad','次品'),color:'var(--warning)'}]:[]),...(stage>1?[{id:'r',text:say('Good, but it rings','合格，但误响'),color:'var(--subject-math)'}]:[])]}>{({width,height})=>{
  const cols=width<480?40:50,rows=1000/cols,cell=Math.min((width-20)/cols,(height-20)/rows),x0=(width-cell*cols)/2,y0=(height-cell*rows)/2;
  return <svg width={width} height={height} aria-hidden="true">{Array.from({length:1000},(_,i)=>{const isBad=i<badAll,rings=isBad?i<bad:i-badAll<good,on=stage<3||rings,color=isBad&&stage>0?'var(--warning)':rings&&stage>1?'var(--subject-math)':'var(--border-strong)';return <rect key={i} x={x0+(i%cols)*cell+.6} y={y0+Math.floor(i/cols)*cell+.6} width={cell-1.2} height={cell-1.2} rx={1} fill={color} opacity={on?1:.12}/>;})}</svg>;}}</ExploreStage>;
}
export function FactoryControls({f,onChange,all=false}:{f:Factory;onChange:(f:Factory)=>void;all?:boolean}){
 const {say}=useSay(),p={percent:true},range={min:.01,max:.99,step:.01,format:p};
 return <ControlPanel><Slider label={say('Mistaken alarms on good parts','合格品的误响率')} value={f.falseAlarm} {...range} onChange={v=>onChange({...f,falseAlarm:v})}/>
  <Slider label={say('Share of bad parts','次品所占比例')} value={f.bad} {...range} onChange={v=>onChange({...f,bad:v})}/>
  {all&&<Slider label={say('Alarm rings on a bad part','次品触发警报的比例')} value={f.hit} {...range} onChange={v=>onChange({...f,hit:v})}/>}</ControlPanel>;
}
export const Evidence=({rang,onChange}:{rang:boolean;onChange:(v:boolean)=>void})=>{const {say}=useSay();return <Segmented label={say('What the alarm did','警报的情况')} options={[{id:'rang',label:say('It rang','响了')},{id:'quiet',label:say('It stayed quiet','没有响')}]} value={rang?'rang':'quiet'} onPick={v=>onChange(v==='rang')}/>;};
export function FactoryReadout({f,rang=true}:{f:Factory;rang?:boolean}){const {say}=useSay();return <Readout items={[{id:'p',label:rang?say('It rang, so it is bad with a chance of','警报响了，是次品的可能性'):say('It stayed quiet, so it is bad with a chance of','警报没响，是次品的可能性'),value:chance(f,rang).posterior,format:{percent:true},main:true}]}/>;}
/** The same count written as a calculation, with the numbers of the moment. */
export function Formula({f,rang=true}:{f:Factory;rang?:boolean}){
 const {say}=useSay(),c=chance(f,rang),h=rang?f.hit:1-f.hit,m=rang?f.falseAlarm:1-f.falseAlarm,row=(a:string,b:string)=><tr key={a}><td>{a}</td><td>{b}</td></tr>;
 return <table className="u-table"><thead><tr><th scope="col">{say('What','算什么')}</th><th scope="col">{say('How','怎么算')}</th></tr></thead><tbody>
  {row(rang?say('Bad and ringing','是次品，而且响了'):say('Bad and quiet','是次品，但没响'),`${pct(f.bad)} × ${pct(h)} = ${pct(c.badRing/1000)}`)}{row(rang?say('Good and ringing','是合格品，但响了'):say('Good and quiet','是合格品，也没响'),`${pct(1-f.bad)} × ${pct(m)} = ${pct(c.goodRing/1000)}`)}{row(rang?say('All that ring','所有响的'):say('All that stay quiet','所有没响的'),pct(c.evidence))}{row(say('Chance of bad','是次品的可能性'),`${pct(c.badRing/1000)} ÷ ${pct(c.evidence)} = ${pct(c.posterior)}`)}{row(say('Chance of good','是合格品的可能性'),pct(c.complement))}</tbody></table>;
}
