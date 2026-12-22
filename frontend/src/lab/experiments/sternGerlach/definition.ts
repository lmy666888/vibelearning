import {ok,type ExperimentDefinition} from '../../engine/types';
import {chanceUp} from '../../../engines/qubits';
import {createRng,uniform} from '../../../engines/random';
import {L,predictedCheck,refuse} from '../parts';

export const ATOMS=1000,CHOICES=[0,.5,1] as const;
export interface SpinRow {angles:number[];/** Atoms leaving each analyser through its “up” exit. */up:number[]}
export interface SpinState {seed:number;angles:number[];rows:SpinRow[];prediction:number|null;predictedFirst:boolean}
export type SpinAction={type:'predict';value:number}|{type:'angle';index:number;angle:number}|{type:'add'}|{type:'remove'}|{type:'fire'};
/** Sends unpolarized atoms through the chain; only those that leave through “up” go on. */
export function fire(angles:readonly number[],atoms:number,seed:number){const g=createRng(seed),out:number[]=[];let left=atoms;angles.forEach((a,i)=>{const p=i?chanceUp(angles[i-1]*Math.PI/180,a*Math.PI/180):.5;let n=0;for(let k=0;k<left;k++)if(uniform(g)<p)n++;out.push(n);left=n;});return out;}
/** Neighbouring analysers with enough atoms: angle between them, share that passes the second, and number of atoms tested. */
export const pairs=(rows:readonly SpinRow[])=>rows.flatMap(r=>r.angles.slice(1).map((a,i)=>({turn:Math.abs(a-r.angles[i]),n:r.up[i],share:r.up[i]?r.up[i+1]/r.up[i]:0}))).filter(p=>p.n>=100);
export const law=(turn:number)=>Math.cos(turn*Math.PI/360)**2;
const erased=(rows:readonly SpinRow[])=>rows.find(r=>r.angles.length===3&&r.angles[0]===r.angles[2]&&Math.abs(r.angles[1]-r.angles[0])===90&&r.up[1]>=100);

