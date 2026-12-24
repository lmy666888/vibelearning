import {ok,type ExperimentDefinition} from '../../engine/types';
import {orbit,type OrbitMethod} from '../../../engines/mechanics';
import {L,predictedCheck,refuse} from '../parts';

export const ECC=.3,COST:Record<OrbitMethod,number>={euler:1,leapfrog:1,rk4:4},MAX_EVALS=20000,BUDGET=8000,METHODS=['euler','leapfrog','rk4'] as const;
const NAMES={euler:['Euler','欧拉'],leapfrog:['Leapfrog','蛙跳'],rk4:['Runge–Kutta 4','四阶龙格–库塔']} as const;
export interface OrbitRun {method:OrbitMethod;per:number;turns:number;evals:number;/** Distance from the starting point after whole turns; the true value is 0. */miss:number;/** Largest relative energy error. */energy:number}
export interface OrbitState {method:OrbitMethod;per:number;turns:number;runs:OrbitRun[];path:[number,number][];prediction:OrbitMethod|null;predictedFirst:boolean}
export type OrbitAction={type:'predict';value:OrbitMethod}|{type:'setup';method:OrbitMethod;per:number;turns:number}|{type:'run'};
export const evals=(s:Pick<OrbitRun,'method'|'per'|'turns'>)=>s.per*s.turns*COST[s.method];
export function simulate(method:OrbitMethod,per:number,turns:number){const o=orbit(method,ECC,per,turns),e=o.at(-1)!,keep=Math.max(1,Math.ceil(Math.min(o.length,20*per)/600));return {run:{method,per,turns,evals:evals({method,per,turns}),miss:Math.hypot(e.x-1-ECC,e.y),energy:Math.max(...o.map(p=>Math.abs(p.E+.5)))/.5},path:o.slice(-20*per-1).filter((_,i)=>i%keep===0).map(p=>[p.x,p.y] as [number,number])};}
/** A coarse run and one with twice as many steps, same method and turns, already in the range where errors shrink as theory says. */
export function halving(runs:readonly OrbitRun[]){for(const a of runs)for(const b of runs)if(a.method!=='euler'&&a.method===b.method&&a.turns===b.turns&&b.per===2*a.per){const factor=a.miss/b.miss;if(a.method==='leapfrog'?factor>3.2&&factor<4.8:factor>12)return {a,b,factor};}return null;}
const num=(x:number)=>x>=.001?x.toFixed(3):x.toExponential(1);

