import {ok,type ExperimentDefinition} from '../../engine/types';
import {analyse,bridge} from '../../../engines/trusses';
import {createRng,integer} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

/** Steel footbridge, 18 m in six panels. Square hollow bars; a margin of 1.5 against yielding and buckling. */
export const PANELS=6,W=3,E=2.1e11,YIELD=2.35e8,RHO=7850,MARGIN=1.5,FAR=10,WAYS=['pratt','howe'] as const,HEIGHTS=[1.5,2,2.5,3,3.5,4] as const,GROUPS=['road','top','web'] as const,CHOICES=['half','same','double'] as const;
/** Side and wall of the bars, mm. */
export const SIZES=[[40,3],[50,4],[60,4],[80,4],[100,5],[120,6]] as const;
export type Way=typeof WAYS[number];export type Group=typeof GROUPS[number];
export type Sizes=Record<Group,number>;
export interface Design {way:Way;h:number;sizes:Sizes}
export interface BridgeRow extends Design {/** Bridge mass, kg; sag of the middle, mm. */kg:number;sag:number;/** Force of each group with the largest use of its strength, kN, and that use. */worst:Record<Group,{kN:number;use:number;mode:'pulled'|'squashed'|'buckled'}>;/** Force in the middle bar of the top, kN. */mid:number;holds:boolean;stiff:boolean}
export interface BridgeState {seed:number;/** Load on each inner road joint, kN. */P:number;/** Allowed sag, mm. */limit:number;design:Design;rows:BridgeRow[];prediction:typeof CHOICES[number]|null;predictedFirst:boolean;claim:number|null}
export type BridgeAction={type:'predict';value:typeof CHOICES[number]}|{type:'way';value:Way}|{type:'height';value:number}|{type:'size';group:Group;value:number}|{type:'test'}|{type:'force';kN:number};
const groupOf=(k:string):Group=>k==='road'?'road':k==='top'?'top':'web';
export const section=(i:number)=>{const [a,t]=SIZES[i].map(v=>v/1000),b=a-2*t;return {A:a*a-b*b,I:(a**4-b**4)/12};};
export function test(P:number,limit:number,d:Design):BridgeRow{
 const b=bridge(PANELS,W,d.h,1,d.way),bars=b.bars.map((x,i)=>({...x,EA:E*section(d.sizes[groupOf(b.kinds[i])]).A})),r=analyse({joints:b.joints,bars,loads:Array.from({length:PANELS-1},(_,i)=>({at:i+1,fy:-P*1000}))})!,worst={} as BridgeRow['worst'];let kg=0,mid=0;
 bars.forEach((x,i)=>{const s=section(d.sizes[groupOf(b.kinds[i])]),l=Math.hypot(b.joints[x.b].x-b.joints[x.a].x,b.joints[x.b].y-b.joints[x.a].y),F=r.forces[i],squash=YIELD*s.A,buckle=Math.PI**2*E*s.I/l**2,most=F>=0?squash:Math.min(squash,buckle),use=Math.abs(F)*MARGIN/most,g=groupOf(b.kinds[i]);kg+=RHO*s.A*l;if(g==='top')mid=Math.max(mid,-F/1000);if(!worst[g]||use>worst[g].use)worst[g]={kN:F/1000,use,mode:F>=0?'pulled':buckle<squash?'buckled':'squashed'};});
 const sag=Math.max(...r.moves.map(m=>-m[1]*1000));return {...d,sizes:{...d.sizes},kg,sag,worst,mid,holds:GROUPS.every(g=>worst[g].use<=1),stiff:sag<=limit};}
