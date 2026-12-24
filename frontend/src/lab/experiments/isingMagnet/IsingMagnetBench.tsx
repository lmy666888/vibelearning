import {useSay} from '../../../pages/ui';
import {LabBench} from '../../bench/LabBench';
import {useRun} from '../../bench/useRun';
import {Grid} from '../../../interactive/primitives/Grid';
import {Plot2D} from '../../../interactive/primitives/Plot2D';
import {isingEnergy,magnetization} from '../../../engines/statmech';
import {Dial,L,Options,Readouts} from '../parts';
import {AVERAGE,GUESSES,bracket,isingMagnet} from './definition';

export default function IsingMagnetBench(){
 const {say,lang}=useSay(),api=useRun(isingMagnet,'ising-magnet:main'),s=api.state,go=api.dispatch,m=magnetization(s.s),free=s.rows.filter(r=>r.h===0),b=bracket(s.rows);
 return <LabBench def={isingMagnet} api={api} steps={api.run.actions.slice(0,api.run.cursor).map(isingMagnet.describe)} lead={L('A lattice of spins in a heat bath, moved by the Metropolis rule. Temperatures are in units of the coupling between neighbours.','热浴中的自旋晶格，按 Metropolis 规则演化。温度以相邻自旋的耦合强度为单位。')}
  apparatus={<><Dial label={say('Temperature','温度')} value={s.T} min={.5} max={5} step={.1} onSet={T=>go({type:'temperature',T})}/><Dial label={say('Magnetic field','磁场')} value={s.h} min={-1} max={1} step={.05} onSet={h=>go({type:'field',h})}/>
   <div className="lab-row"><button onClick={()=>go({type:'reset',start:'random'})}>{say('Random spins','随机自旋')}</button><button onClick={()=>go({type:'reset',start:'up'})}>{say('All up','全部向上')}</button></div><p>{say('Give the lattice time after every change: near the critical point it settles slowly.','每次改变后都要给晶格时间：在临界点附近，它稳定得很慢。')}</p></>}
  bench={<><div className="lab-row" role="group" aria-label={say('Run','运行')}>{[10,50,200].map(n=><button key={n} onClick={()=>go({type:'run',sweeps:n})}>{say(`Run ${n} sweeps`,`运行 ${n} 轮`)}</button>)}<button className="m6-primary" onClick={()=>go({type:'record'})}>{say(`Record (${AVERAGE} sweeps)`,`记录（${AVERAGE} 轮）`)}</button></div>
   <Grid lang={lang} label={say('Spins','自旋')} spec={{rows:s.s.L,cols:s.s.L,cells:s.s.spins.map(x=>x>0?1:0),states:[{label:say('down','向下'),tone:'empty'},{label:say('up','向上'),tone:'full'}]}}/>
   {!!free.length&&<Plot2D lang={lang} label={say('Records without a field','无磁场时的记录')} spec={{x:{label:say('Temperature','温度'),min:.5,max:5},y:{label:say('Size of the magnetization','磁化强度大小'),min:0,max:1.05},series:[{id:'r',label:say('Records','记录'),kind:'points',points:free.map(r=>[r.T,r.abs])}]}}/>}</>}
  instruments={<><Readouts items={[[say('Magnetization','磁化强度'),m.toFixed(2)],[say('Energy per spin','每个自旋的能量'),isingEnergy(s.s,s.h).toFixed(2)],[say('Sweeps','轮数'),s.s.sweeps]]}/>{b&&<p role="status">{say(`Critical temperature between ${b[0]} and ${b[1]}`,`临界温度在 ${b[0]} 与 ${b[1]} 之间`)}</p>}</>}
  notebook={{hypothesisPrompt:L('Without a field, up to about which temperature does the lattice stay magnetized?','没有磁场时，晶格大约在多高温度以下保持磁化？'),hypothesisDone:s.prediction!==null,hypothesisControl:<Options label={say('Prediction','预测')} value={s.prediction} options={GUESSES.map(g=>[g,String(g)] as const)} onPick={value=>go({type:'predict',value})}/>,
   table:{caption:say('Averages','平均值'),columns:['#',say('Temperature','温度'),say('Field','磁场'),say('Magnetization','磁化强度'),say('Its size','大小'),say('Energy per spin','每自旋能量')],rows:s.rows.map((r,i)=>[i+1,r.T,r.h,r.m.toFixed(3),r.abs.toFixed(3),r.e.toFixed(3)])},
   results:[{label:say('Critical temperature','临界温度'),value:b?`${b[0]} – ${b[1]}`:'—'}]}}/>;
}
