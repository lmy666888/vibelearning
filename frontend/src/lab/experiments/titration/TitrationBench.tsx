import {useEffect,useMemo,useState} from 'react';
import type {Localized} from '../../../platform/domain/contracts';
import {useSay} from '../../../pages/ui';
import {LabBench} from '../../bench/LabBench';
import {useRun} from '../../bench/useRun';
import {ACIDS,INDICATORS,type Acid,type Indicator} from './chemistry';
import {CAPACITY_ML,DEFAULT_PARAMS,DROP_ML,analysis,titration,type Eye,type TitrationAction,type TitrationParams,type TitrationState} from './definition';

const ACID_NAMES:Record<Acid['id'],[string,string]>={hcl:['Hydrochloric acid (strong)','盐酸（强酸）'],acetic:['Acetic acid (weak, pKa 4.76)','醋酸（弱酸，pKa 4.76）'],phosphoric:['Phosphoric acid (triprotic)','磷酸（三元酸）']};
const IND_NAMES:Record<Indicator['id'],[string,string]>={phenolphthalein:['Phenolphthalein','酚酞'],'methyl-orange':['Methyl orange','甲基橙'],'bromothymol-blue':['Bromothymol blue','溴百里酚蓝']};
const STREAM_ML=0.1,STREAM_MS=120;
const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});

/** Collapses runs of burette additions into one notebook line. */
export function summarizeSteps(actions:readonly TitrationAction[]):Localized[]{
 const out:Localized[]=[];let pending=0,count=0;
 const flush=()=>{if(pending>0){const v=Math.round(pending*1000)/1000;out.push(L(`Added ${v} mL NaOH${count>1?` (${count} additions)`:''}`,`加入 ${v} mL NaOH${count>1?`（分 ${count} 次）`:''}`));}pending=0;count=0;};
 for(const a of actions){if(a.type==='add'){pending+=a.volume;count++;continue;}if(a.type==='drop'){pending+=a.count*DROP_ML;count++;continue;}flush();out.push(titration.describe(a));}
 flush();return out;
}

export function TitrationCurve({state,label}:{state:TitrationState;label:string}){
 const a=analysis(state),max=Math.min(CAPACITY_ML,Math.max(10,Math.ceil((Math.max(state.vb,...(state.vb>=a.ve[0]?[a.ve[0]]:[]))+5)/5)*5));
 const W=520,H=280,l=40,b=30,x=(v:number)=>l+v/max*(W-l-10),y=(p:number)=>H-b-p/14*(H-b-10);
 const pts=state.log.filter(p=>p.vb<=max);
 const marks=[...a.ve.map((v,i)=>({v,label:a.ve.length>1?`Ve${i+1}`:'Ve'})),...a.half.map((v,i)=>({v,label:a.half.length>1?`½Ve${i+1}`:'½Ve'}))].filter(m=>m.v<=state.vb&&m.v<=max);
 const summary=pts.length>1?`${label}: ${pts.length} points from 0 to ${state.vb} mL, pH ${pts[0].ph.toFixed(2)} → ${pts.at(-1)!.ph.toFixed(2)}.${marks.length?` Marked: ${marks.map(m=>`${m.label} ${m.v.toFixed(2)} mL`).join(', ')}.`:''}`:`${label}: no data yet.`;
 return <figure style={{margin:0}}><svg className="lab-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} data-testid="titration-curve">
  {[0,2,4,6,8,10,12,14].map(p=><g key={p}><line className="grid" x1={l} x2={W-10} y1={y(p)} y2={y(p)}/><text x={l-6} y={y(p)+4} textAnchor="end">{p}</text></g>)}
  {Array.from({length:max/5+1},(_,i)=>i*5).map(v=><text key={v} x={x(v)} y={H-b+16} textAnchor="middle">{v}</text>)}
  <line className="axis" x1={l} x2={W-10} y1={H-b} y2={H-b}/><line className="axis" x1={l} x2={l} y1={10} y2={H-b}/>
  <text x={W-10} y={H-4} textAnchor="end">V(NaOH) / mL</text><text x={4} y={12}>pH</text>
  {marks.map(m=><g key={m.label} className="mark" data-mark={m.label}><line x1={x(m.v)} x2={x(m.v)} y1={10} y2={H-b}/><text x={x(m.v)+4} y={22}>{m.label}</text></g>)}
  {pts.length>1&&<polyline className="curve" points={pts.map(p=>`${x(p.vb).toFixed(1)},${y(p.ph).toFixed(1)}`).join(' ')}/>}
  {pts.length>0&&<circle className="pt" cx={x(pts.at(-1)!.vb)} cy={y(pts.at(-1)!.ph)} r={4}/>}
 </svg><figcaption className="lab-sr">{summary}</figcaption></figure>;
}

