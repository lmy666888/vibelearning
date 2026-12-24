import {ok,type ExperimentDefinition} from '../../engine/types';
import {CRUST,distanceFrom,locate} from '../../../engines/seismic';
import {createRng,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Four stations, km east and north of the city; every record lasts 70 s and has 10 samples per second. */
export const STATIONS=[{id:'A',x:-90,y:-60},{id:'B',x:90,y:-50},{id:'C',x:10,y:100},{id:'D',x:-70,y:70}] as const,LENGTH=70,RATE=10,CHOICES=['ring','point','line'] as const;
export type Wave='P'|'S';
export interface Pick2 {P:number|null;S:number|null}
export interface SeismicState {seed:number;/** Hidden: place in km, start in s after the records begin. */x:number;y:number;t0:number;at:number;picks:Pick2[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claimX:number|null;claimY:number|null;claimT:number|null}
export type SeismicAction={type:'predict';value:typeof CHOICES[number]}|{type:'station';value:number}|{type:'pick';wave:Wave;t:number}|{type:'east';km:number}|{type:'north';km:number}|{type:'start';s:number};
export const far=(s:SeismicState,i:number)=>Math.hypot(STATIONS[i].x-s.x,STATIONS[i].y-s.y);
export const arrival=(s:SeismicState,i:number,w:Wave)=>s.t0+far(s,i)/(w==='P'?CRUST.p:CRUST.s);
/** Record of a station: noise, a weak quick P wave, a strong slower S wave. */
export function record(s:SeismicState,i:number):[number,number][]{const g=createRng(s.seed*10+i),p=arrival(s,i,'P'),q=arrival(s,i,'S'),burst=(t:number,a:number,f:number,w:number)=>t<=0?0:a*Math.exp(-t/w)*Math.sin(f*t);let n=0;return Array.from({length:LENGTH*RATE+1},(_,k):[number,number]=>{const t=k/RATE;n=.6*n+.045*(2*uniform(g)-1);return [t,Math.round(1000*(n+burst(t-p,.42,8,2.2)+burst(t-q,1.1,5,4)))/1000];});}
/** Distance from the picks of a station, or null while they are incomplete. */
export const distance=(p:Pick2)=>p.P!==null&&p.S!==null&&p.S>=p.P?distanceFrom(p.S-p.P):null;
export function fit(s:SeismicState){const st=s.picks.flatMap((p,i)=>{const d=distance(p);return d===null?[]:[{x:STATIONS[i].x,y:STATIONS[i].y,d}];});return st.length>=3?locate(st):null;}
const good=(s:SeismicState)=>s.picks.filter((p,i)=>p.P!==null&&p.S!==null&&Math.abs(p.P-arrival(s,i,'P'))<=.5&&Math.abs(p.S-arrival(s,i,'S'))<=.5).length,none=(s:SeismicState)=>s.picks.every(p=>p.P===null&&p.S===null);

export const seismicNetwork:ExperimentDefinition<SeismicState,SeismicAction>={
 id:'seismic-network',domain:'science',stage:'intermediate',title:L('Find the earthquake','找到地震的位置'),
 objectives:[L('Pick the arrival of P and S waves in noisy records','在有噪声的记录中标出 P 波和 S 波的到达'),L('Turn arrival times into distances and a place','把到达时间换算成距离和地点'),L('Work out when the earthquake began','求出地震开始的时间')],
 safetyRules:[L('This is an exercise with computed records. For real earthquakes follow the official warnings: drop, cover and hold on.','这是用计算记录做的练习。真实地震时请听从官方警报：趴下、掩护、抓牢。')],
 apparatus:[{id:'stations',name:L('Four seismic stations A to D','四个地震台 A 到 D')},{id:'records',name:L('Records of 70 s with a common clock','70 s 的记录，时钟统一'),detail:L('10 samples per second, with ground noise','每秒 10 个采样，带有地面噪声')},{id:'map',name:L('Map that draws a circle for every station you have read','地图：为每个读完的台站画一个圆')}],
 instruments:[{id:'P',name:L('P arrival','P 波到达'),observable:'P',unit:'s',digits:1},{id:'S',name:L('S arrival','S 波到达'),observable:'S',unit:'s',digits:1}],
 init(seed){const g=createRng(seed),r=(a:number,b:number)=>Math.round(10*(a+(b-a)*uniform(g)))/10;return {seed,x:r(-60,60),y:r(-50,60),t0:r(3,10),at:0,picks:STATIONS.map(()=>({P:null,S:null})),prediction:null,predictedFirst:false,claimX:null,claimY:null,claimT:null};},step:s=>s,
 apply(s,a){const claim=(v:number,next:SeismicState,lim:number)=>s.picks.filter(p=>distance(p)!==null).length<3?refuse('too_early',['There are not enough picks.','标记还不够。'],['One place needs the distances from three stations.','确定一个地点需要三个台站的距离。'],['Mark P and S for at least three stations.','请至少为三个台站标出 P 和 S。']):Number.isFinite(v)&&Math.abs(v)<=lim?ok(next):refuse('bad_claim',['This value lies outside the map or the record.','这个值超出地图或记录的范围。'],['The map reaches 200 km in every direction.','地图向各方向延伸 200 km。'],['Mind the sign and the unit.','请注意正负号和单位。']);switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook keeps it for comparison.','记录本会保存它以便比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:none(s)});
  case 'station':return STATIONS[a.value]?ok({...s,at:a.value}):refuse('bad_setup',['There is no such station.','没有这个台站。'],['The network has the stations A to D.','台网只有 A 到 D。'],['Use the buttons.','请使用按钮。']);
  case 'pick':return a.t>=0&&a.t<=LENGTH&&['P','S'].includes(a.wave)?ok({...s,picks:s.picks.map((p,i)=>i===s.at?{...p,[a.wave]:Math.round(10*a.t)/10}:p)}):refuse('bad_setup',['This time is not on the record.','记录中没有这个时间。'],['The record lasts 70 s.','记录长 70 s。'],['Use the slider.','请使用滑块。']);
  case 'east':return claim(a.km,{...s,claimX:a.km},200);case 'north':return claim(a.km,{...s,claimY:a.km},200);case 'start':return claim(a.s,{...s,claimT:a.s},LENGTH);
 }},
 observe:s=>({P:s.picks[s.at].P,S:s.picks[s.at].S}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first pick','首次标记前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Look at the map after one, two and three stations.','分别在读完一个、两个和三个台站后看地图。'))},
  {id:'picks',label:L('P and S marked within 0.5 s for three stations','三个台站的 P 和 S 标记误差在 0.5 s 以内'),check:s=>{const n=good(s);return n>=3?{passed:true,detail:L(`${n} stations are read correctly.`,`${n} 个台站读数正确。`)}:{passed:false,detail:L(`${n} correct so far. P is the first small rise above the noise, S the start of the strong shaking.`,`目前正确 ${n} 个。P 是噪声之上第一个小起伏，S 是强烈震动的开始。`)};}},
  {id:'place',label:L('Place within 8 km','地点误差在 8 km 以内'),check:s=>{if(s.claimX===null||s.claimY===null)return {passed:false,detail:L('Give both coordinates of the point in which the circles meet.','请给出各圆交点的两个坐标。')};const e=Math.hypot(s.claimX-s.x,s.claimY-s.y);return e<=8?{passed:true,detail:L(`${e.toFixed(1)} km from the true place (${s.x}, ${s.y}).`,`与真实地点 (${s.x}, ${s.y}) 相差 ${e.toFixed(1)} km。`)}:{passed:false,detail:L('Not there. Do all circles pass near your point?','不在那里。所有圆都经过你的点附近吗？')};}},
  {id:'start',label:L('Start within 1 s','开始时间误差在 1 s 以内'),check:s=>s.claimT===null?{passed:false,detail:L('The P wave needs distance / 6 km/s to reach a station.','P 波到达台站需要 距离 / 6 km/s 的时间。')}:Math.abs(s.claimT-s.t0)<=1?{passed:true,detail:L(`Your value ${s.claimT} s; it began at ${s.t0} s.`,`你的结果是 ${s.claimT} s；实际开始于 ${s.t0} s。`)}:{passed:false,detail:L('Not yet. It must lie before every P arrival, by a different amount for each station.','还不对。它一定早于每个 P 波到达，而且各台站提前的时间不同。')}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted: ${{ring:'a circle',point:'a point',line:'a line'}[a.value]}`,`预测：${{ring:'一个圆',point:'一个点',line:'一条线'}[a.value]}`);case 'station':return L(`Station ${STATIONS[a.value]?.id}`,`台站 ${STATIONS[a.value]?.id}`);case 'pick':return L(`Marked ${a.wave} at ${a.t} s`,`把 ${a.wave} 标在 ${a.t} s`);case 'east':return L(`Claimed ${a.km} km east`,`提交东 ${a.km} km`);case 'north':return L(`Claimed ${a.km} km north`,`提交北 ${a.km} km`);case 'start':return L(`Claimed the start at ${a.s} s`,`提交开始时间 ${a.s} s`);}},
};
