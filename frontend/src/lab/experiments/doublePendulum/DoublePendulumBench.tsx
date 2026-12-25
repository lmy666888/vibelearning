import {useSay} from '../../../pages/ui';
import {LabBench} from '../../bench/LabBench';
import {useRun} from '../../bench/useRun';
import {Plot2D} from '../../../interactive/primitives/Plot2D';
import {bobs} from '../../../engines/mechanics';
import {Dial,L,Options,Readouts} from '../parts';
import {current,doublePendulum,power} from './definition';

const small=(v:number)=>{const [a,b]=v.toExponential(1).split('e');return v>=.01?String(+v.toFixed(2)):`${a} × 10${power(-Number(b))}`;};
export default function DoublePendulumBench(){
 const {say,lang}=useSay(),api=useRun(doublePendulum,'double-pendulum-chaos:main'),s=api.state,go=api.dispatch,set=(x:Partial<Pick<typeof s,'angle'|'k'|'method'>>)=>go({type:'setup',angle:s.angle,k:s.k,method:s.method,...x});
 const rods=(y:readonly number[]):[number,number][]=>[[0,0],...bobs(y)],names={rk4:say('Runge–Kutta 4','四阶龙格–库塔'),midpoint:say('implicit midpoint (symplectic)','隐式中点（辛）'),euler:say('Euler','欧拉')},runs=[...s.past,...(s.t?[current(s)]:[])];
 return <LabBench def={doublePendulum} api={api} steps={api.run.actions.slice(0,api.run.cursor).map(doublePendulum.describe)} lead={L('Both pendulums start from rest at almost the same angle. Watch how their tiny difference develops.','两个双摆从几乎相同的角度静止出发。观察微小的差异如何发展。')}
  apparatus={<><Dial label={say('Starting angle of both rods','两根杆的起始角度')} value={s.angle} min={5} max={170} step={5} unit="°" onSet={angle=>set({angle})}/><label className="lab-field"><span>{say('Difference at the start','起始差异')}</span><select value={s.k} onChange={e=>set({k:Number(e.target.value)})}>{[1,2,3,4,5,6,7,8,9,10].map(k=><option key={k} value={k}>{`10${power(k)} rad`}</option>)}</select></label>
   <label className="lab-field"><span>{say('Method','方法')}</span><select value={s.method} onChange={e=>set({method:e.target.value as typeof s.method})}>{(['rk4','midpoint','euler'] as const).map(m=><option key={m} value={m}>{names[m]}</option>)}</select></label><p>{say('Changing any of these starts a new run; finished runs stay in the table.','改变其中任何一项都会开始新的运行；完成的运行保留在表格中。')}</p></>}
  bench={<><div className="lab-row" role="group" aria-label={say('Time','时间')}>{[1,5,10].map(n=><button key={n} onClick={()=>go({type:'advance',seconds:n})}>{say(`+${n} s`,`+${n} 秒`)}</button>)}</div>
   <Plot2D lang={lang} inspect={false} label={say('The pendulums now','两个双摆现在的位置')} summary={say(`After ${s.t} s, starting from ${s.angle}°.`,`从 ${s.angle}° 出发，${s.t} 秒之后。`)} spec={{equal:true,x:{label:'x',unit:'m',min:-2.2,max:2.2},y:{label:'y',unit:'m',min:-2.2,max:2.2},series:[{id:'a',label:say('First','第一个'),kind:'line',points:rods(s.a)},{id:'b',label:say('Second','第二个'),kind:'line',points:rods(s.b)},{id:'p',label:say('Path of the first tip, last 5 s','第一个末端最近 5 秒的轨迹'),kind:'line',points:s.path.slice(-100)}]}}/>
   <Plot2D lang={lang} label={say('Difference between the two','两者的差异')} spec={{x:{label:say('Time','时间'),unit:'s',min:0,max:Math.max(10,s.t)},y:{label:say('Difference','差异'),unit:'rad',min:1e-11,max:1e3,scale:'log'},series:[{id:'d',label:say('Largest difference of the angles','角度的最大差异'),kind:'line',points:s.sep}]}}/></>}
  instruments={<Readouts items={[[say('Time','时间'),`${s.t} s`],[say('Difference','差异'),`${small(s.sep.at(-1)![1])} rad`],[say('Energy error','能量误差'),`${(100*s.drift).toPrecision(2)} %`],[say('1 rad apart after','相差 1 rad 用时'),s.far===null?'—':`${s.far.toFixed(1)} s`]]}/>}
  notebook={{hypothesisPrompt:L('From a large angle, you make the starting difference a thousand times smaller. How much longer do the two stay together?','从大角度出发，把起始差异缩小一千倍。两者保持一致的时间会延长多少？'),hypothesisDone:s.prediction!==null,hypothesisControl:<Options label={say('Prediction','预测')} value={s.prediction} options={[['same',say('not at all','完全不会')],['little',say('a little','稍长一点')],['double',say('a thousand times','一千倍')]]} onPick={value=>go({type:'predict',value})}/>,
   table:{caption:say('Runs','运行记录'),columns:['#',say('Angle (°)','角度 (°)'),say('Difference','差异'),say('Method','方法'),say('Time (s)','时间 (s)'),say('1 rad apart after (s)','相差 1 rad 用时 (s)'),say('Energy error (%)','能量误差 (%)')],rows:runs.map((r,i)=>[i+1,r.angle,`10${power(r.k)}`,names[r.method],r.t,r.far===null?'—':r.far.toFixed(1),(100*r.drift).toPrecision(2)])},results:[{label:say('Runs','运行次数'),value:String(runs.length)}]}}/>;
}
