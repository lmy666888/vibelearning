import {ok,type ExperimentDefinition} from '../../engine/types';
import {BELL,run,same,type Step} from '../../../engines/circuits';
import {probabilities} from '../../../engines/qubits';
import {createRng,integer,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Three qubits, 200 repetitions per run. The tester turns the sign of one hidden place out of eight. */
export const N=3,SHOTS=200,MOST=16,CHOICES=['12','78','100'] as const,SINGLE=['H','X','Z'] as const;
export type Part={kind:'gate';gate:typeof SINGLE[number];on:number}|{kind:'cx';from:number;to:number}|{kind:'test'}|{kind:'mirror'};
export interface Row {parts:number;tests:number;counts:number[];bell:boolean;/** Chance of the hidden place, kept for the check only. */hit:number}
export interface CircuitState {seed:number;/** Hidden place 0 to 7. */place:number;circuit:Part[];rows:Row[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claim:number|null}
export type CircuitAction={type:'predict';value:typeof CHOICES[number]}|{type:'add';part:Part}|{type:'drop'}|{type:'clear'}|{type:'run'}|{type:'place';value:number};
const step=(p:Part,place:number):Step=>p.kind==='gate'?{gate:p.gate,on:p.on}:p.kind==='cx'?{gate:'X',on:p.to,controls:[p.from]}:p.kind==='test'?{gate:'oracle',marked:[place]}:{gate:'mirror'};
export const final=(s:Pick<CircuitState,'circuit'|'place'>)=>run(N,s.circuit.map(p=>step(p,s.place)));
/** Name of a place with qubit A first. */
export const bits=(k:number)=>`${k&1}${k>>1&1}${k>>2&1}`;
const Q='ABC';
export const partName=(p:Part)=>p.kind==='gate'?`${p.gate} ${Q[p.on]}`:p.kind==='cx'?`X ${Q[p.to]} (${Q[p.from]})`:p.kind;
const onWire=(q:number)=>Number.isInteger(q)&&q>=0&&q<N,valid=(p:Part)=>p.kind==='gate'?SINGLE.includes(p.gate)&&onWire(p.on):p.kind==='cx'?onWire(p.from)&&onWire(p.to)&&p.from!==p.to:p.kind==='test'||p.kind==='mirror';

export const groverCircuit:ExperimentDefinition<CircuitState,CircuitAction>={
 id:'grover-circuit',domain:'engineering',stage:'advanced',title:L('Build a quantum search','搭建量子搜索'),
 objectives:[L('Compose an entangled pair from two gates','用两个门组成纠缠对'),L('Find a hidden place with at most two tests','最多用两次检验找到隐藏的位置'),L('Read a result from repeated runs','从重复运行中读出结果')],
 safetyRules:[L('This is an exact simulation without disturbances. Real devices make errors in every gate.','这是没有干扰的精确模拟。真实设备的每个门都会出错。')],
 apparatus:[{id:'register',name:L('Three qubits A, B, C, all starting as 0','三个量子比特 A、B、C，都从 0 开始')},{id:'gates',name:L('Gates H, X, Z and controlled X','门 H、X、Z 和受控 X')},{id:'tester',name:L('Tester that turns the sign of one hidden place','检验器：翻转一个隐藏位置的符号')},{id:'mirror',name:L('Mirror at the mean','按平均值镜像')}],
 instruments:[{id:'tests',name:L('Tests used in the last run','上次运行使用的检验'),observable:'tests',unit:'',digits:0},{id:'top',name:L('Most frequent reading','最常见读数的占比'),observable:'top',unit:'%',digits:0}],
 init(seed){return {seed,place:integer(createRng(seed*13+5),2**N),circuit:[],rows:[],prediction:null,predictedFirst:false,claim:null};},step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook keeps it for comparison.','记录本会保存它以便比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:!s.rows.length});
  case 'add':if(!valid(a.part))return refuse('bad_setup',['This gate cannot be placed.','不能放置这个门。'],['A controlled X needs two different qubits.','受控 X 需要两个不同的量子比特。'],['Use the buttons.','请使用按钮。']);if(s.circuit.length>=MOST)return refuse('full',['The circuit is full.','线路已满。'],['It holds 16 parts.','它最多容纳 16 个部件。'],['Remove some parts.','请移除一些部件。']);return ok({...s,circuit:[...s.circuit,a.part]});
  case 'drop':return ok({...s,circuit:s.circuit.slice(0,-1)});case 'clear':return ok({...s,circuit:[]});
  case 'run':{if(s.rows.length>=100)return refuse('full',['The table is full.','表格已满。'],['There are more runs than you need.','运行次数已经超出需要。'],['Undo some of them.','请撤销一些。']);const f=final(s),p=probabilities(f),g=createRng(s.seed*1000+s.rows.length),counts=p.map(()=>0);for(let i=0;i<SHOTS;i++){let u=uniform(g),k=0;while(k<p.length-1&&(u-=p[k])>=0)k++;counts[k]++;}return ok({...s,rows:[...s.rows,{parts:s.circuit.length,tests:s.circuit.filter(q=>q.kind==='test').length,counts,bell:same(f,run(N,BELL))>.999,hit:p[s.place]}]});}
  case 'place':if(!s.rows.some(r=>r.tests>0))return refuse('too_early',['The tester has not been used yet.','还没有用过检验器。'],['Without a test every place is equally likely.','没有检验时，每个位置的机会都相同。'],['Run a circuit that contains the tester.','请运行一个包含检验器的线路。']);return Number.isInteger(a.value)&&a.value>=0&&a.value<2**N?ok({...s,claim:a.value}):refuse('bad_claim',['There is no such place.','没有这个位置。'],['The places are 000 to 111.','位置从 000 到 111。'],['Use the buttons.','请使用按钮。']);
 }},
 observe:s=>{const r=s.rows.at(-1);return {tests:r?.tests??null,top:r?100*Math.max(...r.counts)/SHOTS:null};},
 checks:[
  {id:'hypothesis',label:L('Predicted before the first run','首次运行前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare with a circuit that holds one test and one mirror.','与包含一次检验和一次镜像的线路比较。'))},
  {id:'pair',label:L('A and B entangled: only 000 and 110 appear','A 和 B 纠缠：只出现 000 和 110'),check:s=>s.rows.some(r=>r.bell)?{passed:true,detail:L('A and B always agree, C stays 0.','A 与 B 总是一致，C 保持 0。')}:{passed:false,detail:L('Spread A with H, then let A control an X on B.','用 H 展开 A，再用 A 控制作用于 B 的 X。')}},
  {id:'search',label:L('A run with at most 2 tests that hits the hidden place in 90 % or more','一次运行最多用 2 次检验，命中隐藏位置的机会达到 90%'),check:s=>{const r=s.rows.find(q=>q.tests<=2&&q.hit>=.9);return r?{passed:true,detail:L(`Chance ${(100*r.hit).toFixed(1)} % with ${r.tests} tests.`,`${r.tests} 次检验，机会 ${(100*r.hit).toFixed(1)}%。`)}:{passed:false,detail:L('First spread all three qubits evenly. Every test needs a mirror after it.','先把三个量子比特均匀展开。每次检验后都要有一次镜像。')};}},
  {id:'place',label:L('Hidden place named after such a run','在这样的运行之后说出隐藏位置'),check:s=>!s.rows.some(q=>q.tests<=2&&q.hit>=.9)?{passed:false,detail:L('A guess is not enough; run the search first.','猜测是不够的，请先运行搜索。')}:s.claim===null?{passed:false,detail:L('Which reading appears most often?','哪个读数出现得最多？')}:s.claim===s.place?{passed:true,detail:L(`The hidden place is ${bits(s.place)}.`,`隐藏的位置是 ${bits(s.place)}。`)}:{passed:false,detail:L('That is not it. Read the tallest bar.','不是它。请读最高的柱形。')}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted: about ${a.value} %`,`预测：约 ${a.value}%`);case 'add':{const n=partName(a.part);return a.part.kind==='test'?L('Added the tester','加入检验器'):a.part.kind==='mirror'?L('Added the mirror','加入镜像'):L(`Added ${n}`,`加入 ${n}`);}case 'drop':return L('Removed the last part','移除最后一个部件');case 'clear':return L('Emptied the circuit','清空线路');case 'run':return L('Ran the circuit 200 times','运行线路 200 次');case 'place':return L(`Claimed ${bits(a.value)}`,`提交 ${bits(a.value)}`);}},
};