/** Lightest bridge of the kit that holds and is stiff enough. The bar forces do not depend on the sizes, so each group starts from the thinnest size that holds. */
export function lightest(P:number,limit:number):BridgeRow|null{let best:BridgeRow|null=null;for(const way of WAYS)for(const h of HEIGHTS){const fits=(g:Group)=>SIZES.findIndex((_,i)=>test(P,limit,{way,h,sizes:{road:5,top:5,web:5,[g]:i}}).worst[g].use<=1),low=GROUPS.map(fits);if(low.some(i=>i<0))continue;for(let a=low[0];a<SIZES.length;a++)for(let b=low[1];b<SIZES.length;b++)for(let c=low[2];c<SIZES.length;c++){const r=test(P,limit,{way,h,sizes:{road:a,top:b,web:c}});if(r.stiff){if(!best||r.kg<best.kg)best=r;break;}}}return best;}
export const good=(r:BridgeRow)=>r.holds&&r.stiff;
const memo=new Map<string,number>();
export const target=(P:number,limit:number)=>{const k=`${P}/${limit}`,old=memo.get(k);if(old!==undefined)return old;const v=lightest(P,limit)!.kg*1.12;memo.set(k,v);return v;};
/** Force in the middle of the top for a bridge that the kit cannot build. */
export const farForce=(P:number)=>test(P,1e9,{way:'pratt',h:FAR,sizes:{road:5,top:5,web:5}}).mid;

