import {useState} from 'react';
import {ancestors,checkChronology,descendants,parents} from '../engines/chains';
import {Timeline,type TimelineSpec} from '../primitives';
import type {Localized} from '../../platform/domain/contracts';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice,fb} from './common';

/**
 * Curated teaching data. Years are the conventional invention/patent/opening years found in
 * standard histories; links are the textbook "bottleneck" narrative, a simplification.
 */
interface Ev {id:string;year:number;lane:'power'|'textiles'|'iron';label:Localized;detail:Localized}
export const LANES=[{id:'power',label:L('Steam power','蒸汽动力')},{id:'textiles',label:L('Textiles','纺织')},{id:'iron',label:L('Iron & railways','炼铁与铁路')}] as const;
export const EVENTS:Ev[]=[
 {id:'darby-coke',year:1709,lane:'iron',label:L('Coke smelting','焦炭炼铁'),detail:L('Abraham Darby smelts iron with coke instead of charcoal at Coalbrookdale, freeing iron-making from shrinking woodland.','亚伯拉罕·达比在科尔布鲁克代尔用焦炭代替木炭炼铁，使炼铁不再受森林减少的限制。')},
 {id:'newcomen',year:1712,lane:'power',label:L('Newcomen engine','纽科门蒸汽机'),detail:L('Thomas Newcomen’s atmospheric engine pumps water out of mines. It works, but wastes a lot of coal.','托马斯·纽科门的常压蒸汽机用来抽出矿井里的水。它能用，但非常耗煤。')},
 {id:'flying-shuttle',year:1733,lane:'textiles',label:L('Flying shuttle','飞梭'),detail:L('John Kay’s flying shuttle lets one weaver work faster and weave wider cloth — so looms need more yarn than spinners can supply.','约翰·凯发明的飞梭让一名织工能织得更快、更宽——于是织机需要的纱线超过了纺纱的供应。')},
 {id:'spinning-jenny',year:1764,lane:'textiles',label:L('Spinning jenny','珍妮纺纱机'),detail:L('James Hargreaves’ jenny lets one worker spin several threads at once.','詹姆斯·哈格里夫斯的珍妮机让一名工人能同时纺多根纱。')},
 {id:'water-frame',year:1769,lane:'textiles',label:L('Water frame','水力纺纱机'),detail:L('Richard Arkwright’s water-powered frame spins strong yarn and moves spinning into mills.','理查德·阿克赖特的水力纺纱机能纺出结实的纱，并把纺纱搬进了工厂。')},
 {id:'watt-condenser',year:1769,lane:'power',label:L('Separate condenser','分离式冷凝器'),detail:L('James Watt patents a separate condenser that makes steam engines far more fuel-efficient than Newcomen’s.','詹姆斯·瓦特取得分离式冷凝器专利，使蒸汽机比纽科门机省煤得多。')},
 {id:'spinning-mule',year:1779,lane:'textiles',label:L('Spinning mule','走锭纺纱机'),detail:L('Samuel Crompton combines ideas from the jenny and the water frame to spin fine, strong yarn in quantity.','塞缪尔·克朗普顿综合了珍妮机和水力纺纱机的思路，能大量纺出细而结实的纱。')},
 {id:'watt-rotary',year:1781,lane:'power',label:L('Rotary motion','旋转运动'),detail:L('Watt’s sun-and-planet gear turns the engine’s up-and-down motion into rotation, so steam can drive machinery, not just pumps.','瓦特的行星齿轮把活塞的往复运动变成旋转运动，蒸汽机从此不只能抽水，还能带动机器。')},
 {id:'puddling',year:1784,lane:'iron',label:L('Puddling','搅炼法'),detail:L('Henry Cort’s puddling process turns coke-smelted pig iron into wrought iron on a large scale.','亨利·科特的搅炼法能大规模地把焦炭炼出的生铁转化为熟铁。')},
 {id:'power-loom',year:1785,lane:'textiles',label:L('Power loom','动力织布机'),detail:L('Edmund Cartwright patents a power loom. With yarn now plentiful, weaving becomes the bottleneck to mechanise.','埃德蒙·卡特赖特取得动力织布机专利。纱线已经充足，织布成了下一个需要机械化的瓶颈。')},
 {id:'trevithick',year:1804,lane:'iron',label:L('Steam locomotive on rails','铁轨上的蒸汽机车'),detail:L('Richard Trevithick’s locomotive hauls a load on the Penydarren tramway in Wales. High-pressure steam lets him drop the condenser, so the engine is small enough to carry itself.','理查德·特里维西克的蒸汽机车在威尔士的佩尼达伦轨道上拉动货物。他改用高压蒸汽，不再需要冷凝器，机器小到能装在车上自己跑。')},
 {id:'rocket',year:1829,lane:'iron',label:L('Stephensons’ Rocket','斯蒂芬森的“火箭号”'),detail:L('The Stephensons’ Rocket wins the Rainhill Trials, held to choose locomotives for a new railway.','斯蒂芬森父子的“火箭号”赢得了雨山机车比赛，这场比赛是为一条新铁路挑选机车。')},
 {id:'liverpool-manchester',year:1830,lane:'iron',label:L('Liverpool & Manchester Railway','利物浦—曼彻斯特铁路'),detail:L('The first intercity railway worked by steam locomotives opens, linking the port to the cotton mills.','第一条由蒸汽机车运营的城际铁路通车，把港口和棉纺厂连接起来。')},
];
export const LINKS=[
 {from:'newcomen',to:'watt-condenser',label:L('made more efficient','提高效率')},
 {from:'watt-condenser',to:'watt-rotary',label:L('adapted to turn machines','改造为带动机器')},
 {from:'watt-condenser',to:'trevithick',label:L('high pressure, no condenser','改用高压，去掉冷凝器')},
 {from:'flying-shuttle',to:'spinning-jenny',label:L('yarn shortage','纱线短缺'),need:'yarn'},
 {from:'flying-shuttle',to:'water-frame',label:L('yarn shortage','纱线短缺'),need:'yarn'},
 {from:'spinning-jenny',to:'spinning-mule',label:L('combined','结合')},
 {from:'water-frame',to:'spinning-mule',label:L('combined','结合')},
 {from:'spinning-mule',to:'power-loom',label:L('plentiful yarn: weaving lags','纱线充足，织布跟不上'),need:'weaving'},
 {from:'darby-coke',to:'puddling',label:L('cheap pig iron','廉价生铁')},
 {from:'puddling',to:'liverpool-manchester',label:L('wrought-iron rails','熟铁轨道')},
 {from:'trevithick',to:'rocket',label:L('locomotive design','机车设计')},
 {from:'rocket',to:'liverpool-manchester',label:L('chosen at Rainhill','雨山比赛中选')},
] as const;
checkChronology(EVENTS,LINKS);

