import {useMemo} from 'react';
import {useSay} from '../../../pages/ui';
import {LabBench} from '../../bench/LabBench';
import {useRun} from '../../bench/useRun';
import {Field2D} from '../../../interactive/primitives/Field2D';
import {Plot2D} from '../../../interactive/primitives/Plot2D';
import {michelson} from '../../../engines/emwaves';
import {Claim,L,Options,Readouts} from '../parts';
import {CHOICES,COHERENCE,brightness,contrast,michelsonLab,path,raw,wave,type Source} from './definition';

const N=96,VIEW=.3;
export default function MichelsonBench(){
 const {say,lang}=useSay(),api=useRun(michelsonLab,'michelson-interferometer:main'),s=api.state,go=api.dispatch,delta=path(s,s.x),l=wave(s),name=(x:Source)=>x==='hene'?say('helium–neon laser','氦氖激光'):x==='white'?say('white light','白光'):say('unknown laser','未知激光');
 const rings=useMemo(()=>Array.from({length:N*N},(_,i)=>{const u=((i%N+.5)/N*2-1)*VIEW,v=((Math.floor(i/N)+.5)/N*2-1)*VIEW;return Math.min(1,Math.max(0,michelson(delta*Math.cos(Math.hypot(u,v)),l,s.source==='white'?COHERENCE:Infinity)));}),[delta,l,s.source]);
 const last=s.scans.at(-1),trace=useMemo(()=>{if(!last)return null;const a=Math.min(last.from,last.to),span=Math.min(20,Math.abs(last.to-last.from)),short=last.source==='white'?Math.abs(last.to-last.from):Math.min(4,span);return Array.from({length:801},(_,i):[number,number]=>{const x=a+short*i/800;return [x,brightness(s,x,last.source)];});},[last,s]);
 return <LabBench def={michelsonLab} api={api} steps={api.run.actions.slice(0,api.run.cursor).map(michelsonLab.describe)} lead={L('Light is split, sent to two mirrors and brought together again. The rings show the difference between the two paths.','光被分成两束，射向两面镜子后重新会合。圆环显示两条光路之差。')}
  apparatus={<><Options label={say('Light','光源')} value={s.source} options={(['hene','unknown','white'] as const).map(x=>[x,name(x)] as const)} onPick={source=>go({type:'source',source})}/><div role="group" aria-label={say('Move the mirror','移动镜子')}><p>{say('Move the mirror','移动镜子')}</p><div className="lab-row">{[-1,-.1,-.01,.01,.1,1].map(d=><button key={d} onClick={()=>go({type:'move',by:d})}>{`${d>0?'+':'−'}${Math.abs(d)} µm`}</button>)}</div></div>
   <div role="group" aria-label={say('Scan and count','扫描并计数')}><p>{say('Scan and count the fringes','扫描并数条纹')}</p><div className="lab-row">{[-40,-10,10,40].map(d=><button key={d} onClick={()=>go({type:'scan',by:d})}>{`${d>0?'+':'−'}${Math.abs(d)} µm`}</button>)}</div></div>{s.source==='white'&&<button className="m6-primary" onClick={()=>go({type:'mark'})}>{say('Mark: arms are equal here','标记：两臂在此相等')}</button>}<p>{say('The micrometer scale may be off by a few per cent. The lasers are treated as perfectly single-coloured.','测微计的刻度可能有百分之几的误差。激光视为理想单色光。')}</p></>}
  bench={<><Field2D lang={lang} label={say('Ring pattern','圆环图样')} spec={{x:{label:say('Angle','角度'),unit:'rad',min:-VIEW,max:VIEW},y:{label:say('Angle','角度'),unit:'rad',min:-VIEW,max:VIEW},nx:N,ny:N,values:rings,quantity:{label:say('Brightness','亮度')},scale:'light'}}/>
   {trace&&last&&<Plot2D lang={lang} label={say(`Brightness in the centre during the last scan (${name(last.source)}${last.source==='white'?'':', first 4 µm'})`,`最近一次扫描的中心亮度（${name(last.source)}${last.source==='white'?'':'，前 4 µm'}）`)} spec={{x:{label:say('Micrometer','测微计'),unit:'µm',min:trace[0][0],max:trace.at(-1)![0]},y:{label:say('Brightness','亮度'),min:0,max:1},series:[{id:'i',label:say('Brightness','亮度'),kind:'line',points:trace}]}}/>}</>}
  instruments={<><Readouts items={[[say('Micrometer','测微计'),`${s.x.toFixed(2)} µm`],[say('Brightness in the centre','中心亮度'),brightness(s).toFixed(2)],[say('Fringe contrast','条纹对比度'),contrast(s).toFixed(2)],[say('Fringes in the last scan','最近扫描的条纹数'),last?.fringes??'—']]}/>{s.scans.some(c=>c.source==='unknown'&&(c.fringes??0)>=100)&&<Claim label={say('Wavelength of the unknown laser','未知激光的波长')} unit="nm" step={.1} value={s.claim} onClaim={nm=>go({type:'claim',nm})}/>}</>}
  notebook={{hypothesisPrompt:L('The mirror moves by exactly one wavelength. How many bright fringes pass the centre?','镜子正好移动一个波长。有多少条亮纹经过中心？'),hypothesisDone:s.prediction!==null,hypothesisControl:<Options label={say('Prediction','预测')} value={s.prediction} options={CHOICES.map(c=>[c,c===.5?'½':String(c)] as const)} onPick={value=>go({type:'predict',value})}/>,
   table:{caption:say('Scans','扫描记录'),columns:['#',say('Light','光源'),say('From (µm)','起点 (µm)'),say('To (µm)','终点 (µm)'),say('Fringes','条纹数'),say('2d/N (nm)','2d/N (nm)')],rows:s.scans.map((c,i)=>[i+1,name(c.source),c.from.toFixed(2),c.to.toFixed(2),c.fringes??'—',raw(c)?.toFixed(1)??'—'])},results:[{label:say('Equal arms','等臂位置'),value:s.mark===null?'—':`${s.mark.toFixed(2)} µm`},{label:say('Wavelength (mine)','波长（我的）'),value:s.claim===null?'—':`${s.claim} nm`}]}}/>;
}
