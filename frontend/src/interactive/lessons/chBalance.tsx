import {useState} from 'react';
import {balance,isBalanced,molarMass,tally} from '../../engines/stoichiometry';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice} from './common';
import {Note,Pick,Range,Table,isZh,no,values} from './parts';

const pretty=(f:string)=>f.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[+d]);
const SET={water:{l:['H2','O2'],r:['H2O']},propane:{l:['C3H8','O2'],r:['CO2','H2O']},iron:{l:['Fe2O3','C'],r:['Fe','CO2']},ammonia:{l:['N2','H2'],r:['NH3']}} as const;
export const propane=balance(SET.propane.l,SET.propane.r),methane=balance(['CH4','O2'],['CO2','H2O']);
const M=(f:string)=>Math.round(molarMass(f)),products=methane[2]*M('CO2')+methane[3]*M('H2O');
export const write=(l:readonly string[],r:readonly string[],k:readonly number[])=>[l,r].map((side,s)=>side.map((f,i)=>{const n=k[s?i+l.length:i];return `${n===1?'':`${n} `}${pretty(f)}`;}).join(' + ')).join(' → ');
function Explore({lang}:StageProps){
 const zh=isZh(lang),[id,setId]=useState<keyof typeof SET>('water'),[k,setK]=useState([1,1,1,1]),{l,r}=SET[id],all=[...l,...r],use=k.slice(0,all.length),t=tally(l,r,use),ok=isBalanced(l,r,use),best=balance(l,r),least=ok&&use.every((v,i)=>v===best[i]);
 return <><Visual><p style={{fontSize:'var(--fs-lg)',textAlign:'center',color:'var(--text)'}} aria-live="polite">{write(l,r,use)}</p><Table caption={zh?'两边的原子数':'Atoms on both sides'} head={[zh?'元素':'Element',zh?'左边':'Left',zh?'右边':'Right','']} rows={Object.entries(t).map(([e,[a,b]])=>[e,a,b,a===b?'✓':zh?'不相等':'not equal'])}/></Visual>
  <Controls label={zh?'系数':'Coefficients'}><Pick label={zh?'反应':'Reaction'} value={id} onChange={v=>{setId(v);setK([1,1,1,1]);}} options={[['water',zh?'生成水':'water'],['propane',zh?'丙烷燃烧':'burning propane'],['iron',zh?'炼铁':'iron from ore'],['ammonia',zh?'合成氨':'ammonia']]}/>{all.map((f,i)=><Range key={f} label={pretty(f)} value={use[i]} min={1} max={8} onChange={v=>setK(k.map((x,j)=>j===i?v:x))}/>)}
  <Note id="balance-note">{least?(zh?'已配平，而且是最小的整数。':'Balanced, with the smallest whole numbers.'):ok?(zh?'已配平，但所有系数还可以约分。':'Balanced, but all numbers can be divided by a common factor.'):(zh?'还没有配平。':'Not balanced yet.')}</Note></Controls></>;
}
function Masses({lang}:StageProps){const zh=isZh(lang);return <Visual><Table caption="CH₄ + 2 O₂ → CO₂ + 2 H₂O" head={['','CH₄','2 O₂','CO₂','2 H₂O']} rows={[[zh?'质量 (g)':'Mass (g)',M('CH4'),methane[1]*M('O2'),M('CO2'),methane[3]*M('H2O')],[zh?'原子':'Atoms','C 1, H 4','O 4','C 1, O 2','H 4, O 2']]}/></Visual>;}
const ms=[16,44,80],c1=values(ms,x=>`${x} g`),ks=[3,5,10],c2=values(ks);
export const lesson:LessonDef={id:'ch-balance',title:L('Nothing gets lost','什么都没有消失'),lead:L('Burning seems to make things vanish. An honest count of the atoms shows where they went.','燃烧看起来会让东西消失。老老实实数一遍原子，就知道它们去了哪里。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('In a closed vessel 16 g of methane, the main part of natural gas, burn with exactly the 64 g of oxygen they need. No solid is left, only carbon dioxide and water vapour.','在密闭容器里，16 g 甲烷（天然气的主要成分）与恰好所需的 64 g 氧气燃烧。没有留下固体，只有二氧化碳和水蒸气。'),
  question:{prompt:L('How much do the gases weigh afterwards?','燃烧后气体共重多少？'),choices:c1,answer:ensureChoice(String(products),c1),correct:L('80 g: 44 g of carbon dioxide and 36 g of water. All atoms are still there, in new partnerships.','80 g：44 g 二氧化碳和 36 g 水。所有原子都还在，只是换了伙伴。'),hint:L('Can an atom leave the closed vessel?','原子能离开密闭容器吗？'),
   wrong:{'16':no(['The oxygen is missing from this count.','这里漏掉了氧气。'],['It is now part of both products.','它现在是两种产物的一部分。'],['Add the masses of both starting gases.','把两种起始气体的质量加起来。']),'44':no(['That is the carbon dioxide alone.','那只是二氧化碳的质量。'],['The hydrogen of the methane has become water.','甲烷中的氢变成了水。'],['Add the 36 g of water.','再加上 36 g 水。'])}}},
 {id:'explore',kind:'explore',title:L('Balance by hand','亲手配平'),Stage:Explore,body:L('Set the numbers in front of the formulas until every element has the same count on both sides. Why is changing a formula, say H₂O to H₂O₂, not allowed?','调整化学式前面的数字，直到每种元素在两边的数目相同。为什么不能改动化学式，例如把 H₂O 改成 H₂O₂？')},
 {id:'explain',kind:'explain',title:L('Atoms and grams','原子与克数'),Stage:Masses,body:L('A formula names a substance: H₂O₂ is hydrogen peroxide, not water. So only the number of molecules may change.\n\nEach element gives one equation, and each coefficient is an unknown. Balancing means solving these linear equations in the smallest whole numbers. If the atoms agree, the masses agree too.','化学式代表一种物质：H₂O₂ 是过氧化氢，不是水。所以只能改变分子的个数。\n\n每种元素给出一个方程，每个系数是一个未知数。配平就是用最小的整数解这组线性方程。原子数相等，质量也就相等。')},
 {id:'practice',kind:'practice',title:L('Variation: a gas stove','变式：煤气灶'),body:L('Propane burns to carbon dioxide and water: C₃H₈ + ? O₂ → 3 CO₂ + 4 H₂O.','丙烷燃烧生成二氧化碳和水：C₃H₈ + ? O₂ → 3 CO₂ + 4 H₂O。'),
  question:{prompt:L('How many oxygen molecules does one propane molecule need?','一个丙烷分子需要几个氧分子？'),choices:c2,answer:ensureChoice(String(propane[1]),c2),correct:L('5. The products hold 3 · 2 + 4 · 1 = 10 oxygen atoms, and each molecule of oxygen brings two.','5 个。产物中有 3 · 2 + 4 · 1 = 10 个氧原子，而每个氧分子带来两个。'),hint:L('Count the oxygen atoms on the right.','数一数右边的氧原子。'),
   wrong:{'3':no(['That covers the carbon dioxide only.','那只够生成二氧化碳。'],['The water needs oxygen too.','水也需要氧。'],['Add the four atoms in the water.','再加上水中的四个原子。']),'10':no(['Ten is the number of atoms.','十是原子数。'],['Oxygen comes as molecules of two atoms.','氧气由双原子分子组成。'],['Divide by two.','除以二。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Masses,body:L('Atoms are neither made nor destroyed in a chemical reaction. Coefficients count molecules; formulas stay as they are.\n\nWhether a balanced reaction really happens, and how fast, is a different question.','化学反应既不产生也不消灭原子。系数表示分子个数，化学式保持不变。\n\n配平的反应是否真的会发生、有多快，则是另外的问题。')},
]};