export function timelineSpec(lang:StageProps['lang'],selected:string|null,highlight:string[]):TimelineSpec{
 return {range:[1700,1835],lanes:LANES.map(l=>({id:l.id,label:l.label[lang]})),events:EVENTS.map(e=>({id:e.id,year:e.year,lane:e.lane,label:e.label[lang]})),
  links:LINKS.map(l=>({from:l.from,to:l.to,label:l.label[lang]})),selected,highlight};
}
const byId=new Map(EVENTS.map(e=>[e.id,e]));
export const chainOf=(id:string)=>[id,...ancestors(LINKS,id),...descendants(LINKS,id)];

function ExploreStage({lang}:StageProps){
 const zh=lang==='zh-CN',[sel,setSel]=useState<string>('flying-shuttle'),e=byId.get(sel)!,up=ancestors(LINKS,sel),down=descendants(LINKS,sel);
 const names=(ids:string[])=>ids.sort((a,b)=>byId.get(a)!.year-byId.get(b)!.year).map(i=>byId.get(i)!.label[lang]).join(zh?'、':', ')||(zh?'无':'none');
 return <><Visual><Timeline spec={timelineSpec(lang,sel,chainOf(sel))} label={zh?'工业革命时间线':'Industrial Revolution timeline'} onSelect={setSel} summary={zh?`选中：${e.label[lang]}（${e.year}）。上游 ${up.length} 项，下游 ${down.length} 项。`:`Selected: ${e.label[lang]} (${e.year}). ${up.length} upstream, ${down.length} downstream.`}/></Visual>
  <Controls label={zh?'事件详情':'Event details'}><p className="lp-detail" data-testid="timeline-detail"><b>{e.year} · {e.label[lang]}</b></p><p className="lp-detail">{e.detail[lang]}</p>
   <p className="lp-detail"><b>{zh?'依赖于：':'Built on: '}</b>{names(up)}</p><p className="lp-detail"><b>{zh?'促成了：':'Led to: '}</b>{names(down)}</p></Controls></>;
}
function ChainsStage({lang}:StageProps){
 const zh=lang==='zh-CN';
 return <><Visual><Timeline spec={timelineSpec(lang,null,chainOf('spinning-mule'))} label={zh?'纺织链条':'The textile chain'} summary={zh?'高亮：从飞梭到动力织布机的纺织链条。':'Highlighted: the textile chain from the flying shuttle to the power loom.'}/></Visual>
  <Controls label={zh?'三条链':'Three chains'}><ul className="lp-detail"><li>{zh?'纺织：织得快 → 缺纱 → 纺纱机 → 纱多 → 动力织布机':'Textiles: faster weaving → yarn shortage → spinning machines → plentiful yarn → power loom'}</li><li>{zh?'动力：抽水 → 更省煤 → 旋转运动 → 机车':'Power: pumping → fuel efficiency → rotary motion → locomotives'}</li><li>{zh?'钢铁：焦炭 → 熟铁 → 铁轨 → 铁路':'Iron: coke → wrought iron → rails → railways'}</li></ul></Controls></>;
}
function StaticStage({lang}:StageProps){return <Visual><Timeline spec={timelineSpec(lang,null,[])} label={lang==='zh-CN'?'工业革命时间线':'Industrial Revolution timeline'} summary={lang==='zh-CN'?`${EVENTS.length} 项发明，1709–1830 年。`:`${EVENTS.length} developments, 1709–1830.`}/></Visual>;}