export const trussBridge:ExperimentDefinition<BridgeState,BridgeAction>={
 id:'truss-bridge',domain:'engineering',stage:'intermediate',title:L('Design a light bridge','设计一座轻的桥'),
 objectives:[L('See which bars are pulled and which are pressed','看出哪些杆受拉、哪些受压'),L('Find how the forces depend on the height of the truss','找出杆力怎样随桁架高度变化'),L('Balance strength, stiffness and mass','在强度、刚度和质量之间取舍')],
 safetyRules:[L('This is a teaching model. A real bridge needs a check of joints, wind, vibration and fatigue by a qualified engineer.','这是教学模型。真实的桥必须由有资质的工程师核算节点、风、振动和疲劳。')],
 apparatus:[{id:'kit',name:L('Truss of six panels, 18 m long','六个节间的桁架，长 18 m')},{id:'bars',name:L('Square steel tubes in six sizes','六种规格的方钢管'),detail:L('Margin of 1.5 against yielding and buckling','对屈服和屈曲都留 1.5 倍余量')},{id:'rig',name:L('Test load on all inner joints of the road','桥面所有内部节点上的试验载荷')}],
 instruments:[{id:'kg',name:L('Mass','质量'),observable:'kg',unit:'kg',digits:0},{id:'sag',name:L('Sag of the middle','中点挠度'),observable:'sag',unit:'mm',digits:1}],
 init(seed){const g=createRng(seed),P=20+5*integer(g,5);return {seed,P,limit:20+5*integer(g,3),design:{way:'pratt',h:2,sizes:{road:2,top:2,web:2}},rows:[],prediction:null,predictedFirst:false,claim:null};},step:s=>s,
 apply(s,a){const setup=()=>refuse('bad_setup',['That part is not in the kit.','套件里没有这个部件。'],['Bars and heights come in fixed sizes.','杆件和高度只有固定规格。'],['Use one of the buttons.','请使用其中一个按钮。']),set=(d:Partial<Design>)=>ok({...s,design:{...s.design,...d}});switch(a.type){
  case 'predict':if(!CHOICES.includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your tests.','记录本会把它与你的试验比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'way':return WAYS.includes(a.value)?set({way:a.value}):setup();
  case 'height':return (HEIGHTS as readonly number[]).includes(a.value)?set({h:a.value}):setup();
  case 'size':return GROUPS.includes(a.group)&&Number.isInteger(a.value)&&a.value>=0&&a.value<SIZES.length?set({sizes:{...s.design.sizes,[a.group]:a.value}}):setup();
  case 'test':if(s.rows.length>=200)return refuse('full',['The table is full.','表格已满。'],['There are more tests than you need.','试验已经超出需要。'],['Undo some of them.','请撤销一些。']);return ok({...s,rows:[...s.rows,test(s.P,s.limit,s.design)]});
  case 'force':if(new Set(s.rows.map(r=>r.h)).size<2)return refuse('too_early',['One height does not show a rule.','只有一个高度看不出规律。'],['You need the force at two heights at least.','至少需要两个高度的力。'],['Change the height and test again.','请改变高度再试一次。']);return a.kN>0&&a.kN<1e5?ok({...s,claim:a.kN}):refuse('bad_claim',['Give a force above 0.','请给出大于 0 的力。'],['The unit is kN.','单位是 kN。'],['Type a number.','请输入数字。']);
 }},
 observe:s=>({kg:s.rows.at(-1)?.kg??null,sag:s.rows.at(-1)?.sag??null}),
 checks:[
  {id:'hypothesis',label:L('Predicted before the first test','首次试验前做了预测'),check:s=>predictedCheck(s.predictedFirst,L('Compare the force in the top at two heights.','比较两种高度下上弦的力。'))},
  {id:'holds',label:L('A tested bridge holds and sags little enough','有一座试验过的桥强度够、挠度也在限值内'),check:s=>s.rows.some(good)?{passed:true,detail:L('All bars keep the margin of 1.5.','所有杆都留有 1.5 倍余量。')}:{passed:false,detail:s.rows.some(r=>r.holds)?L(`It holds, but sags more than ${s.limit} mm.`,`强度够，但挠度超过 ${s.limit} mm。`):L('Look for the group whose strength is used most. Pressed bars need a wide section.','找出强度利用率最高的一组。受压杆需要更宽的截面。')}},
  {id:'light',label:L('It is also light','并且足够轻'),check:s=>{const r=s.rows.filter(good).sort((a,b)=>a.kg-b.kg)[0];if(!r)return {passed:false,detail:L('First find a bridge that holds.','先找到一座能承重的桥。')};const t=target(s.P,s.limit);return r.kg<=t?{passed:true,detail:L(`${r.kg.toFixed(0)} kg, below the target of ${t.toFixed(0)} kg.`,`${r.kg.toFixed(0)} kg，低于目标 ${t.toFixed(0)} kg。`)}:{passed:false,detail:L(`Your lightest one has ${r.kg.toFixed(0)} kg; ${t.toFixed(0)} kg can be reached. Which group has strength to spare?`,`你最轻的桥为 ${r.kg.toFixed(0)} kg，可以做到 ${t.toFixed(0)} kg。哪一组的强度还有富余？`)};}},
  {id:'force',label:L(`Force in the middle of the top for a height of ${FAR} m, within 3 %`,`高 ${FAR} m 时上弦中间杆的力，误差在 3% 以内`),check:s=>{if(s.claim===null)return {passed:false,detail:L('The kit ends at 4 m. Find the rule from your tests.','套件最高只有 4 m，请从试验中找出规律。')};const t=farForce(s.P);return Math.abs(s.claim/t-1)<=.03?{passed:true,detail:L(`Your value ${s.claim} kN; computed ${t.toFixed(1)} kN. Force × height is constant.`,`你的结果是 ${s.claim} kN；计算值 ${t.toFixed(1)} kN。力 × 高度 保持不变。`)}:{passed:false,detail:L('It does not fit. Multiply force and height for each test.','不相符。把每次试验的力与高度相乘看看。')};}},
 ],
 describe(a){switch(a.type){case 'predict':return a.value==='half'?L('Predicted: half the force','预测：力减半'):a.value==='same'?L('Predicted: the same force','预测：力不变'):L('Predicted: twice the force','预测：力加倍');case 'way':return a.value==='pratt'?L('Diagonals slope down to the middle','斜杆向中间下斜'):L('Diagonals slope up to the middle','斜杆向中间上斜');case 'height':return L(`Height ${a.value} m`,`高度 ${a.value} m`);case 'size':{const t=SIZES[a.value]?.join(' × ')??'';return L(`${{road:'Road',top:'Top',web:'Posts and diagonals'}[a.group]}: ${t} mm`,`${{road:'下弦',top:'上弦',web:'竖杆和斜杆'}[a.group]}：${t} mm`);}case 'test':return L('Loaded the bridge','加载试验');case 'force':return L(`Claimed ${a.kN} kN`,`提交 ${a.kN} kN`);}},
};
