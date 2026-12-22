import {rng} from '../../engine/core';
import {ok,type ExperimentDefinition} from '../../engine/types';
import {michelson} from '../../../engines/emwaves';
import {L,predictedCheck,refuse} from '../parts';

/** Known laser (nm); white light has its centre at 560 nm and stays coherent over about 1.5 µm. */
export const HENE=632.8,WHITE=560,COHERENCE=1500,RANGE=100,CHOICES=[.5,1,2] as const;
export type Source='hene'|'unknown'|'white';
export interface Scan {source:Source;from:number;to:number;/** Bright fringes that passed, to a tenth; not countable in white light. */fringes:number|null}
export interface MichelsonState {/** Unknown wavelength, nm. */lambda:number;/** True movement for each micrometre on the scale. */scale:number;/** Reading at which both arms are equally long, µm. */equal:number;source:Source;x:number;scans:Scan[];prediction:number|null;predictedFirst:boolean;claim:number|null;mark:number|null}
export type MichelsonAction={type:'predict';value:number}|{type:'source';source:Source}|{type:'move';by:number}|{type:'scan';by:number}|{type:'mark'}|{type:'claim';nm:number};
const round=(x:number)=>Math.round(x*100)/100;
/** Path difference in nm at a reading of the scale. */
export const path=(s:Pick<MichelsonState,'scale'|'equal'>,x:number)=>2000*s.scale*(x-s.equal);
export const wave=(s:Pick<MichelsonState,'lambda'|'source'>)=>s.source==='hene'?HENE:s.source==='unknown'?s.lambda:WHITE;
export const brightness=(s:MichelsonState,x=s.x,source=s.source)=>michelson(path(s,x),wave({...s,source}),source==='white'?COHERENCE:Infinity);
export const contrast=(s:MichelsonState)=>s.source==='white'?Math.exp(-((path(s,s.x)/COHERENCE)**2)):1;
/** Wavelength from 2d/N, using the micrometer scale as it is. */
export const raw=(c:Scan)=>c.fringes?2000*Math.abs(c.to-c.from)/c.fringes:null;
const longScan=(s:MichelsonState,source:Source)=>s.scans.filter(c=>c.source===source&&(c.fringes??0)>=100).at(-1);

