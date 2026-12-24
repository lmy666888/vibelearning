import {ok,type ExperimentDefinition} from '../../engine/types';
import {LAMINAR,area,pipeDrop,type Fluid} from '../../../engines/flow';
import {createRng,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Oil pumped through smooth tubes of 2 m. Density is printed on the drum, viscosity is not. */
export const LENGTH=2,RHO=870,BORES=[6,10,16] as const,MOST=30,CHOICES=['2','4','16'] as const,NOISE=.012;
/** The pipeline in the order: 200 m, 40 mm wide, 12 L/min. */
export const LINE={L:200,D:40,Q:12} as const;
export interface FlowRow {/** Bore mm, flow L/min, pressure difference kPa. */D:number;Q:number;kPa:number}
export interface FlowState {seed:number;/** Hidden viscosity, Pa·s. */mu:number;D:number;Q:number;rows:FlowRow[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claimMu:number|null;claimQ:number|null;claimLine:number|null}
export type FlowAction={type:'predict';value:typeof CHOICES[number]}|{type:'setup';D:number;Q:number}|{type:'record'}|{type:'viscosity';mPas:number}|{type:'change';Q:number}|{type:'line';kPa:number};
const SI=(Q:number)=>Q/60000,fluid=(mu:number):Fluid=>({rho:RHO,mu});
export const truth=(mu:number,D:number,Q:number,length=LENGTH)=>pipeDrop(fluid(mu),SI(Q),D/1000,length).dp/1000;
/** Flow at which layers in the 10 mm tube break up. */
export const change=(mu:number)=>LAMINAR*mu/(RHO*.01)*area(.01)*60000;
export const reynolds=(mu:number,D:number,Q:number)=>pipeDrop(fluid(mu),SI(Q),D/1000,1).Re;
/** Viscosity in mPa·s from one reading, if the flow is laminar. */
export const viscosity=(r:FlowRow)=>r.kPa*1e3*Math.PI*(r.D/1000)**4/(128*LENGTH*SI(r.Q))*1000;
const within=(a:number,b:number,share:number)=>Math.abs(a/b-1)<=share;

export const pipeFlow:ExperimentDefinition<FlowState,FlowAction>={
 id:'pipe-flow',domain:'engineering',stage:'intermediate',title:L('Pump an unknown oil','抽送一种未知的油'),
 objectives:[L('Measure viscosity from pressure and flow','由压强和流量测出粘度'),L('Find where smooth layers turn into eddies','找出平稳的分层何时变成涡旋'),L('Carry a result from small tubes to a long pipeline','把细管的结果推广到长管线')],
 safetyRules:[L('Oil under pressure can spray far. On a real rig, wear goggles, close the shield and release the pressure before you change a tube.','受压的油可能喷出很远。在真实装置上要戴护目镜、关好护罩，换管前先卸压。')],
 apparatus:[{id:'tubes',name:L('Smooth tubes, 2 m long: 6, 10 and 16 mm wide','光滑管，长 2 m：内径 6、10、16 mm')},{id:'pump',name:L('Pump with flow meter, up to 30 L/min','带流量计的泵，最大 30 L/min')},{id:'gauge',name:L('Pressure gauge between both ends','两端之间的压差计'),detail:L('Scatter about 1 %','读数分散约 1%')},{id:'dye',name:L('Thin thread of dye in the glass tube','玻璃管中的一缕染料')}],
 instruments:[{id:'Q',name:L('Flow','流量'),observable:'Q',unit:'L/min',digits:1},{id:'kPa',name:L('Pressure difference','压强差'),observable:'kPa',unit:'kPa',digits:3}],
 init(seed){const g=createRng(seed);return {seed,mu:Math.round(1e5*(.004+.006*uniform(g)))/1e5,D:10,Q:3,rows:[],prediction:null,predictedFirst:false,claimMu:null,claimQ:null,claimLine:null};},step:s=>s,
 apply(s,a){const claim=(v:number,next:FlowState,need=3)=>s.rows.length<need?refuse('too_early',['There are too few readings.','读数太少。'],['A result needs several measurements.','得出结果需要多次测量。'],[`Record at least ${need} readings.`,`请至少记录 ${need} 个读数。`]):v>0&&v<1e6?ok(next):refuse('bad_claim',['Give a value above 0.','请给出大于 0 的值。'],['Mind the unit beside the field.','请注意输入框旁的单位。'],['Type a number.','请输入数字。']);switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your readings.','记录本会把它与你的读数比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'setup':if(!(BORES as readonly number[]).includes(a.D)||!(a.Q>=.5&&a.Q<=MOST))return refuse('bad_setup',['The rig cannot do that.','装置做不到。'],['It has three tubes and flows from 0.5 to 30 L/min.','它有三种管子，流量为 0.5 到 30 L/min。'],['Use the controls.','请使用控件。']);return ok({...s,D:a.D,Q:a.Q});
  case 'record':{if(s.rows.length>=200)return refuse('full',['The table is full.','表格已满。'],['There are more readings than you need.','读数已经超出需要。'],['Undo some of them.','请撤销一些。']);const g=createRng(s.seed*1000+s.rows.length);let z=-6;for(let i=0;i<12;i++)z+=uniform(g);return ok({...s,rows:[...s.rows,{D:s.D,Q:s.Q,kPa:Math.round(1000*truth(s.mu,s.D,s.Q)*(1+NOISE*z))/1000}]});}
  case 'viscosity':return claim(a.mPas,{...s,claimMu:a.mPas});
  case 'change':return claim(a.Q,{...s,claimQ:a.Q},5);
  case 'line':return claim(a.kPa,{...s,claimLine:a.kPa},5);
 }},
 observe:s=>({Q:s.rows.at(-1)?.Q??null,kPa:s.rows.at(-1)?.kPa??null}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first reading','首次读数前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare tubes at the same small flow.','在相同的小流量下比较不同的管子。'))},
  {id:'viscosity',label:L('Viscosity within 6 %','粘度误差在 6% 以内'),check:s=>s.claimMu===null?{passed:false,detail:L('Smooth flow: Δp = 128 · µ · length · flow / (π · D⁴). Use SI units.','平稳流动：Δp = 128 · µ · 长度 · 流量 / (π · D⁴)。请用 SI 单位。')}:within(s.claimMu,s.mu*1000,.06)?{passed:true,detail:L(`Your value ${s.claimMu} mPa·s; the oil has ${(s.mu*1000).toFixed(2)}.`,`你的结果是 ${s.claimMu} mPa·s；这种油为 ${(s.mu*1000).toFixed(2)}。`)}:{passed:false,detail:L('It does not fit. Only readings with a smooth thread of dye count.','不相符。只有染料线平稳时的读数才算数。')}},
  {id:'change',label:L('Flow at which the 10 mm tube stops being smooth, within 8 %','10 mm 管不再平稳的流量，误差在 8% 以内'),check:s=>{const c=change(s.mu),near=s.rows.filter(r=>r.D===10&&within(r.Q,c,.25));if(near.length<3)return {passed:false,detail:L('Take at least three readings with the 10 mm tube close to the change.','在 10 mm 管的转变点附近至少取三个读数。')};if(s.claimQ===null)return {passed:false,detail:L('Below it pressure grows in proportion to the flow, above it faster.','低于它时压强与流量成正比，高于它时增长更快。')};return within(s.claimQ,c,.08)?{passed:true,detail:L(`Your value ${s.claimQ} L/min; Re = 2300 lies at ${c.toFixed(1)} L/min.`,`你的结果是 ${s.claimQ} L/min；Re = 2300 对应 ${c.toFixed(1)} L/min。`)}:{passed:false,detail:L('Go up in small steps and watch the thread of dye.','以小步长增大流量，观察染料线。')};}},
  {id:'line',label:L('Pressure for the pipeline within 8 %','管线所需压强误差在 8% 以内'),check:s=>{const t=truth(s.mu,LINE.D,LINE.Q,LINE.L);return s.claimLine===null?{passed:false,detail:L('Check the Reynolds number of the pipeline first: is its flow smooth?','先检查管线的雷诺数：流动是否平稳？')}:within(s.claimLine,t,.08)?{passed:true,detail:L(`Your value ${s.claimLine} kPa; computed ${t.toFixed(2)} kPa.`,`你的结果是 ${s.claimLine} kPa；计算值 ${t.toFixed(2)} kPa。`)}:{passed:false,detail:L('Compare with a smooth reading: length, flow and the fourth power of the diameter change.','与一个平稳流动的读数比较：长度、流量以及直径的四次方都变了。')};}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted: ${a.value} times the pressure`,`预测：压强变为 ${a.value} 倍`);case 'setup':return L(`Tube ${a.D} mm, ${a.Q} L/min`,`${a.D} mm 管，${a.Q} L/min`);case 'record':return L('Recorded a reading','记录读数');case 'viscosity':return L(`Claimed ${a.mPas} mPa·s`,`提交 ${a.mPas} mPa·s`);case 'change':return L(`Claimed the change at ${a.Q} L/min`,`提交转变点 ${a.Q} L/min`);case 'line':return L(`Claimed ${a.kPa} kPa for the pipeline`,`提交管线压强 ${a.kPa} kPa`);}},
};
