import {ok,type ExperimentDefinition} from '../../engine/types';
import {createQueue,queueAverages,queueHandler,runSim} from '../../../engines/des';
import {line} from '../../../engines/operations';
import {createRng,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Four parts of the day, 3 h each; serving takes 1.5 min on average and varies a lot. */
export const PERIODS=[['Morning','上午'],['Noon','中午'],['Afternoon','下午'],['Evening','傍晚']] as const,HOURS=3,SERVICE=1.5,LIMIT=2,MOST=8,WEEK=5,CHOICES=['double','five','ten'] as const;
export interface Trial {plan:number[];wait:number[]}
export interface StaffState {seed:number;/** Hidden: customers per hour. */rate:number[];/** Customers counted per period in each week. */counts:number[][];plan:number[];trials:Trial[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claim:number|null}
export type StaffAction={type:'predict';value:typeof CHOICES[number]}|{type:'count'}|{type:'tills';period:number;value:number}|{type:'trial'}|{type:'rate';perHour:number};
/** Long-run mean wait in minutes; null if the queue never ends. */
export const expected=(perHour:number,tills:number)=>line(perHour/60,SERVICE,tills)?.wait??null;
export const enough=(perHour:number,limit=LIMIT)=>{for(let c=1;c<=MOST;c++){const w=expected(perHour,c);if(w!==null&&w<=limit)return c;}return MOST;};
export const cost=(plan:readonly number[])=>plan.reduce((s,c)=>s+c,0)*HOURS;
const poisson=(g:()=>number,mean:number)=>{let k=0,t=0;for(;;){t-=Math.log(1-g());if(t>mean)return k;k++;}};
/** Customers per hour estimated from all weeks counted. */
export const estimate=(s:StaffState,i:number)=>s.counts.length?s.counts.reduce((a,w)=>a+w[i],0)/(s.counts.length*WEEK*HOURS):null;

export const checkoutStaff:ExperimentDefinition<StaffState,StaffAction>={
 id:'checkout-staff',domain:'engineering',stage:'intermediate',title:L('How many tills to open?','要开几个收银台？'),
 objectives:[L('Estimate how many customers arrive from counts','由计数估计到达的顾客数'),L('Choose tills so that the wait stays short','选择收银台数，使等待保持短暂'),L('Avoid paying for more than needed','不为多余的能力付钱')],
 safetyRules:[L('People are not machines: real rosters need breaks and predictable hours.','人不是机器：真实的排班需要休息和可预期的时间。')],
 apparatus:[{id:'counter',name:L('Door counter: customers per part of the day','门口计数器：各时段的顾客数'),detail:L('One press counts a week of five days','按一次记录五天的一周')},{id:'tills',name:L('Up to 8 tills with one shared queue','最多 8 个收银台，共用一个队伍')},{id:'planner',name:L('Planner that computes the wait from your estimate','规划器：由你的估计计算等待时间')}],
 instruments:[{id:'noon',name:L('Noon: customers per hour','中午：每小时顾客'),observable:'noon',unit:'/h',digits:0},{id:'wait',name:L('Longest mean wait in the trial','试行中最长的平均等待'),observable:'wait',unit:'min',digits:1}],
 // Rates are drawn until a counting error of 9 % would not change the number of tills needed.
 init(seed){const g=createRng(seed),draw=(lo:number,hi:number):number=>{for(let i=0;i<200;i++){const r=Math.round(lo+(hi-lo)*uniform(g));if(enough(.91*r)===enough(1.09*r))return r;}return lo;};return {seed,rate:[draw(25,60),draw(110,190),draw(45,90),draw(75,140)],counts:[],plan:[1,1,1,1],trials:[],prediction:null,predictedFirst:false,claim:null};},step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook keeps it for comparison.','记录本会保存它以便比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:!s.counts.length&&!s.trials.length});
  case 'count':{if(s.counts.length>=20)return refuse('full',['You have counted for 20 weeks.','你已经计数 20 周。'],['The estimate hardly improves any more.','估计几乎不再改进。'],['Use the data you have.','请使用已有的数据。']);const g=createRng(s.seed*1000+s.counts.length),u=()=>uniform(g);return ok({...s,counts:[...s.counts,s.rate.map(r=>poisson(u,r*HOURS*WEEK))]});}
  case 'tills':return PERIODS[a.period]&&Number.isInteger(a.value)&&a.value>=1&&a.value<=MOST?ok({...s,plan:s.plan.map((v,i)=>i===a.period?a.value:v)}):refuse('bad_setup',['The shop cannot do that.','商店做不到。'],['It has 8 tills, and one must always be open.','它有 8 个收银台，而且至少要开一个。'],['Use the sliders.','请使用滑块。']);
  case 'trial':{if(s.trials.length>=60)return refuse('full',['There are enough trials.','试行已经足够多。'],['The table is full.','表格已满。'],['Undo some of them.','请撤销一些。']);
   // One week: five separate runs of each period, every one starting with an empty shop.
   const wait=s.rate.map((r,i)=>{let sum=0;for(let d=0;d<WEEK;d++){const q=createQueue({servers:s.plan[i],arrival:{kind:'exponential',mean:60/r},service:{kind:'exponential',mean:SERVICE},seed:s.seed*7919+s.trials.length*101+i*11+d});runSim(q,queueHandler,{until:HOURS*60});sum+=queueAverages(q)?.wait??0;}return Math.round(100*sum/WEEK)/100;});return ok({...s,trials:[...s.trials,{plan:s.plan,wait}]});}
  case 'rate':if(!s.counts.length)return refuse('too_early',['Nobody has been counted yet.','还没有计数。'],['The number must come from data.','这个数必须来自数据。'],['Count for at least a week.','请至少计数一周。']);return a.perHour>0&&a.perHour<1000?ok({...s,claim:a.perHour}):refuse('bad_claim',['Give customers per hour, above 0.','请给出每小时的顾客数，大于 0。'],['The counts cover 15 hours a week.','计数每周覆盖 15 小时。'],['Divide by 15 and by the weeks.','请除以 15，再除以周数。']);
 }},
 observe:s=>({noon:estimate(s,1),wait:s.trials.length?Math.max(...s.trials.at(-1)!.wait):null}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first count','首次计数前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare the planner for one till at 20 and at 36 customers per hour.','在规划器中比较一个收银台在每小时 20 位和 36 位顾客时的情况。'))},
  {id:'rate',label:L('Customers per hour at noon within 7 %','中午每小时顾客数误差在 7% 以内'),check:s=>s.claim===null?{passed:false,detail:L('Counts scatter; take several weeks and divide by all hours.','计数会波动；请记录多周，再除以总小时数。')}:Math.abs(s.claim/s.rate[1]-1)<=.07?{passed:true,detail:L(`Your value ${s.claim}; on average ${s.rate[1]} come.`,`你的结果是 ${s.claim}；平均来 ${s.rate[1]} 位。`)}:{passed:false,detail:L('It does not fit. One period lasts 3 h and a week has 5 days.','不相符。一个时段 3 小时，一周 5 天。')}},
  {id:'wait',label:L(`Tried plan: mean wait at most ${LIMIT} min in every period`,`试行的方案：每个时段平均等待不超过 ${LIMIT} 分钟`),check:s=>{const t=s.trials.at(-1);if(!t)return {passed:false,detail:L('Try your plan for a week.','请把方案试行一周。')};const bad=t.plan.findIndex((c,i)=>{const w=expected(s.rate[i],c);return w===null||w>LIMIT;});return bad<0?{passed:true,detail:L('In the long run nobody waits longer on average.','长期来看，平均等待都不超过这个值。')}:{passed:false,detail:L(`${PERIODS[bad][0]} needs more tills. A single good week can be luck.`,`${PERIODS[bad][1]}需要更多收银台。一个好的星期可能只是运气。`)};}},
  {id:'cost',label:L('Tried plan: no till more than needed','试行的方案：没有多余的收银台'),check:s=>{const t=s.trials.at(-1);if(!t)return {passed:false,detail:L('Try your plan for a week.','请把方案试行一周。')};const best=s.rate.map(r=>enough(r)),short=t.plan.some((c,i)=>c<best[i]),waste=t.plan.findIndex((c,i)=>c>best[i]);if(short)return {passed:false,detail:L('First make the wait short enough.','请先使等待足够短。')};return waste<0?{passed:true,detail:L(`${cost(t.plan)} till hours a day; it cannot be done with fewer.`,`每天 ${cost(t.plan)} 个收银台小时，不能更少了。`)}:{passed:false,detail:L(`${PERIODS[waste][0]} would do with fewer tills.`,`${PERIODS[waste][1]}可以少开收银台。`)};}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted: ${{double:'about 2',five:'about 5',ten:'about 9'}[a.value]} times`,`预测：${{double:'约 2 倍',five:'约 5 倍',ten:'约 9 倍'}[a.value]}`);case 'count':return L('Counted for a week','计数一周');case 'tills':return L(`${PERIODS[a.period]?.[0]}: ${a.value} tills`,`${PERIODS[a.period]?.[1]}：${a.value} 个收银台`);case 'trial':return L('Tried the plan for a week','试行方案一周');case 'rate':return L(`Claimed ${a.perHour} customers per hour`,`提交每小时 ${a.perHour} 位顾客`);}},
};
