import {useEffect,useMemo,useRef,useState,type PointerEvent as RPointerEvent} from 'react';
import {useSearchParams} from 'react-router';
import type {Localized} from '../../../platform/domain/contracts';
import {useSay} from '../../../pages/ui';
import {LabBench} from '../../bench/LabBench';
import {useRun} from '../../bench/useRun';
import {recordLabEvent} from '../../bench/events';
import {recordLearning} from '../../../review/evidence';
import {BOARD,kindName,logic,readout,type LogicState} from './definition';
import {LEVELS,levelById,type LevelId} from './levels';
import {KINDS,portKey,type Bit,type Component,type PortRef} from './sim';
import {freeSpot,pin,size,wirePath} from './geometry';
import {capture} from './analyzer';
import {Waveform} from './Waveform';

export const PASSED_KEY='vibelearning.logic-levels.v1';
const readPassed=():LevelId[]=>{try{const v=JSON.parse(localStorage.getItem(PASSED_KEY)??'[]');return Array.isArray(v)?v.filter((x):x is LevelId=>!!levelById(x)):[];}catch{return [];}};
const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
const GATE_SYMBOL:Partial<Record<Component['type'],string>>={not:'¬',and:'&',or:'≥1',nand:'&̄',nor:'≥1̄',xor:'=1',dff:'D  ▷',
 'half-adder':'HA','full-adder':'FA',clock:'⎍'};