export const simulationTrust:ExperimentDefinition<OrbitState,OrbitAction>={
 id:'orbit-simulation-trust',domain:'science',stage:'undergrad',title:L('Can you trust this orbit?','这条轨道可信吗？'),
 objectives:[L('Test a simulation against a fact that is known exactly','用精确已知的事实检验模拟'),L('Confirm the order of a method by halving the step','通过步长减半确认方法的阶数'),L('Choose a method for a limited amount of computing','在有限的计算量下选择方法')],
 safetyRules:[],apparatus:[{id:'planet',name:L('Planet on an ellipse','椭圆轨道上的行星'),detail:L('Eccentricity 0.3; after every whole turn it must be back at the start','离心率 0.3；每转完整一圈都必须回到起点')},{id:'methods',name:L('Euler, leapfrog, Runge–Kutta 4','欧拉、蛙跳、四阶龙格–库塔'),detail:L('Runge–Kutta computes the force four times per step','龙格–库塔每步计算四次力')}],
 instruments:[{id:'m',name:L('Distance from the start','与起点的距离'),observable:'miss',unit:'',digits:4},{id:'e',name:L('Largest energy error','最大能量误差'),observable:'energy',unit:'%',digits:2}],
 init:()=>({method:'euler',per:100,turns:1,runs:[],path:[],prediction:null,predictedFirst:false}),step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!METHODS.includes(a.value))return refuse('bad_prediction',['Choose one of the methods.','请选择其中一种方法。'],['The notebook compares it with your runs.','记录本会把它与你的运行结果比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.runs.length===0});
  case 'setup':if(!METHODS.includes(a.method)||!Number.isInteger(a.per)||a.per<10||a.per>5000||!Number.isInteger(a.turns)||a.turns<1||a.turns>400)return refuse('bad_setup',['That run is not possible.','无法这样运行。'],['Use 10 to 5000 steps per turn and 1 to 400 whole turns.','每圈步数为 10 到 5000，圈数为 1 到 400 的整数。'],['Choose values in the range.','请选择范围内的值。']);return ok({...s,method:a.method,per:a.per,turns:a.turns});
  case 'run':{if(evals(s)>MAX_EVALS)return refuse('too_much',[`This run needs ${evals(s)} force evaluations.`,`这次运行需要计算 ${evals(s)} 次力。`],[`The limit is ${MAX_EVALS}, so that the page stays quick.`,`上限是 ${MAX_EVALS}，以保证页面流畅。`],['Use fewer steps or fewer turns.','请减少步数或圈数。']);if(s.runs.length>=60)return refuse('full',['The table is full.','表格已满。'],['Sixty runs are more than enough here.','这里六十次运行绰绰有余。'],['Undo some of them.','请撤销一些。']);const {run,path}=simulate(s.method,s.per,s.turns);return ok({...s,runs:[...s.runs,run],path});}
 }},
 observe:s=>({miss:s.runs.at(-1)?.miss??0,energy:100*(s.runs.at(-1)?.energy??0),evaluations:evals(s)}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first run','首次运行前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare it with your runs of equal cost.','与计算量相同的运行结果比较。'))},
  {id:'smooth',label:L('Caught a smooth but wrong orbit','识破一条平滑但错误的轨道'),check:s=>{const r=s.runs.find(x=>x.method==='euler'&&x.per>=200&&x.miss>.1);return r?{passed:true,detail:L(`Euler with ${r.per} steps per turn looks smooth, yet it ends ${num(r.miss)} from where it must be.`,`欧拉方法每圈 ${r.per} 步，看起来很平滑，终点却偏离应在的位置 ${num(r.miss)}。`)}:{passed:false,detail:L('Run Euler’s method with 200 or more steps per turn and look at the distance from the start.','用欧拉方法、每圈至少 200 步运行，看与起点的距离。')};}},
  {id:'order',label:L('Confirmed the order of a method','确认了一种方法的阶数'),check:s=>{const h=halving(s.runs);return h?{passed:true,detail:L(`${h.a.method==='rk4'?'Runge–Kutta 4':'Leapfrog'}: from ${h.a.per} to ${h.b.per} steps per turn the miss shrinks ${h.factor.toFixed(1)} times.`,`${h.a.method==='rk4'?'四阶龙格–库塔':'蛙跳'}：每圈从 ${h.a.per} 步增加到 ${h.b.per} 步，偏差缩小 ${h.factor.toFixed(1)} 倍。`)}:{passed:false,detail:L('Run leapfrog or Runge–Kutta twice for the same turns, the second time with exactly twice as many steps. If the factor is not near 4 or 16, start from finer steps.','用蛙跳或龙格–库塔运行两次，圈数相同，第二次的步数正好加倍。如果倍数不接近 4 或 16，请从更细的步长开始。')};}},
  {id:'budget',label:L(`Ten turns within 0.001, at most ${BUDGET} evaluations`,`十圈误差小于 0.001，最多 ${BUDGET} 次计算`),check:s=>{const r=s.runs.find(x=>x.turns===10&&x.evals<=BUDGET&&x.miss<.001);return r?{passed:true,detail:L(`${r.evals} evaluations, ${num(r.miss)} off.`,`${r.evals} 次计算，偏差 ${num(r.miss)}。`)}:{passed:false,detail:L('Run exactly ten turns. Which method uses the evaluations best?','正好运行十圈。哪种方法最能利用这些计算量？')};}},
  {id:'long',label:L(`200 turns with less than 2 % energy error, at most ${BUDGET+2000} evaluations`,`200 圈能量误差小于 2%，最多 ${BUDGET+2000} 次计算`),check:s=>{const r=s.runs.find(x=>x.turns>=200&&x.evals<=BUDGET+2000&&x.energy<.02);return r?{passed:true,detail:L(`Energy error ${(100*r.energy).toFixed(2)} %. The planet is ${num(r.miss)} from its true place: the orbit is right, the timing is not.`,`能量误差 ${(100*r.energy).toFixed(2)}%。行星与真实位置相差 ${num(r.miss)}：轨道正确，时刻不对。`)}:{passed:false,detail:L('Few steps per turn, many turns: which method does not let the energy drift?','每圈步数少、圈数多：哪种方法不会让能量漂移？')};}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted ${NAMES[a.value][0]}`,`预测 ${NAMES[a.value][1]}`);case 'setup':return L(`${NAMES[a.method][0]}, ${a.per} steps per turn, ${a.turns} turns`,`${NAMES[a.method][1]}，每圈 ${a.per} 步，${a.turns} 圈`);case 'run':return L('Ran the simulation','运行模拟');}},
};
