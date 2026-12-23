import {ok,type ExperimentDefinition} from '../../engine/types';
import {followLine,remaining,settled,type LinePoint} from '../../../engines/tracking';
import {createRng,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Two-wheeled robot that starts 8 cm beside a painted line. Its camera reads the distance to about 1 mm. */
export const OFF=.08,T=15,SPEEDS=[.3,.6] as const,CHOICES=['calmer','same','swings'] as const,MAX={kp:30,kd:12,ki:20} as const,LIMITS={/** Seconds until within 1 cm. */time:4.5,/** Overshoot, cm. */over:5,/** Mean distance at the end, mm. */rest:2} as const;
export interface Gains {kp:number;kd:number;ki:number}
export interface RobotRow extends Gains {v:number;/** Seconds, null if never. */time:number|null;/** cm */over:number;/** mm, with camera noise, signed. */rest:number;/** Every tenth of a second, cm. */track:number[]}
export interface RobotState {seed:number;/** Hidden pull of unequal wheels, rad/s, and delay of the motors, s. */bias:number;lag:number;gains:Gains;v:number;rows:RobotRow[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claim:number|null}
export type RobotAction={type:'predict';value:typeof CHOICES[number]}|{type:'gain';id:keyof Gains;value:number}|{type:'speed';value:number}|{type:'run'}|{type:'pull';value:number};
export function drive(bias:number,lag:number,g:Gains,v:number,noise:()=>number=()=>0):RobotRow{const p:LinePoint[]=followLine({...g,v,off:OFF,bias,lag},T),clip=(x:number)=>Math.max(-50,Math.min(50,x));return {...g,v,time:settled(p,.01),over:clip(100*Math.max(0,...p.map(q=>-q.y))),rest:Math.round(10*(1000*Math.max(-1,Math.min(1,remaining(p)))+.3*noise()))/10,track:p.filter((_,i)=>i%5===0).map(q=>Math.round(10*(100*Math.max(-.5,Math.min(.5,q.y))+.1*noise()))/10)};}
export const fine=(r:RobotRow)=>r.time!==null&&r.time<=LIMITS.time&&r.over<=LIMITS.over&&Math.abs(r.rest)<=LIMITS.rest;
/** Pull of the wheels from a calm run without I: P steers against it, so pull = P · distance. */
export const pullFrom=(r:RobotRow)=>r.kp*r.rest/1000;
const same=(a:Gains,b:Gains)=>a.kp===b.kp&&a.kd===b.kd&&a.ki===b.ki;

export const lineRobot:ExperimentDefinition<RobotState,RobotAction>={
 id:'line-robot',domain:'engineering',stage:'intermediate',title:L('Teach a robot to follow a line','教机器人沿线行驶'),
 objectives:[L('See what P, D and I each do to a real motion','看出 P、D、I 各自怎样影响运动'),L('Measure a hidden fault from the error that remains','由剩下的误差测出隐藏的故障'),L('Find settings that work at two speeds','找出在两种速度下都可用的参数')],
 safetyRules:[L('A simulation. With a real robot, lift the wheels off the ground for the first test and keep an emergency stop at hand.','这是模拟。用真实机器人时，首次测试要把轮子架空，并随手备好急停开关。')],
 apparatus:[{id:'robot',name:L('Robot with two driven wheels, one of them slightly worn','双轮驱动机器人，其中一个轮子略有磨损')},{id:'camera',name:L('Camera that reads the distance from the line','读取离线距离的摄像头'),detail:L('Scatter about 1 mm','读数分散约 1 mm')},{id:'track',name:L('Straight painted line','画好的直线')}],
 instruments:[{id:'time',name:L('Settling time','稳定时间'),observable:'time',unit:'s',digits:2},{id:'rest',name:L('Remaining distance','剩余距离'),observable:'rest',unit:'mm',digits:1}],
 init(seed){const g=createRng(seed),side=uniform(g)<.5?-1:1;return {seed,bias:side*Math.round(1000*(.12+.18*uniform(g)))/1000,lag:Math.round(1000*(.05+.1*uniform(g)))/1000,gains:{kp:4,kd:0,ki:0},v:SPEEDS[0],rows:[],prediction:null,predictedFirst:false,claim:null};},step:s=>s,
 apply(s,a){const setup=()=>refuse('bad_setup',['That setting is not available.','没有这个设定。'],['P goes to 30, D to 12, I to 20.','P 最大 30，D 最大 12，I 最大 20。'],['Use the controls.','请使用控件。']);switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your runs.','记录本会把它与你的行驶比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'gain':return a.id in MAX&&a.value>=0&&a.value<=MAX[a.id]?ok({...s,gains:{...s.gains,[a.id]:a.value}}):setup();
  case 'speed':return (SPEEDS as readonly number[]).includes(a.value)?ok({...s,v:a.value}):setup();
  case 'run':{if(s.rows.length>=100)return refuse('full',['The table is full.','表格已满。'],['There are more runs than you need.','行驶次数已经超出需要。'],['Undo some of them.','请撤销一些。']);const g=createRng(s.seed*1000+s.rows.length),noise=()=>{let z=-6;for(let i=0;i<12;i++)z+=uniform(g);return z;};return ok({...s,rows:[...s.rows,drive(s.bias,s.lag,s.gains,s.v,noise)]});}
  case 'pull':return !s.rows.length?refuse('too_early',['There is no run yet.','还没有行驶记录。'],['The pull shows only in motion.','偏转只有在运动中才显现。'],['Let the robot drive first.','请先让机器人行驶。']):Math.abs(a.value)<=5?ok({...s,claim:a.value}):refuse('bad_claim',['That is far too large.','这个值太大了。'],['The unit is rad/s.','单位是 rad/s。'],['1 rad = 57.3°.','1 rad = 57.3°。']);
 }},
 observe:s=>({time:s.rows.at(-1)?.time??null,rest:s.rows.at(-1)?.rest??null}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first run','首次行驶前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare two runs without D.','比较两次没有 D 的行驶。'))},
  {id:'pull',label:L('Pull of the worn wheel within 12 %','磨损轮造成的偏转，误差在 12% 以内'),check:s=>{if(!s.rows.some(r=>r.ki===0&&r.kp>0&&r.time!==null||r.ki===0&&r.kd>0&&r.kp>0))return {passed:false,detail:L('Drive with P and D but without I, until the robot is calm.','用 P 和 D、不用 I 行驶，直到机器人平稳。')};if(s.claim===null)return {passed:false,detail:L('Calm and without I: P · remaining distance (in metres) = pull.','平稳且没有 I 时：P · 剩余距离（米）= 偏转。')};return Math.abs(s.claim/s.bias-1)<=.12?{passed:true,detail:L(`Your value ${s.claim} rad/s; the wheels pull with ${s.bias} rad/s.`,`你的结果是 ${s.claim} rad/s；轮子的实际偏转为 ${s.bias} rad/s。`)}:{passed:false,detail:s.claim*s.bias<0?L('Check the sign: on which side does the robot stay?','检查正负号：机器人停在哪一侧？'):L('It does not fit. A small P gives a large distance that is easy to read.','不相符。P 较小时，剩余距离较大，更容易读准。')};}},
  {id:'slow',label:L(`At ${SPEEDS[0]} m/s: calm within ${LIMITS.time} s, overshoot up to ${LIMITS.over} cm, less than ${LIMITS.rest} mm left`,`${SPEEDS[0]} m/s：${LIMITS.time} 秒内稳定，超调不超过 ${LIMITS.over} cm，剩余不到 ${LIMITS.rest} mm`),check:s=>s.rows.some(r=>r.v===SPEEDS[0]&&fine(r))?{passed:true,detail:L('The robot follows the line.','机器人能沿线行驶。')}:{passed:false,detail:L('D against swinging, I against the remaining distance.','用 D 抑制摆动，用 I 消除剩余距离。')}},
  {id:'both',label:L('One setting meets this at both speeds','同一组参数在两种速度下都达到要求'),check:s=>s.rows.some(r=>r.v===SPEEDS[0]&&fine(r)&&s.rows.some(q=>q.v===SPEEDS[1]&&fine(q)&&same(q,r)))?{passed:true,detail:L('One setting for both speeds.','一组参数适用于两种速度。')}:{passed:false,detail:L('Test the same P, D and I at both speeds.','用相同的 P、D、I 在两种速度下测试。')}},
 ],
 describe(a){switch(a.type){case 'predict':return a.value==='calmer'?L('Predicted: it gets calmer','预测：更平稳'):a.value==='same'?L('Predicted: no change','预测：没有变化'):L('Predicted: it swings faster','预测：摆动更快');case 'gain':return L(`${a.id[1].toUpperCase()} = ${a.value}`,`${a.id[1].toUpperCase()} = ${a.value}`);case 'speed':return L(`Speed ${a.value} m/s`,`速度 ${a.value} m/s`);case 'run':return L('Let the robot drive','让机器人行驶');case 'pull':return L(`Claimed a pull of ${a.value} rad/s`,`提交偏转 ${a.value} rad/s`);}},
};