function Board({s,dispatch,lang,values}:{s:LogicState;dispatch:(a:Parameters<typeof logic.apply>[1])=>void;lang:'en'|'zh-CN';values:Map<string,Bit>}){
 const zh=lang==='zh-CN',svg=useRef<SVGSVGElement>(null);
 const [pending,setPending]=useState<PortRef|null>(null),[selected,setSelected]=useState<string|null>(null),[drag,setDrag]=useState<{id:string;dx:number;dy:number;x:number;y:number}|null>(null),[cursor,setCursor]=useState<{x:number;y:number}|null>(null);
 const pt=(e:{clientX:number;clientY:number})=>{const r=svg.current!.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*BOARD.w,y:(e.clientY-r.top)/r.height*BOARD.h};};
 const byId=new Map(s.circuit.components.map(c=>[c.id,c]));
 const at=(c:Component)=>drag&&drag.id===c.id?{...c,x:drag.x,y:drag.y}:c;
 const clickPin=(p:PortRef)=>{if(!pending){setPending(p);return;}if(pending.c!==p.c||pending.port!==p.port)dispatch({type:'connect',a:pending,b:p});setPending(null);};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{
  if(e.target instanceof HTMLElement&&['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
  if(e.key==='Escape'){setPending(null);setSelected(null);}
  if((e.key==='Delete'||e.key==='Backspace')&&selected){e.preventDefault();dispatch(selected.startsWith('w-')?{type:'disconnect',wire:selected}:{type:'remove',id:selected});setSelected(null);}
  if(selected&&!selected.startsWith('w-')&&e.key.startsWith('Arrow')){const c=byId.get(selected);if(!c||c.fixed)return;e.preventDefault();const d=e.shiftKey?40:10;
   dispatch({type:'move',id:c.id,x:c.x+(e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0),y:c.y+(e.key==='ArrowDown'?d:e.key==='ArrowUp'?-d:0)});}
 };window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[selected,dispatch,byId]);
 const value=(k:string)=>values.get(k)??'x';
 const down=(c:Component,e:RPointerEvent)=>{if(c.fixed||(e.target as Element).closest('[data-port],[data-bit]'))return;const p=pt(e);setDrag({id:c.id,dx:p.x-c.x,dy:p.y-c.y,x:c.x,y:c.y});setSelected(c.id);(e.currentTarget as Element).setPointerCapture?.(e.pointerId);};
 const move=(e:RPointerEvent)=>{const p=pt(e);if(pending)setCursor(p);if(drag)setDrag({...drag,x:Math.round(p.x-drag.dx),y:Math.round(p.y-drag.dy)});};
 const up=()=>{if(drag){const c=byId.get(drag.id)!;if(c.x!==drag.x||c.y!==drag.y)dispatch({type:'move',id:drag.id,x:drag.x,y:drag.y});setDrag(null);}};
 const pendingPos=pending&&byId.get(pending.c)?pin(at(byId.get(pending.c)!),pending.port):null;
 return <div className="lab-board-wrap"><svg ref={svg} className="lab-board" viewBox={`0 0 ${BOARD.w} ${BOARD.h}`} onPointerMove={move} onPointerUp={up} onPointerLeave={up}
  onClick={e=>{if(e.target===svg.current){setSelected(null);setPending(null);}}} role="group" aria-label={zh?'电路板':'Circuit board'} data-testid="logic-board">
  {s.circuit.wires.map(w=>{const a=byId.get(w.from.c),b=byId.get(w.to.c);if(!a||!b)return null;const v=value(portKey(w.from));
   return <path key={w.id} d={wirePath(pin(at(a),w.from.port),pin(at(b),w.to.port))} className="lab-wire" data-value={String(v)} data-selected={selected===w.id||undefined} data-wire={w.id}
    onClick={e=>{e.stopPropagation();setSelected(w.id);}} role="button" tabIndex={0} aria-label={zh?`导线 ${w.from.c}.${w.from.port} → ${w.to.c}.${w.to.port}，值 ${v}`:`Wire ${w.from.c}.${w.from.port} to ${w.to.c}.${w.to.port}, value ${v}`}
    onKeyDown={e=>{if(e.key==='Enter')setSelected(w.id);}}/>;})}
  {pendingPos&&cursor&&<path d={wirePath(pendingPos,cursor)} className="lab-wire lab-wire-pending"/>}
  {s.circuit.components.map(c0=>{const c=at(c0),{w,h}=size(c),k=KINDS[c.type];
   const ledOn=c.type==='led'&&value(s.circuit.wires.find(x=>x.to.c===c.id)?portKey(s.circuit.wires.find(x=>x.to.c===c.id)!.from):'')===1;
   return <g key={c.id} className="lab-part" data-type={c.type} data-id={c.id} data-selected={selected===c.id||undefined} data-fixed={c.fixed||undefined} onPointerDown={e=>down(c0,e)}>
    <rect x={c.x} y={c.y} width={w} height={h} rx="8" role={c.fixed?undefined:'button'} tabIndex={c.fixed?undefined:0} aria-label={c.fixed?undefined:`${kindName(c.type,lang)} ${c.id}`} onFocus={()=>{if(!c.fixed)setSelected(c.id);}}/>
    {c.type==='led'&&<circle cx={c.x+w/2+8} cy={c.y+h/2} r="9" className="lab-led" data-on={ledOn}/>}
    <text x={c.x+(c.type==='led'?w/2-10:c.type==='bus-in'?w/2+12:c.type==='bus-out'?w/2+8:w/2)} y={c.y+h/2+4} textAnchor="middle" className="lab-part-label">{c.label??GATE_SYMBOL[c.type]??c.type}</text>
    {(c.type==='bus-in'||c.type==='bus-out')&&(()=>{const bit=(b:number)=>{const k=c.type==='bus-in'?`${c.id}.b${b}`:(()=>{const w0=s.circuit.wires.find(x=>x.to.c===c.id&&x.to.port===`b${b}`);return w0?portKey(w0.from):'';})();return value(k);};
     const bits=[0,1,2,3].map(bit),n=bits.some(b=>b==='x')?null:bits.reduce<number>((t,b,i)=>t|((b as number)<<i),0);
     return <text x={c.x+(c.type==='bus-in'?w/2+12:w/2+8)} y={c.y+h/2+22} textAnchor="middle" className="lab-bus-value" data-testid={`bus-${c.id}`}>{n===null?'?':`= ${n}`}</text>;})()}
    {c.type==='switch'&&<g data-bit="y" role="switch" tabIndex={0} aria-checked={value(`${c.id}.y`)===1} aria-label={zh?`输入 ${c.id}`:`Input ${c.id}`}
     onClick={e=>{e.stopPropagation();dispatch({type:'set',input:c.id,value:value(`${c.id}.y`)===1?0:1});}} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();dispatch({type:'set',input:c.id,value:value(`${c.id}.y`)===1?0:1});}}}>
     <rect x={c.x+6} y={c.y+h-16} width={22} height={12} rx="6" className="lab-toggle" data-on={value(`${c.id}.y`)===1}/></g>}
    {c.type==='bus-in'&&[0,1,2,3].map(b=>{const on=value(`${c.id}.b${b}`)===1,cur=[0,1,2,3].reduce((n,i)=>n|((value(`${c.id}.b${i}`)===1?1:0)<<i),0);
     return <g key={b} data-bit={b} role="switch" tabIndex={0} aria-checked={on} aria-label={zh?`${c.id} 第 ${b} 位`:`${c.id} bit ${b}`} onClick={e=>{e.stopPropagation();dispatch({type:'set',input:c.id,value:cur^(1<<b)});}}
      onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();dispatch({type:'set',input:c.id,value:cur^(1<<b)});}}}>
      <rect x={c.x+8} y={pin(c,`b${b}`).y-7} width={20} height={14} rx="3" className="lab-toggle" data-on={on}/><text x={c.x+18} y={pin(c,`b${b}`).y+4} textAnchor="middle" className="lab-bit">{b}</text></g>;})}
    {k.inputs.map(p=>{const q=pin(c,p),ref={c:c.id,port:p},isPending=pending?.c===c.id&&pending.port===p;return <g key={p} data-port={`${c.id}.${p}`} role="button" tabIndex={0} aria-pressed={isPending} aria-label={zh?`${c.label??c.id} 输入 ${p}`:`${c.label??c.id} input ${p}`}
     onClick={e=>{e.stopPropagation();clickPin(ref);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();clickPin(ref);}}} className="lab-pin" data-pending={isPending||undefined}>
     <circle cx={q.x} cy={q.y} r="13" className="lab-pin-hit"/><circle cx={q.x} cy={q.y} r="5"/>{c.type!=='led'&&c.type!=='bus-out'&&k.inputs.length>1&&<text x={q.x+8} y={q.y+3} className="lab-pin-name">{p}</text>}</g>;})}
    {k.outputs.map(p=>{const q=pin(c,p),ref={c:c.id,port:p},isPending=pending?.c===c.id&&pending.port===p;return <g key={p} data-port={`${c.id}.${p}`} role="button" tabIndex={0} aria-pressed={isPending} aria-label={zh?`${c.label??c.id} 输出 ${p}`:`${c.label??c.id} output ${p}`}
     onClick={e=>{e.stopPropagation();clickPin(ref);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();clickPin(ref);}}} className="lab-pin" data-side="out" data-value={String(value(`${c.id}.${p}`))} data-pending={isPending||undefined}>
     <circle cx={q.x} cy={q.y} r="13" className="lab-pin-hit"/><circle cx={q.x} cy={q.y} r="5"/>{k.outputs.length>1&&c.type!=='bus-in'&&<text x={q.x-8} y={q.y+3} textAnchor="end" className="lab-pin-name">{p}</text>}</g>;})}
   </g>;})}
 </svg>
  <p className="m6-note">{pending?(zh?`已选中 ${pending.c}.${pending.port}，再点另一个引脚完成连线（Esc 取消）。`:`Selected ${pending.c}.${pending.port}: click another pin to finish the wire (Esc cancels).`)
   :(zh?'点击一个引脚，再点击另一个引脚来连线。拖动元件移动位置；选中后按 Delete 删除。':'Click a pin, then another pin, to wire them. Drag parts to move them; select and press Delete to remove.')}</p>
  {selected&&<button onClick={()=>{dispatch(selected.startsWith('w-')?{type:'disconnect',wire:selected}:{type:'remove',id:selected});setSelected(null);}}>{zh?'删除所选':'Delete selected'}</button>}
 </div>;
}