export const sternGerlach:ExperimentDefinition<SpinState,SpinAction>={
 id:'stern-gerlach-chain',domain:'science',stage:'advanced',title:L('Asking an atom about its spin','询问原子的自旋'),
 objectives:[L('Show that repeating a measurement repeats the answer','说明重复同一测量会得到相同答案'),L('Show that another measurement destroys the first answer','说明另一次测量会破坏先前的答案'),L('Measure how the chance depends on the angle','测量概率与角度的关系')],
 safetyRules:[],apparatus:[{id:'oven',name:L('Oven with silver atoms','银原子炉'),detail:L('Spin ½, no preferred direction','自旋 ½，没有优先方向')},{id:'magnets',name:L('Up to three analysers','最多三个分析器'),detail:L('Each sends an atom to “up” or “down” along its axis; “down” is blocked','每个分析器沿自己的轴把原子送往“上”或“下”，“下”被挡住')}],
 instruments:[{id:'n',name:L('Atoms counted at the end','末端计数的原子'),observable:'counted',unit:'',digits:0}],
 init:seed=>({seed,angles:[0,0],rows:[],prediction:null,predictedFirst:false}),step:s=>s,
 apply(s,a){switch(a.type){
  case 'predict':if(!(CHOICES as readonly number[]).includes(a.value))return refuse('bad_prediction',['Choose one of the answers.','请选择其中一个答案。'],['The notebook compares it with your counts.','记录本会把它与你的计数比较。'],['Pick a button.','请点击一个按钮。']);return ok({...s,prediction:a.value,predictedFirst:s.rows.length===0});
  case 'angle':if(!(a.index in s.angles)||!(a.angle>=0&&a.angle<=180))return refuse('bad_angle',['An analyser turns from 0° to 180°.','分析器的转动范围是 0° 到 180°。'],['0° points up, 90° sideways, 180° down.','0° 朝上，90° 水平，180° 朝下。'],['Choose an angle in the range.','请选择范围内的角度。']);return ok({...s,angles:s.angles.map((x,i)=>i===a.index?a.angle:x)});
  case 'add':if(s.angles.length>=3)return refuse('chain_full',['There is room for three analysers.','最多只能放三个分析器。'],['Three are enough to show every effect here.','三个已足以展示这里的所有现象。'],['Turn one of them instead.','请改为转动其中一个。']);return ok({...s,angles:[...s.angles,0]});
  case 'remove':if(s.angles.length<=1)return refuse('chain_empty',['One analyser has to stay.','至少要保留一个分析器。'],['Without it nothing is measured.','没有它就无法测量。'],['Turn it instead.','请改为转动它。']);return ok({...s,angles:s.angles.slice(0,-1)});
  case 'fire':if(s.rows.length>=60)return refuse('full',['The table is full.','表格已满。'],['Sixty runs are more than enough here.','这里六十次运行绰绰有余。'],['Undo some of them.','请撤销一些。']);return ok({...s,rows:[...s.rows,{angles:s.angles,up:fire(s.angles,ATOMS,s.seed*1000+s.rows.length)}]});
 }},
 observe:s=>({counted:s.rows.at(-1)?.up.at(-1)??0,runs:s.rows.length}),
 checks:[
  {id:'hypothesis',label:L('Predicted before measuring','测量前做了预测'),check:s=>predictedCheck(s.predictedFirst,L(`You predicted ${100*s.prediction!} %. Compare with a chain 0°, 90°, 0°.`,`你预测 ${100*s.prediction!}%，与 0°、90°、0° 的结果比较。`))},
  {id:'repeat',label:L('Same question twice, same answer','同样的问题问两次，答案相同'),check:s=>{const p=pairs(s.rows).find(x=>x.turn===0);return p?{passed:true,detail:L(`All ${p.n} atoms passed the second analyser as well.`,`全部 ${p.n} 个原子也通过了第二个分析器。`)}:{passed:false,detail:L('Put two analysers with the same angle one after the other.','把两个角度相同的分析器前后放置。')};}},
  {id:'erase',label:L('A sideways question erases the answer','侧向的提问抹去了答案'),check:s=>{const r=erased(s.rows);return r?{passed:true,detail:L(`${r.angles.join('°, ')}°: only ${r.up[2]} of ${r.up[1]} atoms still say “up”, although all of them had said so before.`,`${r.angles.join('°、')}°：${r.up[1]} 个原子中只有 ${r.up[2]} 个仍回答“上”，尽管它们之前全都这样回答过。`)}:{passed:false,detail:L('Use three analysers: an angle, 90° away from it, and the first angle again.','使用三个分析器：某个角度、与它相差 90° 的角度，再回到第一个角度。')};}},
  {id:'law',label:L('Measured the law for four angles','测出四个角度下的规律'),check:s=>{const p=pairs(s.rows).filter(x=>x.turn>0),n=new Set(p.map(x=>x.turn)).size,off=p.length?Math.max(...p.map(x=>Math.abs(x.share-law(x.turn)))):0;return n>=4?{passed:true,detail:L(`${n} angles; largest distance from cos²(θ/2): ${(100*off).toFixed(1)} percentage points, as expected from chance.`,`${n} 个角度；与 cos²(θ/2) 的最大偏差为 ${(100*off).toFixed(1)} 个百分点，属于随机波动。`)}:{passed:false,detail:L(`Measure pairs at four different angles between them, other than 0° (so far ${n}).`,`测量四种不同夹角（0° 除外），目前 ${n} 种。`)};}},
 ],
 describe(a){switch(a.type){case 'predict':return L(`Predicted ${100*a.value} %`,`预测 ${100*a.value}%`);case 'angle':return L(`Analyser ${a.index+1} at ${a.angle}°`,`分析器 ${a.index+1} 转到 ${a.angle}°`);case 'add':return L('Added an analyser','添加一个分析器');case 'remove':return L('Removed the last analyser','移除最后一个分析器');case 'fire':return L(`Sent ${ATOMS} atoms`,`发射 ${ATOMS} 个原子`);}},
};