function Burette({state,zh}:{state:TitrationState;zh:boolean}){
 const top=20,len=300,yAt=(v:number)=>top+v/CAPACITY_ML*len,level=yAt(state.vb),obs=titration.observe(state),eyeY=level+(state.eye==='above'?-26:state.eye==='below'?26:0);
 return <svg viewBox="0 0 260 460" className="lab-apparatus-svg" role="img" aria-label={zh?`滴定管液面在 ${state.vb.toFixed(2)} mL；锥形瓶颜色 ${obs.color}`:`Burette level at ${state.vb.toFixed(2)} mL; flask colour ${obs.color}`} data-testid="titration-bench">
  <rect x="110" y={top} width="24" height={len} rx="4" fill="var(--surface-2)" stroke="var(--border)"/>
  <rect x="112" y={level} width="20" height={top+len-level} fill="color-mix(in srgb,var(--accent) 25%,transparent)"/>
  <path d={`M112 ${level} q10 6 20 0`} fill="none" stroke="var(--accent)" strokeWidth="1.5"/>
  {Array.from({length:11},(_,i)=>i*5).map(v=><g key={v}><line x1="110" x2="100" y1={yAt(v)} y2={yAt(v)} stroke="var(--text-muted)"/><text x="96" y={yAt(v)+4} textAnchor="end" fontSize="10" fill="var(--text-muted)">{v}</text></g>)}
  <g aria-hidden="true"><circle cx="190" cy={eyeY} r="9" fill="none" stroke="var(--text)"/><circle cx="187" cy={eyeY} r="3" fill="var(--text)"/><line x1="181" y1={eyeY} x2="134" y2={level} stroke="var(--text-muted)" strokeDasharray="3 3"/></g>
  <path d={`M118 ${top+len} l0 18 l4 10 l4 -10 l0 -18`} fill="var(--surface-2)" stroke="var(--border)"/>
  {state.vb>0&&<circle key={state.vb} className="lab-drop" cx="122" cy="352" r="3.5" aria-hidden="true"/>}
  <g className="lab-flask" data-mixed={String(obs.mixed)}>
   <path d="M108 360 l0 26 l-46 60 q-4 8 6 8 l108 0 q10 0 6 -8 l-46 -60 l0 -26 z" fill="var(--surface-2)" stroke="var(--border)"/>
   <path d="M74 430 l100 0 l8 12 q2 6 -6 6 l-104 0 q-8 0 -6 -6 z" fill={String(obs.color)} data-testid="flask-liquid" data-color={String(obs.color)}/>
   {obs.streak&&<path d="M124 402 q-6 14 4 28" stroke={String(obs.streak)} strokeWidth="5" fill="none" strokeLinecap="round"/>}
  </g>
 </svg>;
}

