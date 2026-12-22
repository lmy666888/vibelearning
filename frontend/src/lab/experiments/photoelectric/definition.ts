import {rng} from '../../engine/core';
import {ok,type ExperimentDefinition} from '../../engine/types';
import {photocurrent} from '../../../engines/quantum';
import {L,predictedCheck,refuse} from '../parts';

/** Strong lines of a mercury lamp, nm. */
export const LINES=[365,405,436,546,577] as const;
/** Planck's constant in 10⁻¹⁵ eV·s. */
export const H=4.135667696,CHOICES=['more','same','less'] as const;
export const frequency=(nm:number)=>299.792458/nm;// 10¹⁵ Hz
export interface PhotoRow {nm:number;power:number;/** Stopping voltage (positive number), or null if no electrons come out at all. */stop:number|null}
export interface PhotoState {work:number;nm:number;power:number;V:number;rows:PhotoRow[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claim:number|null}
export type PhotoAction={type:'predict';value:typeof CHOICES[number]}|{type:'line';nm:number}|{type:'power';power:number}|{type:'voltage';V:number}|{type:'record'}|{type:'claim';h:number};
/** What the ammeter shows, in its smallest steps of 0.01. */
export const meter=(s:Pick<PhotoState,'work'|'nm'|'power'|'V'>,V=s.V)=>Math.round(photocurrent(s.nm,s.power,s.work,V)*100)/100;
export const stops=(rows:readonly PhotoRow[]):[number,number][]=>rows.filter(r=>r.stop!==null).map(r=>[frequency(r.nm),r.stop!]);
const lineCount=(rows:readonly PhotoRow[])=>new Set(stops(rows).map(p=>p[0])).size;

export const photoelectricLab:ExperimentDefinition<PhotoState,PhotoAction>={
 id:'photoelectric-effect-lab',domain:'science',stage:'undergrad',title:L('Measuring Planck’s constant','测量普朗克常数'),
 objectives:[L('Measure stopping voltages for several colours','测量几种颜色的遏止电压'),L('Get Planck’s constant from the slope of a line','由直线的斜率求出普朗克常数'),L('Separate the effects of colour and brightness','区分颜色和亮度的作用')],
 safetyRules:[L('A mercury lamp emits ultraviolet light: use a housing and safety glasses.','汞灯会发出紫外线，请使用灯罩并佩戴护目镜。')],
 apparatus:[{id:'lamp',name:L('Mercury lamp with filters','带滤光片的汞灯'),detail:L('365, 405, 436, 546 and 577 nm','365、405、436、546 和 577 nm')},{id:'cell',name:L('Photocell with an unknown metal','装有未知金属的光电管')}],
 instruments:[{id:'i',name:L('Current','电流'),observable:'current',unit:'nA',digits:2},{id:'v',name:L('Voltage','电压'),observable:'voltage',unit:'V',digits:2}],
 init(seed){const [u]=rng(seed);return {work:Math.round((2.32+.26*u)*100)/100,nm:436,power:5,V:0,rows:[],prediction:null,predictedFirst:false,claim:null};},step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your readings.','记录本会把它与你的读数比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'line':if(!(LINES as readonly number[]).includes(a.nm))return refuse('bad_line',['There is no filter for that wavelength.','没有该波长的滤光片。'],['The lamp has only a few strong lines.','汞灯只有几条强谱线。'],['Choose one of the filters.','请选择一个滤光片。']);return ok({...s,nm:a.nm});
  case 'power':if(!(a.power>=1&&a.power<=10))return refuse('bad_power',['The power goes from 1 to 10 mW.','功率范围是 1 到 10 mW。'],['With less light the current is too small to read.','光太弱时电流小得无法读出。'],['Choose a power in the range.','请选择范围内的功率。']);return ok({...s,power:a.power});
  case 'voltage':if(!(a.V>=-2&&a.V<=2))return refuse('bad_voltage',['The supply gives −2 to 2 V.','电源范围是 −2 到 2 V。'],['More is not needed for these colours.','对这些颜色已经足够。'],['Choose a voltage in the range.','请选择范围内的电压。']);return ok({...s,V:Math.round(a.V*100)/100});
  case 'record':{if(s.rows.length>=40)return refuse('full',['The table is full.','表格已满。'],['Forty readings are more than enough here.','这里四十个读数绰绰有余。'],['Undo some of them.','请撤销一些。']);
   if(meter(s)>0)return refuse('still_flowing',['Electrons still arrive.','仍有电子到达。'],['The stopping voltage is the one at which the current just becomes zero.','遏止电压是电流刚好变为零时的电压。'],['Make the voltage more negative.','请把电压调得更负。']);
   if(meter(s,2)===0)return s.V<0?refuse('dark_at_zero',['No current, but the voltage is negative.','没有电流，但电压是负的。'],['A negative voltage could be what holds the electrons back.','也许是负电压挡住了电子。'],['Set the voltage to 0 V or above and look again.','请把电压调到 0 V 或更高再看。']):ok({...s,rows:[...s.rows,{nm:s.nm,power:s.power,stop:null}]});
   if(meter(s,s.V+.02)===0)return refuse('too_negative',['The voltage is more negative than needed.','电压比需要的更负。'],['The current is already zero at a weaker voltage.','在较弱的电压下电流已经为零。'],['Go back until a current just appears, then one step further.','请往回调，直到刚出现电流，再退一步。']);
   return ok({...s,rows:[...s.rows,{nm:s.nm,power:s.power,stop:Math.abs(s.V)}]});}
  case 'claim':if(lineCount(s.rows)<3)return refuse('too_early',['There is not enough data for this yet.','数据还不够。'],['A slope needs stopping voltages for at least three colours.','求斜率至少需要三种颜色的遏止电压。'],['Measure another line of the lamp.','请再测一条谱线。']);
   if(!(a.h>0&&a.h<20))return refuse('bad_claim',['Give the value in units of 10⁻¹⁵ eV·s.','请以 10⁻¹⁵ eV·s 为单位给出数值。'],['The expected size is a few of these units.','预期大小是几个这样的单位。'],['Divide the change in voltage by the change in frequency.','用电压的变化除以频率的变化。']);return ok({...s,claim:a.h});
 }},
 observe:s=>({current:meter(s),voltage:s.V}),
 checks:[
  {id:'hypothesis',label:L('Predicted before measuring','测量前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare it with two powers at one colour.','与同一颜色、两种功率下的结果比较。'))},
  {id:'brightness',label:L('Brighter light, same stopping voltage','光更强，遏止电压不变'),check:s=>{const f=s.rows.flatMap((a,i)=>s.rows.slice(i+1).filter(b=>a.nm===b.nm&&a.stop!==null&&b.stop!==null&&Math.max(a.power,b.power)>=2*Math.min(a.power,b.power)).map(b=>[a,b]))[0];return f?{passed:true,detail:L(`${f[0].nm} nm: ${f[0].stop!.toFixed(2)} V at ${f[0].power} mW and ${f[1].stop!.toFixed(2)} V at ${f[1].power} mW.`,`${f[0].nm} nm：${f[0].power} mW 时 ${f[0].stop!.toFixed(2)} V，${f[1].power} mW 时 ${f[1].stop!.toFixed(2)} V。`)}:{passed:false,detail:L('Record the stopping voltage of one colour at two powers, one at least twice the other.','对同一种颜色，在两种功率（至少相差一倍）下记录遏止电压。')};}},
  {id:'threshold',label:L('Found a colour that gives no electrons','找到打不出电子的颜色'),check:s=>{const r=s.rows.find(x=>x.stop===null&&x.power>=8);return r?{passed:true,detail:L(`${r.nm} nm gives nothing even at ${r.power} mW.`,`${r.nm} nm 即使在 ${r.power} mW 也没有电子。`)}:{passed:false,detail:L('Try the longer wavelengths at 8 mW or more, without a negative voltage, and record the zero.','用 8 mW 以上的较长波长、不加负电压，记录下零电流。')};}},
  {id:'planck',label:L('Planck’s constant within 5 %','普朗克常数误差在 5% 以内'),check:s=>s.claim===null?{passed:false,detail:L('Measure three colours, then work out the slope of voltage against frequency.','测量三种颜色，然后求出电压随频率变化的斜率。')}:Math.abs(s.claim/H-1)<=.05?{passed:true,detail:L(`${s.claim} × 10⁻¹⁵ eV·s; the accepted value is ${H.toFixed(3)}.`,`${s.claim} × 10⁻¹⁵ eV·s；公认值是 ${H.toFixed(3)}。`)}:{passed:false,detail:L('That does not match the slope of your points.','这与你的数据点的斜率不符。')}},
 ],
 describe(a){switch(a.type){case 'predict':return a.value==='more'?L('Predicted: more voltage needed','预测：需要更大的电压'):a.value==='same'?L('Predicted: the same voltage','预测：电压不变'):L('Predicted: less voltage needed','预测：需要更小的电压');case 'line':return L(`Filter ${a.nm} nm`,`滤光片 ${a.nm} nm`);case 'power':return L(`Light power ${a.power} mW`,`光功率 ${a.power} mW`);case 'voltage':return L(`Voltage ${a.V} V`,`电压 ${a.V} V`);case 'record':return L('Recorded the zero of the current','记录电流为零的位置');case 'claim':return L(`Claimed h = ${a.h} × 10⁻¹⁵ eV·s`,`提交 h = ${a.h} × 10⁻¹⁵ eV·s`);}},
};
