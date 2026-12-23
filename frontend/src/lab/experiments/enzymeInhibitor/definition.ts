import {ok,type ExperimentDefinition} from '../../engine/types';
import {rate,type Inhibition} from '../../../engines/enzymes';
import {createRng,integer,uniform} from '../../../engines/random';
import {L,fitLine,predictedCheck,refuse} from '../parts';

/** Substrate in mmol/L, inhibitor in µmol/L, rate in µmol/(L·min). */
export const SUBSTRATE=[.25,.5,1,2,4,8,16,32] as const,INHIBITOR=[0,10,20,40] as const,KINDS=['competitive','noncompetitive','uncompetitive'] as const,CHOICES=['vanish','stay'] as const,NOISE=.015;
export type Kind=typeof KINDS[number];
export interface RateRow {S:number;I:number;v:number}
export interface EnzymeState {seed:number;/** Hidden constants. */vmax:number;km:number;ki:number;kind:Kind;S:number;I:number;rows:RateRow[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claimV:number|null;claimK:number|null;claimKind:Kind|null}
export type EnzymeAction={type:'predict';value:typeof CHOICES[number]}|{type:'setup';S:number;I:number}|{type:'record'}|{type:'vmax';value:number}|{type:'km';value:number}|{type:'kind';value:Kind};
export function reading(s:EnzymeState):number{const g=createRng(s.seed*1000+s.rows.length);let z=-6;for(let i=0;i<12;i++)z+=uniform(g);return Math.round(10*rate({vmax:s.vmax,km:s.km},s.S,s.kind as Inhibition,s.I/s.ki)*(1+NOISE*z))/10;}
/** One series: S/v against S is a straight line with slope 1/Vmax and offset Km/Vmax (Hanes–Woolf). */
export function series(rows:readonly RateRow[],I:number){const p=rows.filter(r=>r.I===I&&r.v>0),levels=[...new Set(p.map(r=>r.S))].sort((a,b)=>a-b);return {points:p.map((r):[number,number]=>[r.S,r.S/r.v]),levels,line:levels.length>=3?fitLine(p.map(r=>[r.S,r.S/r.v] as const)):null};}
const wide=(l:readonly number[])=>l.length>=5&&l.at(-1)!/l[0]>=16;

export const enzymeInhibitor:ExperimentDefinition<EnzymeState,EnzymeAction>={
 id:'enzyme-inhibitor',domain:'science',stage:'advanced',title:L('What kind of brake is it?','这是哪种“刹车”？'),
 objectives:[L('Measure how the rate of an enzyme depends on its substrate','测量酶的速率与底物的关系'),L('Find Vmax and Km from a straight-line plot','用直线图求出 Vmax 和 Km'),L('Tell from the constants how an inhibitor acts','由常数判断抑制剂的作用方式')],
 safetyRules:[L('This is a simulation with an invented enzyme and inhibitor. In a real laboratory wear gloves and glasses.','这是模拟实验，酶和抑制剂都是虚构的。在真实实验室中应戴手套和护目镜。')],
 apparatus:[{id:'cell',name:L('Cell with a fixed amount of enzyme','装有固定量酶的比色皿')},{id:'s',name:L('Substrate, 0.25 to 32 mmol/L','底物，0.25 到 32 mmol/L')},{id:'i',name:L('Inhibitor, 0 to 40 µmol/L','抑制剂，0 到 40 µmol/L')},{id:'m',name:L('Photometer that follows the coloured product','跟踪有色产物的光度计'),detail:L('Rates are right to about 1.5 %','速率误差约 1.5%')}],
 instruments:[{id:'v',name:L('Rate at the start','初始速率'),observable:'v',unit:'µmol/(L·min)',digits:1}],
 init(seed){const g=createRng(seed);return {seed,vmax:Math.round(80+80*uniform(g)),km:Math.round(10*(1+2.5*uniform(g)))/10,ki:Math.round(10+15*uniform(g)),kind:KINDS[integer(g,3)],S:4,I:0,rows:[],prediction:null,predictedFirst:false,claimV:null,claimK:null,claimKind:null};},step:s=>s,
 apply(s,a){const few=()=>refuse('too_early',['There is not enough data for this yet.','数据还不够。'],['A curve needs readings at several substrate concentrations.','一条曲线需要几种底物浓度下的读数。'],['Record at least five concentrations.','请至少记录五种浓度。']);switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your readings.','记录本会把它与你的读数比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'setup':if(!(SUBSTRATE as readonly number[]).includes(a.S)||!(INHIBITOR as readonly number[]).includes(a.I))return refuse('bad_setup',['That solution is not available.','没有这种溶液。'],['Only the prepared concentrations can be used.','只能使用已配好的浓度。'],['Choose one of the offered values.','请选择提供的值。']);return ok({...s,S:a.S,I:a.I});
  case 'record':if(s.rows.length>=100)return refuse('full',['The table is full.','表格已满。'],['A hundred readings are more than enough here.','这里一百个读数绰绰有余。'],['Undo some of them.','请撤销一些。']);return ok({...s,rows:[...s.rows,{S:s.S,I:s.I,v:reading(s)}]});
  case 'vmax':case 'km':if(series(s.rows,0).levels.length<5)return few();if(!(a.value>0&&a.value<=10000))return refuse('bad_claim',['Give a value above 0.','请给出大于 0 的值。'],['Both constants are positive.','两个常数都是正数。'],['Use the slope and offset of the line.','请用直线的斜率和截距。']);return ok(a.type==='vmax'?{...s,claimV:a.value}:{...s,claimK:a.value});
  case 'kind':if(!KINDS.includes(a.value))return refuse('bad_claim',['Choose one of the three kinds.','请选择三种类型之一。'],['Other mechanisms are not part of this experiment.','其他机制不在本实验范围内。'],['Pick a button.','请点击一个按钮。']);if(!s.rows.some(r=>r.I>0))return few();return ok({...s,claimKind:a.value});
 }},
 observe:s=>({v:s.rows.at(-1)?.v??null}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first reading','首次读数前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare it with the rates at the highest substrate concentration.','与最高底物浓度下的速率比较。'))},
  {id:'series',label:L('Two complete series, without and with inhibitor','有无抑制剂的两组完整数据'),check:s=>{const a=wide(series(s.rows,0).levels),b=INHIBITOR.slice(1).some(i=>wide(series(s.rows,i).levels));return {passed:a&&b,detail:a&&b?L('Both series cover low and high substrate concentrations.','两组数据都覆盖了低浓度和高浓度的底物。'):L('Each series needs at least five substrate concentrations, the largest at least 16 times the smallest, at one and the same inhibitor concentration.','每组数据都需要在同一抑制剂浓度下，至少有五种底物浓度，且最大值至少为最小值的 16 倍。')};}},
  {id:'constants',label:L('Vmax and Km within 10 %','Vmax 和 Km 误差在 10% 以内'),check:s=>{if(s.claimV===null||s.claimK===null)return {passed:false,detail:L('In the plot of S/v against S: Vmax = 1/slope, Km = offset/slope.','在 S/v 对 S 的图中：Vmax = 1/斜率，Km = 截距/斜率。')};const v=Math.abs(s.claimV/s.vmax-1)<=.1,k=Math.abs(s.claimK/s.km-1)<=.1;return v&&k?{passed:true,detail:L(`True values: Vmax ${s.vmax}, Km ${s.km} mmol/L.`,`真实值：Vmax ${s.vmax}，Km ${s.km} mmol/L。`)}:{passed:false,detail:v?L('Vmax fits, Km does not yet.','Vmax 符合，Km 还不符合。'):L('Vmax does not fit yet. Take the series without inhibitor.','Vmax 还不符合。请用没有抑制剂的那组数据。')};}},
  {id:'kind',label:L('Kind of inhibitor','抑制剂的类型'),check:s=>{if(s.claimKind===null)return {passed:false,detail:L('Which constant changes with the inhibitor: Vmax, Km or both?','加入抑制剂后哪个常数改变：Vmax、Km 还是两者？')};if(!INHIBITOR.slice(1).some(i=>wide(series(s.rows,i).levels)))return {passed:false,detail:L('A guess is not enough. Record a complete series with inhibitor.','猜测是不够的。请记录一组完整的含抑制剂数据。')};return s.claimKind===s.kind?{passed:true,detail:L('It fits both series.','与两组数据都相符。')}:{passed:false,detail:L('This kind would change the two constants differently. Compare both lines.','这种类型会使两个常数以不同方式改变。请比较两条直线。')};}},
 ],
 describe(a){switch(a.type){case 'predict':return a.value==='vanish'?L('Predicted: much substrate overcomes it','预测：大量底物能克服它'):L('Predicted: the brake remains','预测：抑制仍然存在');case 'setup':return L(`${a.S} mmol/L substrate, ${a.I} µmol/L inhibitor`,`底物 ${a.S} mmol/L，抑制剂 ${a.I} µmol/L`);case 'record':return L('Recorded a rate','记录速率');case 'vmax':return L(`Claimed Vmax = ${a.value}`,`提交 Vmax = ${a.value}`);case 'km':return L(`Claimed Km = ${a.value} mmol/L`,`提交 Km = ${a.value} mmol/L`);case 'kind':return a.value==='competitive'?L('Claimed: competitive','提交：竞争性'):a.value==='noncompetitive'?L('Claimed: non-competitive','提交：非竞争性'):L('Claimed: uncompetitive','提交：反竞争性');}},
};