function LevelBench({level,passed,onPassed}:{level:LevelId;passed:LevelId[];onPassed:(l:LevelId)=>void}){
 const {say,lang,loc}=useSay(),[, setParams]=useSearchParams(),lvl=levelById(level)!;
 const api=useRun(logic,`digital-logic-adder:${level}`,{level});
 const s=api.state,read=useMemo(()=>readout(s),[s]),cap=useMemo(()=>capture(level,s.circuit,s.inputs),[level,s.circuit,s.inputs]);
 const allPassed=api.checks.every(c=>c.passed);
 useEffect(()=>{if(allPassed&&!passed.includes(level)){onPassed(level);recordLabEvent('digital-logic-adder','logic_level_passed',level);}},[allPassed,level,passed,onPassed]);
 const testedAt=useRef(api.run.cursor);
 useEffect(()=>{const c=api.run.cursor,last=api.run.actions[c-1];if(c<=testedAt.current||last?.type!=='test'||!s.lastTest){testedAt.current=Math.min(testedAt.current,c);return;}testedAt.current=c;
  const tries=api.run.actions.slice(0,c).filter(a=>a.type==='test').length;
  recordLearning({eventType:'answer_submitted',contentId:'digital-logic-adder',correct:s.lastTest.passed,attempts:Math.min(20,Math.max(1,tries)),hintUsed:false});},[api.run.cursor,api.run.actions,s.lastTest]);
 const t=s.lastTest,rows=t?[...t.rows].sort((a,b)=>Number(a.ok)-Number(b.ok)):[];
 const fmt=(r:Record<string,number|null>)=>Object.entries(r).map(([k,v])=>`${k}=${v??'X'}`).join(' ');
 const firstFail=rows.find(r=>!r.ok);
 return <LabBench def={logic} api={api} steps={api.run.actions.slice(0,api.run.cursor).filter(a=>a.type!=='move').map(a=>logic.describe(a))}
  lead={lvl.goal}
  apparatus={<>
   <nav aria-label={say('Levels','关卡')}><ol className="lab-levels">{LEVELS.map((l,i)=><li key={l.id}><button aria-current={l.id===level?'step':undefined} onClick={()=>setParams({level:l.id})}>
    <span aria-hidden="true">{passed.includes(l.id)?'✓':i+1}</span>{loc(l.title)}{passed.includes(l.id)&&<span className="lab-sr">{say(' (passed)',' （已通过）')}</span>}</button></li>)}</ol></nav>
   <div className="lab-field"><span>{say('Parts','元件')}</span><div className="lab-row" role="group" aria-label={say('Add a part','添加元件')}>
    {lvl.palette.map(k=><button key={k} onClick={()=>{const p=freeSpot(s.circuit,k,BOARD);api.dispatch({type:'place',kind:k,x:p.x,y:p.y});}}>+ {kindName(k,lang)}</button>)}</div></div>
   <details><summary>{say('Hint','提示')}</summary><p>{loc(lvl.hint)}</p></details>
  </>}
  bench={<Board s={s} dispatch={api.dispatch} lang={lang} values={read.values}/>}
  instruments={<>
   <div className="lab-readout"><span>{say('Outputs now','当前输出')}</span><output data-testid="logic-outputs">{fmt(read.outputs)}</output>
    {read.oscillating&&<small role="status">{say('Oscillating: a loop without a flip-flop keeps toggling.','振荡：一个不经过触发器的环路在不停翻转。')}</small>}</div>
   <button className="m6-primary" onClick={()=>api.dispatch({type:'test'})}>{say('Run test vectors','运行测试向量')}</button>
   {t&&<p role="status" data-testid="logic-test-summary" data-passed={t.passed}>{t.passed?say(`✓ All ${t.total} vectors pass.`,`✓ ${t.total} 个向量全部通过。`)
    :t.problem==='missing_outputs'?say('Some outputs are not connected.','还有输出没有接线。'):t.problem==='oscillation'?say('The circuit never settles.','电路无法稳定。'):say(`✗ ${t.failed} of ${t.total} vectors fail.`,`✗ ${t.total} 个向量中有 ${t.failed} 个失败。`)}</p>}
   {firstFail&&<p className="lab-banner" data-testid="logic-first-fail">{say(`First failure: inputs ${fmt(firstFail.inputs)} → expected ${fmt(firstFail.expected)}, got ${fmt(firstFail.actual)}.`,`第一个失败：输入 ${fmt(firstFail.inputs)} → 期望 ${fmt(firstFail.expected)}，实际 ${fmt(firstFail.actual)}。`)}</p>}
   <h3 className="lab-h3">{say('Logic analyzer','逻辑分析仪')}</h3>
   {cap.traces.length?<Waveform traces={cap.traces} tMax={cap.tMax} marks={cap.marks} label={say('Logic analyzer','逻辑分析仪')}
    summary={level==='adder-4bit'&&cap.settle!==null?say(`After A=1111, B=0001 the carry ripples through ${cap.traces.length} stages; ${cap.traces.at(-1)!.label} settles ${cap.settle} gate delays later.`,`A=1111、B=0001 后进位逐级经过 ${cap.traces.length} 级；${cap.traces.at(-1)!.label} 在 ${cap.settle} 个门延迟后稳定。`)
     :say(`${cap.traces.length} signals recorded by the simulator.`,`模拟器记录了 ${cap.traces.length} 路信号。`)}/>
    :<p className="m6-note">{level==='adder-4bit'?say('Wire C0 into a full adder’s Cin to see the carry chain.','把 C0 接到某个全加器的 Cin，就能看到进位链。'):say('Connect the outputs to see their waveforms.','把输出接好后就能看到波形。')}</p>}
   {level==='adder-4bit'&&cap.settle!==null&&<p data-testid="carry-settle" className="lab-detail">{say(`C${cap.traces.length} settles after ${cap.settle} gate delays = ${cap.traces.length} × ${cap.expected!/cap.traces.length} (one full-adder carry delay per stage).`,`C${cap.traces.length} 在 ${cap.settle} 个门延迟后稳定 = ${cap.traces.length} × ${cap.expected!/cap.traces.length}（每级一个全加器进位延迟）。`)}</p>}
  </>}
  notebook={{
   hypothesisPrompt:level==='adder-4bit'?L('How long will the last carry take to settle compared with one full adder? Why?','最后一位进位的稳定时间是单个全加器的多少倍？为什么？'):L('Before wiring: write the truth table you expect.','连线之前：写下你预期的真值表。'),
   hypothesisDone:api.hypothesis.trim().length>0,
   table:{caption:t?say(`Test vectors: ${t.total-t.failed} of ${t.total} pass (failures first)`,`测试向量：${t.total} 个中通过 ${t.total-t.failed} 个（失败的排在前面）`):say('Run the tests to fill this table.','运行测试后自动填入此表。'),
    columns:[say('Inputs','输入'),say('Expected','期望'),say('Actual','实际'),say('Result','结果')],rows:rows.slice(0,64).map(r=>[fmt(r.inputs),fmt(r.expected),fmt(r.actual),r.ok?'✓':'✗'])},
   results:[...(t?[{label:say('Vectors','测试向量'),value:`${t.total-t.failed}/${t.total}`}]:[]),...(cap.settle!==null&&level==='adder-4bit'?[{label:say('Carry settle time','进位稳定时间'),value:say(`${cap.settle} gate delays`,`${cap.settle} 个门延迟`)}]:[])],
  }}/>;
}

export default function LogicBench(){
 const [params]=useSearchParams(),level=(levelById(params.get('level')??'')?.id??'nand-universal') as LevelId;
 const [passed,setPassed]=useState<LevelId[]>(readPassed);
 const onPassed=(l:LevelId)=>setPassed(p=>{const n=[...new Set([...p,l])];try{localStorage.setItem(PASSED_KEY,JSON.stringify(n));}catch{/* memory only */}return n;});
 return <LevelBench key={level} level={level} passed={passed} onPassed={onPassed}/>;
}
