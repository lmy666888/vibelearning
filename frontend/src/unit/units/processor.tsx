import {useCallback,useState} from 'react';
import {clockPeriod,delay,OPS,path,text,type Cycle,type Op} from '../../engines/datapath';
import {PROGRAM} from '../../interactive/lessons/datapathProgram';
import {useSay} from '../../pages/ui';
import type {Step} from '../contract';
import type {UnitModule,UnitPlace,UnitView} from '../player/types';
import {ExploreStage,Feedback,Panels,Readout,Segmented,Timeline,type StageSize} from '../ui';
import {before,doesWhat,explainCycle,PARTS,partName,processorUnit,RUN,SAMPLE,sampleCycle} from './processorData';
import {DELAYS} from '../../engines/datapath';

const minus=(v:number)=>v<0?`−${-v}`:String(v),ps=(n:number,zh:boolean)=>zh?`${n} 皮秒`:`${n} ps`;
type Box='pc'|'program'|'regs'|'const'|'alu'|'mem';
/** The path of one instruction. On a phone the parts stand in two columns, elsewhere in four. */
function Drawing({c,width,height,compact}:{c:Cycle}&StageSize){
 const {say}=useSay(),k=c.control,w=compact?Math.min(136,width*.4):Math.min(150,width*.19),h=54;
 const spot:Record<Box,[number,number]>=compact?{pc:[.26,.14],program:[.76,.14],regs:[.26,.5],const:[.76,.5],alu:[.26,.86],mem:[.76,.86]}:{pc:[.12,.26],program:[.12,.76],regs:[.38,.26],const:[.38,.76],alu:[.64,.5],mem:[.88,.5]};
 const at=(b:Box)=>({x:spot[b][0]*width,y:spot[b][1]*height});
 const text2:Record<Box,[string,string]>={pc:[say('Line','行号'),String(c.pc)],program:[say('Program','程序'),text(c.instr).replace('-','−')],regs:[say('Registers','寄存器'),c.write?`r${c.write.reg} ← ${minus(c.write.value)}`:say('not written','不写入')],const:[say('Constant','常数'),k.useConstant?minus(c.b):'—'],alu:[say('Calculator (ALU)','计算器 (ALU)'),`${minus(c.a)} ${k.alu==='add'?'+':'−'} ${c.b<0?`(${minus(c.b)})`:c.b} = ${minus(c.alu)}`],mem:[say('Memory','存储器'),c.stored?say(`place ${c.stored.address} ← ${c.stored.value}`,`${c.stored.address} 号 ← ${c.stored.value}`):c.read!==null?say(`place ${c.alu}: ${c.read}`,`${c.alu} 号：${c.read}`):'—']};
 const used:Record<Box,boolean>={pc:true,program:true,regs:true,const:k.useConstant,alu:true,mem:k.memRead||k.memWrite},edges:[Box,Box,boolean][]=[['pc','program',true],['program','regs',true],['program','const',k.useConstant],['regs','alu',true],['const','alu',k.useConstant],['alu','mem',k.memRead||k.memWrite],['regs','mem',k.memWrite]];
 /** From border to border along the straight line between two boxes. */
 const line=(a:Box,b:Box)=>{const p=at(a),q=at(b),dx=q.x-p.x,dy=q.y-p.y,cut=(m:number)=>Math.min(dx?(w/2+m)/Math.abs(dx):9,dy?(h/2+m)/Math.abs(dy):9),s=cut(0),e=1-cut(5);return `M${p.x+dx*s} ${p.y+dy*s}L${p.x+dx*e} ${p.y+dy*e}`;};
 const from=at(k.fromMemory?'mem':'alu'),to=at('regs'),back=compact?(k.fromMemory?`M${from.x} ${from.y+h/2}v8H6V${to.y}H${to.x-w/2-5}`:`M${from.x-w/2} ${from.y}H6V${to.y}H${to.x-w/2-5}`):`M${from.x} ${from.y-h/2}V10H${to.x}V${to.y-h/2-5}`;
 const edge=(d:string,on:boolean,key:string)=><path key={key} d={d} fill="none" stroke={on?'var(--accent)':'var(--border)'} strokeWidth={on?2.5:1.5} strokeDasharray={on?undefined:'4 4'} markerEnd={on?'url(#dp-on)':undefined}/>;
 return <svg width={width} height={height} aria-hidden="true" textAnchor="middle"><defs><marker id="dp-on" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8z" fill="var(--accent)"/></marker></defs>
  {edges.filter(e=>!e[2]).map(([a,b,on])=>edge(line(a,b),on,a+b))}{edges.filter(e=>e[2]).map(([a,b,on])=>edge(line(a,b),on,a+b))}{k.regWrite&&edge(back,true,'back')}
  {(Object.keys(spot) as Box[]).map(b=>{const p=at(b),on=used[b];return <g key={b}><rect x={p.x-w/2} y={p.y-h/2} width={w} height={h} rx={8} fill={on?'var(--accent-soft)':'var(--surface-2)'} stroke={on?'var(--accent)':'var(--border-strong)'} strokeWidth={on?2:1}/><text x={p.x} y={p.y-11} dominantBaseline="central" fontSize={12.5} fill="var(--text-muted)">{text2[b][0]}</text><text x={p.x} y={p.y+11} dominantBaseline="central" fontSize={text2[b][1].length>15?12.5:14.5} fontWeight={650} fill={on?'var(--text)':'var(--text-muted)'}>{text2[b][1].replaceAll(', ',compact?',':', ')}</text></g>;})}</svg>;
}
export function Datapath({c,brief=false}:{c:Cycle;/** The words are next to it already. */brief?:boolean}){
 const {say,lang}=useSay();
 return <ExploreStage label={say('The parts in use.','正在使用的部件。')} summary={brief?say(`Line ${c.pc} is running.`,`正在执行第 ${c.pc} 行。`):explainCycle(c,lang)} ratio={.42} minHeight={270} maxHeight={330} legend={[{id:'on',text:say('In use','正在使用'),color:'var(--accent)'},{id:'off',text:say('Not used now','现在不用'),color:'var(--border-strong)'}]}>{s=><Drawing c={c} {...s}/>}</ExploreStage>;
}
export function Program({at}:{at?:number}){const {say}=useSay();return <ol className="u-codelines" data-from-zero aria-label={say('The program','程序')}>{PROGRAM.map((p,i)=><li key={i} aria-current={i===at?'step':undefined}><code>{text(p).replaceAll('-','−')}</code></li>)}</ol>;}
function Switches({c}:{c:Cycle}){
 const {say}=useSay(),k=c.control,rows:[string,boolean][]=[[say('Write a register','写寄存器'),k.regWrite],[say('Use the constant','使用常数'),k.useConstant],[say('Read memory','读存储器'),k.memRead],[say('Write memory','写存储器'),k.memWrite],[say('Jump if equal','相等就跳转'),k.branch]];
 return <table className="u-table"><thead><tr><th scope="col">{say('Switch','开关')}</th><th scope="col">{say('Now','现在')}</th></tr></thead><tbody>{rows.map(([n,v])=><tr key={n}><td>{n}</td><td>{v?<b>{say('on (1)','开（1）')}</b>:say('off (0)','关（0）')}</td></tr>)}</tbody></table>;
}
function Player({at,onFrame}:{at:number;onFrame:(f:number)=>void}){
 const {say,lang}=useSay(),c=RUN[at],old=before(at);
 return <div className="u-split"><div><Datapath c={c} brief/></div><div><Timeline frame={at} frames={RUN.length} onFrame={onFrame} caption={explainCycle(c,lang)}/>
  <Panels label={say('More views','更多视图')} panels={[{id:'program',name:say('Program','程序'),node:<Program at={c.pc}/>},{id:'switches',name:say('Switches','开关'),node:<Switches c={c}/>},
   {id:'values',name:say('Values','数值'),node:<><Readout items={[1,2,3].map(r=>({id:`r${r}`,label:`r${r}`,value:old.regs[r]===c.after.regs[r]?minus(old.regs[r]):`${minus(old.regs[r])} → ${minus(c.after.regs[r])}`}))}/><Readout items={[{id:'next',label:say('Next line','下一行'),value:String(c.nextPc)},{id:'m8',label:say('Memory, place 8','存储器 8 号'),value:String(c.after.mem[8])}]}/></>}]}/></div></div>;
}
/** How long each instruction is under way, part by part. */
function Times({ops}:{ops:readonly Op[]}){
 const {say,lang}=useSay(),zh=lang==='zh-CN',max=Math.max(...ops.map(o=>delay(o)),1);
 return <ExploreStage label={say('Time per instruction.','每条指令用的时间。')} summary={ops.map(o=>`${o} ${ps(delay(o),zh)}`).join(zh?'，':', ')+(zh?'。':'.')} ratio={0} minHeight={ops.length*44+16} legend={PARTS.map((p,i)=>({id:p,text:partName[p][lang],color:SHADES[i]}))}>{({width,height})=>{const x0=58,unit=(width-x0-70)/800;return <svg width={width} height={height} aria-hidden="true">{ops.map((o,i)=>{const y=8+i*44;let x=x0;return <g key={o}><text x={12} y={y+22} dominantBaseline="central" fontSize={14.5} fontWeight={650} fill="var(--text)">{o}</text>{path(o).map(p=>{const w=DELAYS[p]*unit,r=<rect key={p} x={x+.75} y={y+8} width={w-1.5} height={28} fill={SHADES[PARTS.indexOf(p)]}/>;x+=w;return r;})}<text x={x+8} y={y+22} dominantBaseline="central" fontSize={14} fontWeight={delay(o)===max?700:400} fill="var(--text)">{delay(o)}</text></g>;})}</svg>;}}</ExploreStage>;
}
const SHADES=['var(--subject-math)','var(--subject-cs)','var(--subject-physics)','var(--subject-ml)','var(--subject-biology)'];
const MAIN:readonly Op[]=['add','load','store','beq'];
function Choose({chosen,onChange}:{chosen:readonly Op[];onChange:(o:Op[])=>void}){
 const {say,loc}=useSay(),period=chosen.length?clockPeriod(chosen):0,slow=chosen.filter(o=>delay(o)===period);
 return <div className="u-split"><div>{chosen.length?<Times ops={OPS.filter(o=>chosen.includes(o))}/>:<p className="u-muted">{say('Choose at least one instruction.','至少选一条指令。')}</p>}</div><div>
  <fieldset className="u-checks"><legend>{say('It must be able to run','要会运行')}</legend>{OPS.map(o=><label key={o}><input type="checkbox" checked={chosen.includes(o)} onChange={()=>onChange(chosen.includes(o)?chosen.filter(x=>x!==o):[...chosen,o])}/><span><b>{o}</b> {loc(doesWhat[o])}</span></label>)}</fieldset>
  <Readout items={[{id:'p',label:say('Shortest tick','最短的周期'),value:chosen.length?say(`${period} ps`,`${period} 皮秒`):'—',main:true},{id:'s',label:say('Set by','由谁决定'),value:slow.join(', ')||'—'}]}/>
  {chosen.length>0&&period<800&&<Feedback tone="correct" title={say('The clock is faster now','时钟变快了')}><p>{say('But without load, no number can be read from memory. A useful processor cannot do without it.','但是没有 load，就没法从存储器取数。真正能用的处理器少不了它。')}</p></Feedback>}</div></div>;
}
function OneInstruction(){const {say,loc}=useSay(),[op,setOp]=useState<Op>('load'),c=sampleCycle(op);return <div className="u-split"><div><Datapath c={c}/></div><div><Segmented label={say('Instruction','指令')} options={OPS.map(o=>({id:o,label:o}))} value={op} onPick={setOp}/><p>{loc(doesWhat[op])}{say(': ','：')}<code>{text(SAMPLE[op])}</code></p><Switches c={c}/></div></div>;}
function useView({touch}:UnitPlace):UnitView{
 const {say}=useSay(),[frame,setFrame]=useState(0),[chosen,setChosen]=useState<Op[]>([...OPS]),c=RUN[frame],period=chosen.length?clockPeriod(chosen):0;
 const move=useCallback((f:number)=>{setFrame(f);touch();},[touch]),choose=(o:Op[])=>{setChosen(o);touch();};
 const view=(s:Step)=>{switch(s.id){
  case 'intro':return <Datapath c={RUN[1]}/>;
  case 'visualize':return <Player at={frame} onFrame={move}/>;
  case 'explore':return <Choose chosen={chosen} onChange={choose}/>;
  case 'explain':return <><Times ops={MAIN}/><OneInstruction/></>;
  case 'posttest':return <Program/>;
  default:return null;}};
 return {view,facts:{tick:frame+1,ticks:RUN.length,line:c.pc,instruction:text(c.instr),sum:c.after.regs[3],slowest:chosen.filter(o=>delay(o)===period).join(', ')||'—',period,kinds:chosen.length},
  explain:(s,lang)=>s.kind==='visualize'?explainCycle(c,lang):null,
  remedy:()=><><p>{say('Pick one instruction and see which parts light up. Then try the question again.','选一条指令，看看哪些部件会亮。再回去做那道题。')}</p><OneInstruction/></>,
  free:()=><><Player at={frame} onFrame={setFrame}/><OneInstruction/><Choose chosen={chosen} onChange={setChosen}/></>,
  reasons:{visualize:{en:'Press “Play” or an arrow first.','zh-CN':'先点“播放”或箭头看一看。'},explore:{en:'Change the choice of instructions first.','zh-CN':'先改一改要会的指令。'}}};
}
export const module:UnitModule={unit:processorUnit,useView,next:{id:'digital-logic-adder',why:{en:'Build the calculator of a processor from single gates.','zh-CN':'用最小的门电路，亲手搭出处理器里的计算部分。'}},wide:['explain']};