export const michelsonLab:ExperimentDefinition<MichelsonState,MichelsonAction>={
 id:'michelson-interferometer',domain:'science',stage:'undergrad',title:L('Michelson interferometer','迈克尔逊干涉仪'),
 objectives:[L('Relate the movement of a mirror to the fringes that pass','把镜子的移动与经过的条纹联系起来'),L('Calibrate a scale with a known laser','用已知激光校准刻度'),L('Measure an unknown wavelength and find equal arms with white light','测量未知波长，并用白光找到等臂位置')],
 safetyRules:[L('Never look into a laser beam or its reflection.','不要直视激光束或它的反射光。')],
 apparatus:[{id:'optics',name:L('Beam splitter and two mirrors','分束器和两面镜子'),detail:L('One mirror moves on a micrometer screw','其中一面装在测微螺旋上')},{id:'light',name:L('Three light sources','三种光源'),detail:L('Helium–neon laser (632.8 nm), a laser of unknown colour, white light','氦氖激光（632.8 nm）、未知颜色的激光、白光')}],
 instruments:[{id:'x',name:L('Micrometer','测微计'),observable:'position',unit:'µm',digits:2},{id:'i',name:L('Brightness in the centre','中心亮度'),observable:'brightness',unit:'',digits:2}],
 init(seed){const [a,s1]=rng(seed),[b,s2]=rng(s1),[c,s3]=rng(s2),[d]=rng(s3);return {lambda:Math.round((520+150*a)*10)/10,scale:Math.round((b<.5?.965+.02*b*2:1.015+.02*(2*b-1))*1000)/1000,equal:round(d<.5?20+20*c:60+20*c),source:'hene',x:50,scans:[],prediction:null,predictedFirst:false,claim:null,mark:null};},step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!(CHOICES as readonly number[]).includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your scans.','记录本会把它与你的扫描结果比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.scans.length===0});
  case 'source':if(!['hene','unknown','white'].includes(a.source))return refuse('bad_source',['There is no such light source.','没有这种光源。'],['Three are on the bench.','台上有三种光源。'],['Choose one of them.','请选择其中一种。']);return ok({...s,source:a.source});
  case 'move':case 'scan':{const to=round(s.x+a.by);if(!(to>=0&&to<=RANGE)||!(Math.abs(a.by)>=.01))return refuse('end_of_scale',[`The screw turns from 0 to ${RANGE} µm.`,`螺旋范围是 0 到 ${RANGE} µm。`],[`From ${s.x} µm this movement would leave the scale.`,`从 ${s.x} µm 出发，这次移动会超出刻度。`],['Move in the other direction.','请朝另一个方向移动。']);
   if(a.type==='move')return ok({...s,x:to});if(s.scans.length>=60)return refuse('full',['The table is full.','表格已满。'],['Sixty scans are more than enough here.','这里六十次扫描绰绰有余。'],['Undo some of them.','请撤销一些。']);
   const l=wave(s);return ok({...s,x:to,scans:[...s.scans,{source:s.source,from:s.x,to,fringes:s.source==='white'?null:Math.round(10*Math.abs(path(s,to)-path(s,s.x))/l)/10}]});}
  case 'mark':if(s.source!=='white')return refuse('need_white',['A laser cannot show where the arms are equal.','激光无法显示两臂在哪里相等。'],['Its fringes look the same at every position.','它的条纹在每个位置看起来都一样。'],['Switch to white light.','请换成白光。']);
   if(contrast(s)<.05)return refuse('no_fringes',['There are no fringes here.','这里没有条纹。'],['White light only interferes when both paths are equal to within a few µm.','只有两条光路相差在几微米以内，白光才会干涉。'],['Scan with white light and look for the burst.','请用白光扫描，寻找条纹突然出现的地方。']);return ok({...s,mark:s.x});
  case 'claim':if(!longScan(s,'unknown'))return refuse('too_early',['There is not enough data for this yet.','数据还不够。'],['The counter rounds to a tenth of a fringe; over 100 fringes or more this no longer matters.','计数器精确到十分之一条；数 100 条以上时，这个误差可以忽略。'],['Scan at least 40 µm with the unknown laser.','请用未知激光至少扫描 40 µm。']);
   if(!(a.nm>=300&&a.nm<=900))return refuse('bad_claim',['Give a wavelength between 300 and 900 nm.','请给出 300 到 900 nm 之间的波长。'],['The laser is visible.','这束激光是可见光。'],['Use λ = 2d/N.','使用 λ = 2d/N。']);return ok({...s,claim:a.nm});
 }},
 observe:s=>({position:s.x,brightness:Math.round(brightness(s)*100)/100}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first scan','首次扫描前做了预测'),check:s=>predictedCheck(s.predictedFirst,L(`You predicted ${s.prediction}. Divide the fringes by the distance in wavelengths to see.`,`你预测 ${s.prediction}。用条纹数除以以波长计的移动距离来检验。`))},
  {id:'calibrate',label:L('Tested the scale with the known laser','用已知激光检验了刻度'),check:s=>{const c=longScan(s,'hene');return c?{passed:true,detail:L(`The scale gives ${raw(c)!.toFixed(1)} nm for a laser of ${HENE} nm. Correct your result by the same factor.`,`按刻度算出 ${raw(c)!.toFixed(1)} nm，而激光实际是 ${HENE} nm。请用同样的倍数修正你的结果。`)}:{passed:false,detail:L('Count 100 or more fringes of the helium–neon laser.','数出氦氖激光的 100 条以上条纹。')};}},
  {id:'wavelength',label:L('Unknown wavelength within 1 %','未知波长误差在 1% 以内'),check:s=>s.claim===null?{passed:false,detail:L('Count 100 or more fringes of the unknown laser and work out λ = 2d/N.','数出未知激光的 100 条以上条纹，再算出 λ = 2d/N。')}:Math.abs(s.claim/s.lambda-1)<=.01?{passed:true,detail:L(`Your value ${s.claim} nm; the laser has ${s.lambda} nm.`,`你的结果是 ${s.claim} nm；激光的波长是 ${s.lambda} nm。`)}:{passed:false,detail:L('That is more than 1 % off. Can the micrometer scale be trusted?','误差超过 1%。测微计的刻度可信吗？')}},
  {id:'white',label:L('Found equal arms with white light','用白光找到等臂位置'),check:s=>s.mark===null?{passed:false,detail:L('Scan with white light, go to the place where fringes appear, and mark it.','用白光扫描，移到出现条纹的地方并标记。')}:Math.abs(s.mark-s.equal)<=.4?{passed:true,detail:L(`Equal at ${s.mark} µm. A laser alone could not show this.`,`在 ${s.mark} µm 处相等。只用激光看不出这一点。`)}:{passed:false,detail:L('Close. Move until the contrast is highest and mark again.','很接近了。移动到对比度最高处再标记一次。')}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted ${a.value} fringes`,`预测 ${a.value} 条`);case 'source':return a.source==='hene'?L('Light: helium–neon laser','光源：氦氖激光'):a.source==='white'?L('Light: white','光源：白光'):L('Light: unknown laser','光源：未知激光');case 'move':return L(`Moved the mirror by ${a.by} µm`,`移动镜子 ${a.by} µm`);case 'scan':return L(`Scanned ${a.by} µm`,`扫描 ${a.by} µm`);case 'mark':return L('Marked equal arms','标记等臂位置');case 'claim':return L(`Claimed λ = ${a.nm} nm`,`提交 λ = ${a.nm} nm`);}},
};