const needChoices=[choice('yarn','Yarn','纱线'),choice('coal','Coal','煤'),choice('iron','Iron','铁'),choice('weaving','Weavers','织工')];
const shuttleNeed=LINKS.find(l=>l.from==='flying-shuttle'&&'need' in l) as {need:string}|undefined;
const both=EVENTS.find(e=>{const p=parents(LINKS,e.id);return p.includes('spinning-jenny')&&p.includes('water-frame');})!.id;
const combineChoices=[choice('spinning-mule','Spinning mule','走锭纺纱机'),choice('power-loom','Power loom','动力织布机'),choice('flying-shuttle','Flying shuttle','飞梭'),choice('watt-rotary','Watt’s rotary motion','瓦特的旋转运动')];

export const lesson:LessonDef={
 id:'industrial-revolution-timeline',
 title:L('Technology chains of the Industrial Revolution','工业革命中的技术链条'),
 lead:L('One invention creates a bottleneck; the next one removes it. Follow three chains across 120 years.','一项发明制造了瓶颈，下一项发明又打破它。沿着三条链条走过 120 年。'),
 note:L('A simplified teaching model built from widely cited dates; historians also stress markets, coal, labour and institutions. Not yet reviewed by a historian.','这是基于常见年份的简化教学模型；历史学家同样强调市场、煤炭、劳动力和制度等因素。内容尚未经历史学者审核。'),
 steps:[
  {id:'predict-shuttle',kind:'predict',title:L('Predict','先预测'),Stage:StaticStage,
   body:L('In 1733 John Kay’s flying shuttle let weavers work much faster.','1733 年，约翰·凯的飞梭让织工的速度大大提高。'),
   question:{prompt:L('What did weavers then run short of?','织工接下来会缺什么？'),choices:needChoices,answer:ensureChoice(shuttleNeed?.need??'',needChoices),
    correct:L('Faster weaving consumed yarn faster than hand spinners could make it. That shortage is the pressure behind the spinning machines that followed.','织得更快，消耗纱线就更快，手工纺纱跟不上。正是这种短缺，催生了后来的纺纱机。'),
    hint:L('What does a loom consume?','织机消耗的是什么？'),
    wrong:{coal:fb(L('Looms of the 1730s were not steam-driven.','18 世纪 30 年代的织机并不靠蒸汽驱动。'),L('The flying shuttle was worked by hand; it changed how fast cloth was woven, not the fuel.','飞梭靠手工操作；它改变的是织布速度，而不是燃料。'),L('Think about the input to weaving.','想想织布的原料是什么。')),
     iron:fb(L('Iron was not the weaver’s input.','铁不是织工的原料。'),L('The shuttle sped up weaving, which consumes yarn.','飞梭加快的是织布，而织布消耗的是纱线。'),L('Follow the textile lane on the timeline.','沿着时间线上的纺织那一行看。')),
     weaving:fb(L('Weaving was what got faster.','变快的正是织布。'),L('The shortage appeared upstream, in spinning.','短缺出现在上游的纺纱环节。'),L('What comes before weaving?','织布之前是哪一步？'))}}},
  {id:'explore',kind:'explore',title:L('Follow a chain','沿着链条走'),Stage:ExploreStage,
   body:L('Select any development (click, or Tab then Enter). Its upstream causes and downstream consequences light up, and the arrows say why each step followed.','选择任意一项发明（点击，或按 Tab 再按回车）。它的上游原因和下游影响会被高亮，箭头上写着每一步为什么会发生。')},
  {id:'explain',kind:'explain',title:L('Bottlenecks move','瓶颈在移动'),Stage:ChainsStage,
   body:L('Mechanising one step makes the neighbouring step the slowest. In textiles the bottleneck moved from weaving to spinning and back to weaving.\n\nThe chains also connect: steam engines became small enough for locomotives once high pressure replaced the condenser, and cheaper wrought iron into rails.','把某一步机械化后，相邻的那一步就成了最慢的。在纺织业，瓶颈从织布移到纺纱，又回到织布。\n\n这些链条彼此相连：蒸汽机改用高压、去掉冷凝器后，小到可以装上机车；更便宜的熟铁变成了铁轨。')},
  {id:'practice-combine',kind:'practice',title:L('Variation: two parents','变式：两个来源'),Stage:StaticStage,
   body:L('Some inventions combine earlier ones.','有些发明是把早先的发明结合起来。'),
   question:{prompt:L('Which development built on both the spinning jenny and the water frame?','哪一项发明同时建立在珍妮纺纱机和水力纺纱机之上？'),choices:combineChoices,answer:ensureChoice(both,combineChoices),
    correct:L('Crompton’s mule (1779) combined the jenny’s moving carriage with the water frame’s rollers — hence the name “mule”, a hybrid.','克朗普顿的走锭纺纱机（1779）把珍妮机的移动车架和水力纺纱机的罗拉结合在一起——“mule”（骡子）这个名字就是指“杂交”。'),
    hint:L('Look for an event with two arrows coming in.','找一个有两条箭头指向它的事件。'),
    wrong:{'power-loom':fb(L('The power loom came after the mule.','动力织布机出现在走锭纺纱机之后。'),L('It responded to plentiful yarn; it did not combine the two spinning machines.','它是对纱线充足的回应，并没有结合那两种纺纱机。'),L('Find the step just before it.','找它前面的那一步。')),
     'flying-shuttle':fb(L('The shuttle came first.','飞梭出现得最早。'),L('It is upstream of both spinning machines, not built on them.','它是两种纺纱机的上游，而不是建立在它们之上。'),L('Check the years.','核对一下年份。')),
     'watt-rotary':fb(L('That belongs to the power chain.','那属于动力链条。'),L('Rotary motion came from Watt’s engine work, not from spinning machines.','旋转运动来自瓦特对蒸汽机的改进，而不是纺纱机。'),L('Stay in the textile lane.','留在纺织那一行。'))}}},
  {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:ChainsStage,
   body:L('Inventions answered bottlenecks created by earlier inventions. Following the links shows why they came in the order they did.','发明是在回应早先发明制造的瓶颈。顺着这些链接，就能看出它们为什么按这样的顺序出现。')},
 ],
};
