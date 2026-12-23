import {ok,type ExperimentDefinition} from '../../engine/types';
import {apparent,colour,mainSequence,parsecs,turnOff} from '../../../engines/stars';
import {normal} from '../../../engines/probability';
import {createRng,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Exposure in minutes and the faintest magnitude it shows. */
export const EXPOSURES=[[1,13],[10,15.5],[60,17.5]] as const,CHOICES=['blue','red','all'] as const,SHIFTS=[5,13] as const;
export interface Star {bv:number;m:number}
export interface ClusterState {seed:number;/** Hidden: distance in parsec, age in billion years. */pc:number;age:number;minutes:number;/** Distance modulus and age of the learner's curve. */shift:number;young:number;prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claimPc:number|null;claimAge:number|null}
export type ClusterAction={type:'predict';value:typeof CHOICES[number]}|{type:'expose';minutes:number}|{type:'shift';value:number}|{type:'age';value:number}|{type:'distance';pc:number}|{type:'years';gyr:number};
/** All stars of the cluster as the telescope would see them: main sequence, unresolved twins, giants. */
export function sky(s:Pick<ClusterState,'seed'|'pc'|'age'>):Star[]{const g=createRng(s.seed*31+7),top=turnOff(s.age),out:Star[]=[],see=(L_:number,T:number)=>out.push({bv:Math.round(1000*normal(g,colour(T),.012))/1000,m:Math.round(100*normal(g,apparent(L_,s.pc),.04))/100});
 for(let i=0;i<110;i++){const M=.5*(top/.5)**(1-i/110),q=mainSequence(M);see(uniform(g)<.12?2*q.L:q.L,q.T);}
 for(let i=0;i<7;i++){const q=mainSequence(top);see(q.L*(2+12*uniform(g)),3900+1100*uniform(g));}return out;}
export const seen=(s:ClusterState)=>{const limit=EXPOSURES.find(e=>e[0]===s.minutes)?.[1];return limit===undefined?[]:sky(s).filter(q=>q.m<=limit);};
/** The learner's curve: a main sequence cut off at the chosen age. */
export const curve=(shift:number,age:number)=>{const top=turnOff(age);return Array.from({length:60},(_,i):[number,number]=>{const q=mainSequence(.5*(top/.5)**(i/59));return [colour(q.T),apparent(q.L,parsecs(shift))];});};
const near=(a:number,b:number,share:number)=>Math.abs(a/b-1)<=share;

export const clusterAge:ExperimentDefinition<ClusterState,ClusterAction>={
 id:'cluster-age',domain:'science',stage:'intermediate',title:L('How old is this star cluster?','这个星团多大年龄？'),
 objectives:[L('Fit the main sequence to find the distance','拟合主序求出距离'),L('Read the age from the turn-off point','由转折点读出年龄'),L('Tell apart what brightness and what colour say','区分亮度和颜色各说明什么')],
 safetyRules:[L('Never point a telescope at the Sun without a proper solar filter.','没有合格的太阳滤镜时，绝不要把望远镜对准太阳。')],
 apparatus:[{id:'telescope',name:L('Telescope with camera, exposures of 1, 10 and 60 min','带相机的望远镜，曝光 1、10、60 分钟')},{id:'filters',name:L('Blue and yellow filter for the colour index B − V','蓝色和黄色滤镜，用于色指数 B − V'),detail:L('Scatter about 0.01','读数分散约 0.01')},{id:'model',name:L('Computed main sequence that you can move','可移动的计算主序')}],
 instruments:[{id:'stars',name:L('Stars measured','测得的恒星'),observable:'stars',unit:'',digits:0},{id:'shift',name:L('Distance modulus of your curve','你的曲线的距离模数'),observable:'shift',unit:'mag',digits:1}],
 init(seed){const g=createRng(seed),pc=Math.round(150*(1200/150)**uniform(g)/5)*5;return {seed,pc,age:Number((.3*(6/.3)**uniform(g)).toPrecision(2)),minutes:0,shift:SHIFTS[0],young:.1,prediction:null,predictedFirst:false,claimPc:null,claimAge:null};},step:s=>s,
 apply(s,a){const claim=(v:number,next:ClusterState)=>s.minutes===0?refuse('too_early',['You have no picture yet.','你还没有照片。'],['Distance and age are read from the diagram.','距离和年龄要从图中读出。'],['Take an exposure first.','请先曝光一次。']):v>0&&v<1e6?ok(next):refuse('bad_claim',['Give a value above 0.','请给出大于 0 的值。'],['Mind the unit beside the field.','请注意输入框旁的单位。'],['Type a number.','请输入数字。']),bad=()=>refuse('bad_setup',['This setting does not exist.','没有这个设置。'],['The instruments have fixed ranges.','仪器的范围是固定的。'],['Use the controls.','请使用控件。']);switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook keeps it for comparison.','记录本会保存它以便比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.minutes===0});
  case 'expose':return EXPOSURES.some(e=>e[0]===a.minutes)?ok({...s,minutes:a.minutes}):bad();
  case 'shift':return a.value>=SHIFTS[0]&&a.value<=SHIFTS[1]?ok({...s,shift:a.value}):bad();
  case 'age':return a.value>=.1&&a.value<=10?ok({...s,young:a.value}):bad();
  case 'distance':return claim(a.pc,{...s,claimPc:a.pc});case 'years':return claim(a.gyr,{...s,claimAge:a.gyr});
 }},
 observe:s=>({stars:s.minutes?seen(s).length:null,shift:s.shift}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first exposure','首次曝光前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('See which end of the main sequence is empty.','看主序的哪一端是空的。'))},
  {id:'depth',label:L('A picture that also shows the faint stars','照片也拍到了暗星'),check:s=>{if(!s.minutes)return {passed:false,detail:L('Take an exposure.','请曝光一次。')};const n=seen(s).length,all=sky(s).length;return n>=.8*all?{passed:true,detail:L(`${n} of ${all} stars are on the picture.`,`照片上有 ${all} 颗恒星中的 ${n} 颗。`)}:{passed:false,detail:L('The lower part of the main sequence is missing. Expose longer.','主序的下部缺失。请延长曝光。')};}},
  {id:'distance',label:L('Distance within 10 %','距离误差在 10% 以内'),check:s=>s.claimPc===null?{passed:false,detail:L('Shift the curve onto the lower edge of the band. Then distance = 10 pc · 10^(modulus / 5).','把曲线移到带的下边缘，然后 距离 = 10 pc · 10^(模数 / 5)。')}:near(s.claimPc,s.pc,.1)?{passed:true,detail:L(`Your value ${s.claimPc} pc; it is ${s.pc} pc.`,`你的结果是 ${s.claimPc} pc；实际为 ${s.pc} pc。`)}:{passed:false,detail:L('It does not fit. Stars above the band are pairs that look like one star; do not fit them.','不相符。带上方的星是看起来像一颗的双星，不要去拟合它们。')}},
  {id:'age',label:L('Age within 20 %','年龄误差在 20% 以内'),check:s=>s.claimAge===null?{passed:false,detail:L('Change the age of the curve until it ends where the blue end of the band lies.','改变曲线的年龄，使它的末端与带的蓝端重合。')}:near(s.claimAge,s.age,.2)?{passed:true,detail:L(`Your value ${s.claimAge}; it is ${s.age} billion years.`,`你的结果是 ${s.claimAge}；实际为 ${s.age}（十亿年）。`)}:{passed:false,detail:L('Not yet. Compare the bluest star of the main sequence with the end of your curve.','还不对。把主序上最蓝的恒星与曲线末端比较。')}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted: the ${{blue:'blue, bright',red:'red, faint',all:'medium'}[a.value]} ones vanish first`,`预测：先消失的是${{blue:'蓝色明亮的',red:'红色暗淡的',all:'中等的'}[a.value]}`);case 'expose':return L(`Exposed for ${a.minutes} min`,`曝光 ${a.minutes} 分钟`);case 'shift':return L(`Modulus ${a.value}`,`距离模数 ${a.value}`);case 'age':return L(`Curve of ${a.value} billion years`,`曲线年龄 ${a.value} 十亿年`);case 'distance':return L(`Claimed ${a.pc} pc`,`提交 ${a.pc} pc`);case 'years':return L(`Claimed ${a.gyr} billion years`,`提交 ${a.gyr} 十亿年`);}},
};
