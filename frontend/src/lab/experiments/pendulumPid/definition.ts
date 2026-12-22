import {ok,type ExperimentDefinition} from '../../engine/types';
import {balance,tail,type BalanceRun} from '../../../engines/control';
import {createRng,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

export const SECONDS=15,CHOICES=['stands','swings','falls'] as const;
export interface Setup {kp:number;ki:number;kd:number;centre:boolean;tilt:number}
export interface PidRun extends Setup {end:BalanceRun['end'];/** Length of the run, s. */t:number;/** Largest tilt in degrees and distance in m over the last two seconds. */angle:number;x:number}
export interface PidState extends Setup {/** Hidden steady pull on the cart, N. */push:number;runs:PidRun[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean}
export type PidAction={type:'predict';value:typeof CHOICES[number]}|({type:'setup'}&Setup)|{type:'run'};
export const film=(r:Setup,push:number)=>balance({kp:r.kp,ki:r.ki,kd:r.kd,centre:r.centre,tilt:r.tilt,push},SECONDS);
const standing=(r:PidRun)=>r.end==='time'&&r.angle<1;
/** Same controller: largest tilt it recovered from and the smallest larger one at which it failed. */
export function limits(runs:readonly PidRun[]):[number,number]|null{let best:[number,number]|null=null;for(const a of runs)if(standing(a))for(const b of runs)if(!standing(b)&&b.tilt>a.tilt&&b.kp===a.kp&&b.ki===a.ki&&b.kd===a.kd&&b.centre===a.centre&&(!best||b.tilt-a.tilt<best[1]-best[0]))best=[a.tilt,b.tilt];return best;}

export const pendulumPid:ExperimentDefinition<PidState,PidAction>={
 id:'cart-pole-pid',domain:'engineering',stage:'advanced',title:L('Balance a rod with PID','用 PID 平衡倒立摆'),
 objectives:[L('See why reacting to the error alone is not enough','明白为什么只对误差作出反应是不够的'),L('Tune P, I and D for a system that is unstable by itself','为本身不稳定的系统整定 P、I、D'),L('Find the limits of a controller','找出控制器的极限')],
 safetyRules:[L('A real cart starts suddenly. Keep hands and hair away from the track.','真实的小车会突然启动，手和头发要远离轨道。')],
 apparatus:[{id:'cart',name:L('Cart of 1 kg on a track of ±2 m','1 kg 的小车，轨道长 ±2 m'),detail:L('Motor force at most 20 N; a taut cable pulls steadily to one side','电机的力最大 20 N；一根绷紧的电缆持续向一侧拉')},{id:'rod',name:L('Rod of 0.5 m with 0.2 kg at the tip','0.5 m 长的杆，顶端 0.2 kg')},{id:'pid',name:L('Digital PID controller, 100 steps per second','数字 PID 控制器，每秒 100 步')}],
 instruments:[{id:'a',name:L('Largest tilt in the last 2 s','最后 2 秒的最大倾角'),observable:'angle',unit:'°',digits:1},{id:'x',name:L('Largest distance from the middle in the last 2 s','最后 2 秒离中心的最大距离'),observable:'x',unit:'cm',digits:1}],
 init(seed){const g=createRng(seed),side=uniform(g)<.5?-1:1;return {push:side*Math.round((.6+.8*uniform(g))*100)/100,kp:20,ki:0,kd:0,centre:false,tilt:5,runs:[],prediction:null,predictedFirst:false};},step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your runs.','记录本会把它与你的运行结果比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.runs.length===0});
  case 'setup':if(!(a.kp>=0&&a.kp<=150&&a.ki>=0&&a.ki<=150&&a.kd>=0&&a.kd<=30&&a.tilt>=0&&a.tilt<=60)||typeof a.centre!=='boolean')return refuse('bad_setup',['That setting is not available.','没有这个设置。'],['P and I go up to 150, D to 30, the tilt to 60°.','P 和 I 最大 150，D 最大 30，倾角最大 60°。'],['Choose values in the range.','请选择范围内的值。']);return ok({...s,kp:a.kp,ki:a.ki,kd:a.kd,centre:a.centre,tilt:a.tilt});
  case 'run':{if(s.runs.length>=80)return refuse('full',['The table is full.','表格已满。'],['Eighty runs are more than enough here.','这里八十次运行绰绰有余。'],['Undo some of them.','请撤销一些。']);const r=film(s,s.push);return ok({...s,runs:[...s.runs,{kp:s.kp,ki:s.ki,kd:s.kd,centre:s.centre,tilt:s.tilt,end:r.end,t:r.points.at(-1)!.t,angle:tail(r,p=>p.angle),x:tail(r,p=>p.x)}]});}
 }},
 observe:s=>({angle:s.runs.at(-1)?.angle??null,x:s.runs.length?100*s.runs.at(-1)!.x:null}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first run','首次运行前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare it with a run that uses P only.','与只用 P 的运行比较。'))},
  {id:'p-only',label:L('Tested a strong P alone','单独测试了较强的 P'),check:s=>{const r=s.runs.find(x=>x.kp>=20&&!x.ki&&!x.kd);return r?{passed:true,detail:r.end==='time'?L(`With P = ${r.kp} alone the rod still swings by ${r.angle.toFixed(0)}° at the end.`,`只用 P = ${r.kp} 时，结束时杆仍摆动 ${r.angle.toFixed(0)}°。`):L(`With P = ${r.kp} alone the run ended after ${r.t.toFixed(1)} s.`,`只用 P = ${r.kp} 时，运行在 ${r.t.toFixed(1)} 秒后结束。`)}:{passed:false,detail:L('Run with P of at least 20 and with I = D = 0.','用至少 20 的 P、I = D = 0 运行一次。')};}},
  {id:'stands',label:L('Rod upright and cart in the middle','杆竖直且小车位于中心'),check:s=>{const good=s.runs.filter(r=>standing(r)&&r.tilt>=5),r=good.find(q=>q.x<=.05);if(r)return {passed:true,detail:L(`P ${r.kp}, I ${r.ki}, D ${r.kd}: within ${r.angle.toFixed(1)}° and ${(100*r.x).toFixed(1)} cm, although the cable pulls with ${Math.abs(s.push)} N.`,`P ${r.kp}、I ${r.ki}、D ${r.kd}：偏差在 ${r.angle.toFixed(1)}° 和 ${(100*r.x).toFixed(1)} cm 以内，尽管电缆以 ${Math.abs(s.push)} N 拉着小车。`)};return {passed:false,detail:good.length?L('The rod stands, but the cart is more than 5 cm from the middle. Which part of PID removes a lasting error?','杆已立稳，但小车离中心超过 5 cm。PID 的哪一部分能消除持续的误差？'):L('Start at 5° or more. In the last 2 s the tilt must stay below 1°.','从 5° 或更大的倾角开始，最后 2 秒倾角必须小于 1°。')};}},
  {id:'limits',label:L('Found the largest tilt it can recover from','找到能恢复的最大倾角'),check:s=>{const q=limits(s.runs);return q&&q[1]-q[0]<=5?{passed:true,detail:L(`The same controller recovers from ${q[0]}° and fails at ${q[1]}°. The motor cannot give more than 20 N.`,`同一个控制器能从 ${q[0]}° 恢复，在 ${q[1]}° 失败。电机的力不能超过 20 N。`)}:{passed:false,detail:q?L(`Between ${q[0]}° and ${q[1]}°. Narrow it down to 5°.`,`在 ${q[0]}° 与 ${q[1]}° 之间，请缩小到 5° 以内。`):L('Keep one controller that works and raise the starting tilt until it fails.','保持一个有效的控制器，提高起始倾角，直到失败。')};}},
 ],
 describe(a){switch(a.type){case 'predict':return a.value==='stands'?L('Predicted: it stands still','预测：稳稳立住'):a.value==='swings'?L('Predicted: it does not come to rest','预测：不会静止'):L('Predicted: it falls at once','预测：立刻倒下');case 'setup':return L(`P ${a.kp}, I ${a.ki}, D ${a.kd}, start ${a.tilt}°, ${a.centre?'return to the middle':'tilt only'}`,`P ${a.kp}，I ${a.ki}，D ${a.kd}，起始 ${a.tilt}°，${a.centre?'回到中心':'只控制倾角'}`);case 'run':return L('Ran the cart','运行小车');}},
};
