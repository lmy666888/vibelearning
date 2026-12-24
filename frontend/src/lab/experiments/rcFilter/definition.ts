import {ok,type ExperimentDefinition} from '../../engine/types';
import {cutoff,rc} from '../../../engines/signals';
import {createRng,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Generator settings, Hz. `mix` is a 100 Hz signal of 1 V with a 10 kHz disturbance of 0.5 V. */
export const FREQS=[10,20,50,100,200,500,1000,2000,5000,10000,20000,50000,100000] as const,SIGNAL={f:100,V:1},HUM={f:10000,V:.5},WAVES=['sine','square','mix'] as const,CHOICES=['double','half','same'] as const,ERROR=.01;
export type ScopeWave=typeof WAVES[number];
export interface ScopeRow {R:number;f:number;out:'C'|'R';/** Output amplitude for 1 V in. */gain:number}
export interface FilterState {seed:number;/** Hidden capacitor, nF. */nF:number;R:number;f:number;wave:ScopeWave;out:'C'|'R';rows:ScopeRow[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claim:number|null;/** Best try at the cleaning task. */clean:{R:number;signal:number;hum:number}|null}
export type FilterAction={type:'predict';value:typeof CHOICES[number]}|{type:'setup';R:number;f:number;wave:ScopeWave;out:'C'|'R'}|{type:'record'}|{type:'claim';nF:number}|{type:'clean'};
export const corner=(s:Pick<FilterState,'R'|'nF'>)=>cutoff(s.R*1e3,s.nF*1e-9);
export const kind=(out:'C'|'R')=>out==='C'?'low' as const:'high' as const;
/** Shares of signal and disturbance that pass. */
export const passes=(s:FilterState,R=s.R)=>{const fc=corner({R,nF:s.nF}),k=kind(s.out);return {signal:rc(k,SIGNAL.f,fc).gain,hum:rc(k,HUM.f,fc).gain};};
/** What the oscilloscope's cursor shows: right to about 1 %. */
export function reading(s:FilterState):number{const g=createRng(s.seed*1000+s.rows.length);let z=-6;for(let i=0;i<12;i++)z+=uniform(g);return Math.round(rc(kind(s.out),s.f,corner(s)).gain*(1+ERROR*z)*1000)/1000;}
/** Largest set of readings with one resistor across the capacitor. */
export function sweep(rows:readonly ScopeRow[]):ScopeRow[]{let best:ScopeRow[]=[];for(const R of new Set(rows.map(r=>r.R))){const one=new Map(rows.filter(r=>r.R===R&&r.out==='C').map(r=>[r.f,r]));if(one.size>best.length)best=[...one.values()].sort((a,b)=>a.f-b.f);}return best;}

export const rcFilterLab:ExperimentDefinition<FilterState,FilterAction>={
 id:'oscilloscope-rc-filter',domain:'engineering',stage:'intermediate',title:L('Measure and design a filter','测量并设计滤波器'),
 objectives:[L('Measure a frequency response with generator and oscilloscope','用信号发生器和示波器测量频率响应'),L('Find an unknown capacitor from the cutoff frequency','由截止频率求出未知电容'),L('Choose a resistor that removes a disturbance and keeps the signal','选择电阻，去除干扰并保留信号')],
 safetyRules:[L('The generator gives 1 V, which is harmless. Never connect an oscilloscope to the mains: its ground clip is joined to earth and can cause a short circuit.','信号发生器输出 1 V，没有危险。切勿把示波器接到市电：探头的接地夹与大地相连，可能造成短路。')],
 apparatus:[{id:'gen',name:L('Signal generator, 1 V amplitude','信号发生器，振幅 1 V')},{id:'rc',name:L('Adjustable resistor and an unlabelled capacitor in series','可调电阻与一个没有标签的电容串联')},{id:'scope',name:L('Two-channel oscilloscope','双通道示波器'),detail:L('Readings are right to about 1 %','读数误差约 1%')}],
 instruments:[{id:'g',name:L('Output / input','输出 / 输入'),observable:'gain',unit:'',digits:3}],
 init(seed){const g=createRng(seed);return {seed,nF:Math.round((4+18*uniform(g))*10)/10,R:10,f:100,wave:'sine',out:'C',rows:[],prediction:null,predictedFirst:false,claim:null,clean:null};},step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your readings.','记录本会把它与你的读数比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'setup':if(!(Number.isInteger(a.R)&&a.R>=1&&a.R<=200)||!(FREQS as readonly number[]).includes(a.f)||!WAVES.includes(a.wave)||(a.out!=='C'&&a.out!=='R'))return refuse('bad_setup',['That setting is not available.','没有这个设置。'],['The resistor goes from 1 to 200 kΩ, the generator from 10 Hz to 100 kHz.','电阻范围为 1 到 200 kΩ，发生器为 10 Hz 到 100 kHz。'],['Choose values in the range.','请选择范围内的值。']);return ok({...s,R:a.R,f:a.f,wave:a.wave,out:a.out});
  case 'record':if(s.wave!=='sine')return refuse('not_sine',['The ratio is defined for a sine wave only.','只有正弦波才能定义振幅之比。'],['Other waves contain many frequencies, and each is weakened differently.','其他波形含有许多频率，每个频率的减弱程度不同。'],['Switch the generator to sine.','请把发生器切换到正弦波。']);if(s.rows.length>=100)return refuse('full',['The table is full.','表格已满。'],['A hundred readings are more than enough here.','这里一百个读数绰绰有余。'],['Undo some of them.','请撤销一些。']);return ok({...s,rows:[...s.rows,{R:s.R,f:s.f,out:s.out,gain:reading(s)}]});
  case 'claim':if(s.rows.length<4)return refuse('too_early',['There is not enough data for this yet.','数据还不够。'],['One reading can be off by a few percent.','单个读数可能偏差百分之几。'],['Record at least four readings, some of them near the cutoff.','请至少记录四个读数，其中几个要靠近截止频率。']);if(!(a.nF>0&&a.nF<=1000))return refuse('bad_claim',['Give a value between 0 and 1000 nF.','请给出 0 到 1000 nF 之间的值。'],['The capacitor is a small one.','这是一个小电容。'],['Use C = 1/(2π R f) at the cutoff and mind the units.','在截止频率处用 C = 1/(2π R f)，并注意单位。']);return ok({...s,claim:a.nF});
  case 'clean':{if(s.wave!=='mix')return refuse('not_mix',['The disturbed signal is not connected.','没有接入带干扰的信号。'],['This test needs the signal with its 10 kHz disturbance.','这项测试需要带有 10 kHz 干扰的信号。'],['Switch the generator to “signal with disturbance”.','请把发生器切换到“带干扰的信号”。']);const p=passes(s);return ok({...s,clean:{R:s.R,...p}});}
 }},
 observe:s=>({gain:s.rows.at(-1)?.gain??null}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first reading','首次读数前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare it with sweeps for two resistors.','与两个不同电阻的测量结果比较。'))},
  {id:'response',label:L('Measured the response from flat to steep','测出从平坦到陡降的频率响应'),check:s=>{const r=sweep(s.rows),good=r.length>=6&&r[0].gain>.95&&r.at(-1)!.gain<.15;return good?{passed:true,detail:L(`${r.length} frequencies with ${r[0].R} kΩ, from ${r[0].gain} down to ${r.at(-1)!.gain}.`,`用 ${r[0].R} kΩ 测了 ${r.length} 个频率，从 ${r[0].gain} 降到 ${r.at(-1)!.gain}。`)}:{passed:false,detail:L('With one resistor, output across the capacitor: record at least six frequencies, from a ratio above 0.95 to one below 0.15.','保持同一个电阻，从电容上取输出：记录至少六个频率，比值从 0.95 以上到 0.15 以下。')};}},
  {id:'capacitor',label:L('Capacitor within 5 %','电容误差在 5% 以内'),check:s=>s.claim===null?{passed:false,detail:L('At the cutoff the ratio is 0.71 and C = 1/(2π R f).','截止频率处比值为 0.71，且 C = 1/(2π R f)。')}:Math.abs(s.claim/s.nF-1)<=.05?{passed:true,detail:L(`Your value ${s.claim} nF; the capacitor has ${s.nF} nF.`,`你的结果是 ${s.claim} nF；电容的值是 ${s.nF} nF。`)}:{passed:false,detail:L('Your value does not fit the readings. Look for the frequency or resistor that gives exactly 0.71.','你的结果与读数不符。请找出比值恰好为 0.71 的频率或电阻。')}},
  {id:'clean',label:L('Kept the signal, removed the disturbance','保留信号，去除干扰'),check:s=>{if(!s.clean)return {passed:false,detail:L('Connect the disturbed signal, choose R and test: at least 90 % of the signal and at most 3 % of the disturbance may pass.','接入带干扰的信号，选择 R 并测试：信号至少通过 90%，干扰最多通过 3%。')};const {signal,hum,R}=s.clean,t=L(`With ${R} kΩ: ${(100*signal).toFixed(0)} % of the signal and ${(100*hum).toFixed(1)} % of the disturbance pass.`,`${R} kΩ 时：信号通过 ${(100*signal).toFixed(0)}%，干扰通过 ${(100*hum).toFixed(1)}%。`);return {passed:signal>=.9&&hum<=.03,detail:t};}},
 ],
 describe(a){switch(a.type){case 'predict':return a.value==='double'?L('Predicted: it doubles','预测：加倍'):a.value==='half'?L('Predicted: it halves','预测：减半'):L('Predicted: unchanged','预测：不变');case 'setup':return L(`${a.R} kΩ, ${a.wave==='mix'?'disturbed signal':`${a.wave}, ${a.f} Hz`}, output across ${a.out==='C'?'the capacitor':'the resistor'}`,`${a.R} kΩ，${a.wave==='mix'?'带干扰的信号':`${a.wave==='sine'?'正弦波':'方波'}，${a.f} Hz`}，从${a.out==='C'?'电容':'电阻'}上取输出`);case 'record':return L('Recorded a reading','记录读数');case 'claim':return L(`Claimed C = ${a.nF} nF`,`提交 C = ${a.nF} nF`);case 'clean':return L('Tested the filter on the disturbed signal','用带干扰的信号测试滤波器');}},
};