export default function TitrationBench(){
 const {say,lang}=useSay(),zh=lang==='zh-CN';
 const api=useRun(titration,'acid-base-titration:main',DEFAULT_PARAMS);
 const s=api.state,obs=titration.observe(s),a=useMemo(()=>analysis(s),[s]);
 const [prediction,setPrediction]=useState(s.prediction?.toString()??''),[flowing,setFlowing]=useState(false);
 const {dispatch}=api;
 useEffect(()=>{if(!flowing)return;const t=setInterval(()=>dispatch({type:'add',volume:STREAM_ML}),STREAM_MS);return()=>clearInterval(t);},[flowing,dispatch]);
 useEffect(()=>{if(api.error)setFlowing(false);},[api.error]);
 useEffect(()=>{if(obs.overshoot!==null&&flowing)setFlowing(false);},[obs.overshoot,flowing]);
 const params=s.unknown?{...DEFAULT_PARAMS,acid:s.acid,unknown:true}:{...DEFAULT_PARAMS,acid:s.acid};
 const restart=(p:Partial<TitrationParams>)=>{setFlowing(false);setPrediction('');api.restart({...params,...p},Math.floor(Math.random()*1e9));};
 const nb={
  hypothesisPrompt:L(`Before titrating: at what NaOH volume do you expect the equivalence point? (${s.va} mL of ${s.unknown?'an unknown':s.ca} M acid, ${s.cb} M NaOH)`,`滴定前：你预计加入多少 mL NaOH 时到达等当点？（${s.va} mL ${s.unknown?'未知浓度':`${s.ca} M`} 的酸，${s.cb} M NaOH）`),
  hypothesisDone:s.prediction!==null,
  hypothesisControl:<div className="lab-row"><label className="lab-row">{say('Predicted volume (mL)','预测体积（mL）')}<input type="number" min={0} max={50} step={0.05} value={prediction} onChange={e=>setPrediction(e.target.value)} style={{width:'7em'}}/></label>
   <button onClick={()=>dispatch({type:'predict',volume:Number(prediction)})} disabled={prediction===''}>{say('Record prediction','记录预测')}</button>{s.prediction!==null&&<span>{say(`Recorded: ${s.prediction} mL`,`已记录：${s.prediction} mL`)}</span>}</div>,
  table:{caption:say('pH after each addition (auto-recorded)','每次加入后的 pH（自动记录）'),columns:[say('V(NaOH) / mL','V(NaOH) / mL'),'pH'],rows:s.log.slice(-200).map(p=>[p.vb.toFixed(2),p.ph.toFixed(2)])},
  chart:<TitrationCurve state={s} label={say('Titration curve','滴定曲线')}/>,
  results:[
   ...(s.vb>=(a.ve[0]??Infinity)?[{label:say('Equivalence volume (model)','等当点体积（模型）'),value:`${a.ve[0].toFixed(2)} mL, pH ${a.phAt(a.ve[0]).toFixed(2)}`}]:[]),
   ...(a.half.length&&s.vb>=a.half[0]?[{label:say('Half-equivalence','半等当点'),value:`${a.half[0].toFixed(2)} mL, pH ${a.phAt(a.half[0]).toFixed(2)} ≈ pKa ${ACIDS[s.acid].pKa[0]}`}]:[]),
   ...(s.endpoint?[{label:say('Your end point','你的终点'),value:`${s.endpoint.reading} mL`}]:[]),
  ],
 };
 return <LabBench def={titration} api={api} steps={summarizeSteps(api.run.actions.slice(0,api.run.cursor))}
  lead={L('Titrate an acid with 0.1 M sodium hydroxide. pH is solved from the charge balance at every drop.','用 0.1 M 氢氧化钠滴定酸。每一滴后的 pH 都由电荷平衡方程数值求解。')}
  apparatus={<>
   <label className="lab-field"><span>{say('Acid in the flask','锥形瓶中的酸')}</span><select value={s.acid} onChange={e=>restart({acid:e.target.value as Acid['id']})}>{(Object.keys(ACIDS) as Acid['id'][]).map(id=><option key={id} value={id}>{ACID_NAMES[id][zh?1:0]}</option>)}</select></label>
   <label className="lab-row"><input type="checkbox" checked={s.unknown} onChange={e=>restart({unknown:e.target.checked})}/>{say('Unknown concentration','未知浓度')}</label>
   <p className="m6-note">{s.unknown?say(`${s.va} mL acid of unknown concentration`,`${s.va} mL 未知浓度的酸`):say(`${s.va} mL of ${s.ca} M acid`,`${s.va} mL ${s.ca} M 的酸`)} · {say(`burette: ${s.cb} M NaOH`,`滴定管：${s.cb} M NaOH`)}</p>
   <div className="lab-field"><span>{say('Indicator (add before titrating)','指示剂（滴定前加入）')}</span><div className="lab-row" role="group" aria-label={say('Indicator','指示剂')}>
    {(Object.keys(INDICATORS) as Indicator['id'][]).map(id=><button key={id} aria-pressed={s.indicator===id} onClick={()=>dispatch({type:'indicator',id})}><span>{IND_NAMES[id][zh?1:0]}</span></button>)}</div>
    <small className="m6-note">{say('Ranges: methyl orange 3.1–4.4 · bromothymol blue 6.0–7.6 · phenolphthalein 8.2–10.0','变色范围：甲基橙 3.1–4.4 · 溴百里酚蓝 6.0–7.6 · 酚酞 8.2–10.0')}</small></div>
  </>}
  bench={<div className="lab-titration">
   <Burette state={s} zh={zh}/>
   <div className="lab-row" role="group" aria-label={say('Burette and flask controls','滴定管与锥形瓶操作')}>
    <button aria-pressed={flowing} onClick={()=>setFlowing(f=>!f)}>{flowing?say('Close tap','关闭旋塞'):say('Open tap','打开旋塞')}</button>
    <button onClick={()=>dispatch({type:'add',volume:1})}>{say('+1 mL','+1 mL')}</button>
    <button onClick={()=>dispatch({type:'drop',count:1})}>{say('+1 drop','+1 滴')}</button>
    <button onClick={()=>dispatch({type:'drop',count:5})}>{say('+5 drops','+5 滴')}</button>
    <button onClick={()=>dispatch({type:'swirl'})}>{say('Swirl','摇匀')}</button>
   </div>
   <div className="lab-row"><label className="lab-row">{say('Eye position','视线位置')}<select value={s.eye} onChange={e=>dispatch({type:'eye',eye:e.target.value as Eye})}>
    <option value="level">{say('Level with meniscus','与凹液面相平')}</option><option value="above">{say('Above (looking down)','俯视')}</option><option value="below">{say('Below (looking up)','仰视')}</option></select></label>
    <button className="m6-primary" onClick={()=>dispatch({type:'endpoint'})}>{say('Record end point','记录终点')}</button></div>
   {!s.mixed&&<p className="m6-note">{say('Swirl to mix before judging the colour.','判断颜色前先摇匀。')}</p>}
  </div>}
  instruments={<>
   <div className="lab-readout"><span>{say('pH meter','pH 计')}</span><output data-testid="ph-reading">{Number(obs.pH).toFixed(2)}</output></div>
   <div className="lab-readout"><span>{say('Burette reading','滴定管读数')}</span><output data-testid="burette-reading">{Number(obs.reading).toFixed(2)} mL</output>{s.eye!=='level'&&<small className="m6-note">{say('Parallax: not read at eye level','视差：没有平视读数')}</small>}</div>
   {obs.overshoot!==null&&<div className="lab-banner" role="status">{say(`Past the equivalence point by ${obs.overshoot} mL.`,`已超过等当点 ${obs.overshoot} mL。`)}<button onClick={api.undo}>{say('Undo','撤销')}</button></div>}
   <TitrationCurve state={s} label={say('Titration curve','滴定曲线')}/>
   <p className="m6-note">{say('Model: 25 °C, ideal solution, pH from the charge balance. Lines are marked once you titrate past them.','模型：25 °C、理想溶液，pH 由电荷平衡求出。滴定越过等当点后才会标出。')}</p>
  </>}
  notebook={nb}/>;
}
