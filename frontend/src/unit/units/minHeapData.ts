import {heapTrace} from '../../cs/algorithms/heap';
import type {AlgorithmTrace,HeapState,TraceStep} from '../../cs/core/contracts';
import type {Language} from '../../stores/languageStore';
import type {Choice,FaqEntry,Scalar,Unit,UnitQuestion} from '../contract';

/** “Min heap”: texts and questions. Every answer comes from the existing heap engine. */
const L=(en:string,zh:string)=>({en,'zh-CN':zh});
export const START=[9,4,7,1,3,6,2];
export const build=(values:readonly number[]):AlgorithmTrace=>heapTrace({kind:'heap',values:[...values]});
export const swaps=(t:AlgorithmTrace)=>t.steps.filter(s=>s.event.operation==='array_swap').length;
export const heapOf=(s:TraceStep)=>s.state as HeapState;
const first=build(START),list=(v:readonly number[])=>v.join(', ');
const pick=(value:string,options:string[]):[Choice[],string]=>{const i=options.indexOf(value);if(i<0)throw Error(`The engine says ${value}`);return [options.map((o,k)=>({id:`c${k}`,label:L(o,o)})),`c${i}`];};

/** What the current moment is doing, in words, from the engine's own event. */
export function explainMoment(s:TraceStep,lang:Language):string{
 const h=heapOf(s),v=(i:number)=>h.items[i]?.value,e=s.event,say=(en:string,zh:string)=>lang==='zh-CN'?zh:en;
 switch(e.operation){
  case 'initialize':return say('The numbers go into the tree row by row, in the order of the list.','数字按列表的顺序，一层一层放进树里。');
  case 'heapify':return say(`Look at ${v(e.index)} and the two numbers below it.`,`看 ${v(e.index)} 和它下面的两个数。`);
  case 'compare':{
   if(s.sourceLine===8)return e.result?say(`${v(h.active[0])} is already the smallest here, so it stays.`,`${v(h.active[0])} 在这里已经最小，不用动。`):say(`${v(h.active[1])} is smaller than ${v(h.active[0])}, so they will swap.`,`${v(h.active[1])} 比 ${v(h.active[0])} 小，它们要交换。`);
   if(h.active.length<2)return say('There is no number in this place below.','下面这个位置没有数。');
   const [a,b]=h.active;return e.result?say(`${v(b)} is smaller than ${v(a)}, so ${v(b)} is the smallest so far.`,`${v(b)} 比 ${v(a)} 小，目前最小的是 ${v(b)}。`):say(`${v(b)} is not smaller than ${v(a)}, so nothing changes.`,`${v(b)} 不比 ${v(a)} 小，不用改。`);}
  case 'array_swap':return say(`${v(e.left)} moves up and ${v(e.right)} moves down.`,`${v(e.left)} 换到上面，${v(e.right)} 换到下面。`);
  case 'variable_assign':return e.target==='root'?say(`Keep following ${v(Number(e.after))} downwards.`,`继续往下看 ${v(Number(e.after))}。`):say(`The smallest so far is ${v(Number(e.after))}.`,`目前最小的是 ${v(Number(e.after))}。`);
  default:return say(`Done. The smallest number, ${v(0)}, is on top.`,`整理好了，最小的数 ${v(0)} 在最上面。`);
 }
}
/** The values this step shares with the tutor. */
export function facts(t:AlgorithmTrace,frame:number):Record<string,Scalar>{const s=t.steps[frame];return {moment:frame+1,moments:t.steps.length,top:heapOf(s).items[0]?.value??0,swaps:swaps(t),count:heapOf(s).items.length};}

const sorted=first.result.every((v,i)=>!i||first.result[i-1]<=v);
const [topChoices,topAnswer]=pick(String(first.result[0]),[String(START[0]),'1','4']);
const [pairChoices,pairAnswer]=pick(String(build([7,6,2]).result[0]),['6','2','7']);
const eight=build([8,7,6,5,4,3,2,1]),begin=eight.steps.find(s=>s.event.operation==='heapify')!.event as {index:number};
const [startChoices,startAnswer]=pick(String(begin.index),['0','3','7']);
export const NEW=[5,2,8,1],[newChoices,newAnswer]=pick(list(build(NEW).result),['1, 2, 5, 8','1, 2, 8, 5','1, 5, 8, 2']);
const why=(e:string,z:string,ne:string,nz:string)=>({why:L(e,z),next:L(ne,nz)});
const predict:UnitQuestion[]=[
 {id:'which-top',prompt:L('We tidy these numbers so that every number is no larger than the two below it. Which one ends up on top?','把这些数整理一下，让每个数都不大于它下面的两个数。最后哪个数会在最上面？'),choices:topChoices,answer:topAnswer,correct:L('The smallest number has nothing above it.','最小的数上面不会再有别的数。'),wrong:{}},
 {id:'fully-sorted',prompt:L('After tidying, is the whole list in order from small to large?','整理好以后，整个列表是从小到大排好的吗？'),choices:[{id:'yes',label:L('Yes, fully in order','是，全部排好了')},{id:'no',label:L('No, only the top is certain','不是，只能确定最上面的数最小')}],answer:sorted?'yes':'no',correct:L('A heap promises less than sorting does.','堆保证的比排序少。'),wrong:{}},
];
const practice:UnitQuestion[]=[
 {id:'which-child',level:1,prompt:L('7 is on top, with 6 and 2 below it. Which number moves up?','7 在上面，下面是 6 和 2。哪个数会换到上面？'),choices:pairChoices,answer:pairAnswer,correct:L('2 is the smaller of the two, so after the swap it is no larger than either 7 or 6.','2 是下面较小的那个，换上去以后，它不大于 7，也不大于 6。'),
  wrong:{c0:why('With 6 on top, 2 would still be below it, and 2 is smaller.','6 换上去以后，下面还有更小的 2。','Compare the two lower numbers first.','先比较下面的两个数。'),c2:why('7 is larger than both numbers below it.','7 比下面两个数都大，不能留在上面。','Look for a smaller number below.','在下面找一个更小的数。')},
  hints:[L('The number on top must not be larger than either one below.','上面的数不能大于下面任何一个。'),L('Compare 6 and 2. Move the smaller one up.','比较 6 和 2，把较小的换上去。')],solution:L('6 > 2, so 2 is the smaller one. 2 and 7 swap.','6 > 2，较小的是 2，所以 2 和 7 交换。')},
 {id:'where-begin',level:2,prompt:L('A list has 8 numbers, in places 0 to 7. From which place does the tidying start?','一个列表有 8 个数，位置是 0 到 7。整理从哪个位置开始？'),choices:startChoices,answer:startAnswer,correct:L('Place 3 is the last one that has a number below it.','位置 3 是最后一个下面还有数的位置。'),
  wrong:{c0:why('Place 0 is where the tidying ends.','位置 0 是最后才整理的。','Start from the bottom and work upwards.','从下往上想：先整理哪里？'),c2:why('Place 7 has nothing below it, so there is nothing to compare.','位置 7 下面没有数，不用比较。','Find the last place that has a number below.','找到最后一个下面还有数的位置。')},
  hints:[L('Places without numbers below them need no work.','下面没有数的位置不用整理。'),L('Below place i are places 2i + 1 and 2i + 2. Which is the last i with 2i + 1 ≤ 7?','位置 i 的下面是 2i + 1 和 2i + 2。满足 2i + 1 ≤ 7 的最后一个 i 是几？')],solution:L('2 × 3 + 1 = 7 still exists; 2 × 4 + 1 = 9 does not. So it starts at place 3.','2 × 3 + 1 = 7，还在列表里；2 × 4 + 1 = 9 已经超出。所以从位置 3 开始。')},
];
const TAKE=[2,3,8,7,5],third=pick('3',['3','2','5']);if(!build(TAKE).result.every((v,i)=>v===TAKE[i])||[...TAKE].sort((a,b)=>a-b)[1]!==3)throw Error('take');
practice.push({id:'second-smallest',level:3,prompt:L('In any min heap with different numbers, where can the second smallest number be?','数都不相同的最小堆里，第二小的数可能在哪里？'),choices:[{id:'below',label:L('Directly below the top','紧挨着最上面的数，在它下面')},{id:'last',label:L('Always in the last place','总在最后一个位置')},{id:'any',label:L('Anywhere at all','任何位置都可能')}],answer:'below',correct:L(`Only the smallest number may be above it, and that one is on top. For example, in ${list(TAKE)} it is ${third[0].find(c=>c.id===third[1])!.label.en}, right below 2.`,`它上面只能有比它更小的数，也就是最小的那个，而最小的在最上面。例如 ${list(TAKE)} 里，它是 ${third[0].find(c=>c.id===third[1])!.label.en}，就在 2 的下面。`),
 wrong:{last:why('The last place has several numbers above it, and they must all be smaller.','最后的位置上面有好几个数，它们都得更小。','Ask how many numbers may be above the second smallest.','想一想：第二小的数上面最多能有几个数？'),any:why('Deep places have at least two numbers above them. Both would have to be smaller.','靠下的位置上面至少有两个数，它们都得更小。','Ask how many numbers are smaller than the second smallest.','想一想：比第二小的数还小的有几个？')},
 hints:[L('Every number above it must be smaller.','它上面的每个数都要比它小。'),L('Only one number is smaller than the second smallest.','比第二小的数还小的，只有一个。')],solution:L('Only the smallest number is smaller, and it is on top. So nothing else can stand between them.','只有最小的数比它小，而最小的在最上面，所以它们中间不能再有别的数。')});
const posttest:UnitQuestion[]=[
 {id:'new-list',prompt:L(`Tidy ${list(NEW)} the same way. What is the list afterwards?`,`用同样的办法整理 ${list(NEW)}，结果是什么？`),choices:newChoices,answer:newAnswer,correct:L('1 moves up twice, and 5 moves down twice.','1 往上换了两次，5 往下换了两次。'),wrong:{c0:why('That is fully sorted. A heap does not have to be.','这是完全排好序的，堆不一定这样。','Follow the swaps one at a time.','一次一次地跟着交换。'),c2:why('5 still has the smaller 2 below it.','5 的下面还有更小的 2。','Keep moving 5 down until nothing below is smaller.','继续把 5 往下换，直到下面没有更小的。')}},
];
const f=(id:string,step:string,question:[string,string],answer:[string,string],en:string[],zh:string[],misconception=false):FaqEntry=>({id,step,question:L(...question),answer:L(...answer),variants:{en,'zh-CN':zh},misconception});
export const faq:FaqEntry[]=[
 f('what-is-heap','intro',['What is a min heap?','什么是最小堆？'],['A way to arrange numbers as a tree in which no number is larger than the ones below it. The smallest is always on top.','把数摆成一棵树，每个数都不大于它下面的数，所以最小的数总在最上面。'],['what does heap mean','explain min heap simply','what is a heap in plain words','i do not get what a heap is'],['最小堆是什么意思','堆到底是什么东西','最小堆怎么理解','用简单的话讲讲堆','堆是啥']),
 f('why-useful','intro',['What is a heap good for?','堆有什么用？'],['It gives you the smallest item at once, for example the most urgent job in a queue.','可以马上拿到最小的那个，例如排队时最紧急的一项。'],['where are heaps used','why do we need this','when would I use a heap','real world example of a heap'],['堆在哪里会用到','为什么要学堆','堆有什么实际例子','学这个能干什么','什么时候该用堆']),
 f('heap-vs-sort','predict',['Is a heap the same as a sorted list?','堆和排好序的列表一样吗？'],['No. Only the top is certain. Left and right below it can be in any order.','不一样。只能确定最上面的数最小，下面左右两边谁大谁小都可以。'],['is the heap sorted','why is the result not in order','why is the list still out of order','does a heap put everything in order'],['为什么结果没有排好序','堆是不是已经排序了','堆里的数为什么不是从小到大','整理完怎么还是乱的','堆等于排序吗'],true),
 f('why-smaller-child','visualize',['Why swap with the smaller of the two?','为什么要和较小的那个交换？'],['The number that moves up must not be larger than either one below. Only the smaller one fits.','换上去的数不能大于下面任何一个，只有较小的那个符合。'],['why not swap with the other child','why choose the smaller child','why compare the two lower numbers first','why move the smallest one up'],['为什么不和另一个孩子交换','为什么选小的孩子','为什么要选两个里面小的','换大的那个可以吗','为什么先比较下面两个数']),
 f('why-backwards','visualize',['Why does it start near the end?','为什么从后面开始？'],['The last places have nothing below them. Working upwards means everything below is already tidy.','最后几个位置下面没有数。从后往前做，轮到每个数时，它下面都已经整理好了。'],['why go from right to left','why not start at the top','why begin in the middle of the list','why does it go backwards'],['为什么从右往左','为什么不从最上面开始','为什么不从第一个数开始','为什么倒着整理','起点为什么在中间']),
 f('list-and-tree','visualize',['How do the list and the tree match?','列表和树是怎么对应的？'],['Below place i are places 2i + 1 and 2i + 2. They are the same numbers drawn in two ways.','位置 i 的下面是位置 2i + 1 和 2i + 2。它们是同一组数的两种画法。'],['how to find the children of an index','what do the index numbers mean','how is a list the same as a tree','what does 2i + 1 mean'],['怎么找到下面的两个数','位置编号是什么意思','数组怎么变成树','2i + 1 是什么意思','上面和下面的数在列表哪里']),
 f('how-many-swaps','explore',['How many swaps did my list need?','我的列表交换了几次？'],['With these {count} numbers it took {swaps} swaps.','现在这 {count} 个数，一共交换了 {swaps} 次。'],['number of swaps','count the swaps for my input','how many times did numbers swap','swap count for my numbers'],['一共交换多少次','我输入的数换了几次','我的数要交换几次','交换次数是多少','总共换了几回']),
 f('equal-numbers','explore',['What if two numbers are equal?','有两个数一样大怎么办？'],['They stay where they are. “Not larger” is enough.','不用交换，“不大于”就可以。'],['are duplicates allowed','what happens with the same value twice','can I use the same number twice','what about repeated values'],['可以有重复的数吗','两个相同的数会交换吗','数字重复了怎么办','一样大的两个数要不要换','可以输入相同的数字吗']),
 f('how-fast','explain',['Is building a heap fast?','建堆快吗？'],['Yes. Most numbers sit near the bottom and move very little, so the work grows only in step with the number of items.','快。大多数数在靠下的位置，几乎不用移动，所以工作量只和数的个数成正比。'],['what is the time complexity','how long does it take','is it faster than sorting','how much work is it for a long list'],['时间复杂度是多少','需要多长时间','建堆比排序快吗','数很多的时候会不会很慢','效率怎么样']),
 f('what-to-return','code',['What should my code give back?','我的代码要返回什么？'],['The same list after tidying. Any order that is a correct heap counts for this check.','返回整理好的同一个列表。只要是正确的堆，这里都算对。'],['what does solve return','what is the expected output','what should solve give back','why is my output rejected'],['solve 要返回什么','期望的输出是什么','函数最后要返回什么','输出的格式是什么','代码应该输出什么']),
];
const ask=(en:string,zh:string,id:string)=>({text:L(en,zh),faq:id}),now={text:L('What just happened?','刚才发生了什么？'),state:true};
const none={facts:[] as string[]};
export const heapUnit:Unit={
 version:1,id:'min-heap',subject:'cs',topic:'data-structures',title:L('Min heap','最小堆'),oneLiner:L('Arrange numbers so that the smallest is always ready to take.','学会摆放一组数，随时能拿到最小的那个。'),level:'core',minutes:15,path:'algorithm',
 goals:[L('Say what a min heap promises, and what it does not','说清楚最小堆保证什么、不保证什么'),L('Follow each comparison and swap','看懂每一次比较和交换'),L('Write it yourself in Python','自己用 Python 写出来')],
 steps:[
  {id:'intro',kind:'intro',title:L('The smallest one is always on top','最小的总在最上面'),body:[L('Imagine a queue where the most urgent job must come first. A min heap keeps it on top, without sorting everything.','想象一个队伍，最紧急的事要先处理。最小堆不用把所有事都排好序，就能让最紧急的一直在最上面。')],widgets:[{widget:'heap-picture',source:'min-heap'}],aiContext:{...none,suggestions:[ask('What is a min heap?','什么是最小堆？','what-is-heap'),ask('What is it good for?','它有什么用？','why-useful')]}},
  {id:'predict',kind:'predict',title:L('Take a guess','先猜猜看'),widgets:[{widget:'number-row',source:'min-heap'}],questions:predict,gate:{needs:'answer',fastTrack:true,remedy:'visualize'},aiContext:{...none,suggestions:[ask('Is a heap the same as a sorted list?','堆和排好序的列表一样吗？','heap-vs-sort'),ask('What is a min heap?','什么是最小堆？','what-is-heap')]}},
  {id:'visualize',kind:'visualize',title:L('Watch the numbers find their places','看数字找到自己的位置'),body:[L('Press play. Each time, the smaller of the two lower numbers may move up.','点播放。每一次，下面较小的那个数可能会换上去。')],widgets:[{widget:'heap-player',source:'min-heap'}],gate:{needs:'interaction'},aiContext:{facts:['moment','moments','top'],suggestions:[now,ask('Why swap with the smaller one?','为什么要和较小的交换？','why-smaller-child'),ask('Why does it start near the end?','为什么从后面开始？','why-backwards')]}},
  {id:'explore',kind:'explore',title:L('Make it need no swaps','让它一次都不用交换'),body:[L('Change the numbers until the list is already a heap.','改一改这些数，让列表本来就是一个堆。')],widgets:[{widget:'heap-input',source:'min-heap'}],gate:{needs:'interaction'},aiContext:{facts:['count','swaps','top'],suggestions:[ask('How many swaps did my list need?','我的列表交换了几次？','how-many-swaps'),ask('What if two numbers are equal?','两个数一样大怎么办？','equal-numbers')]}},
  {id:'explain',kind:'explain',title:L('One promise, kept everywhere','到处都守住同一个约定'),body:[L('Every number is no larger than the two below it. If that holds everywhere, nothing can be smaller than the one on top.','每个数都不大于它下面的两个数。只要处处如此，就不会有比最上面更小的数。'),L('The two sides are never compared with each other. That is why the list is not fully in order, and why this is quicker than sorting.','左右两边从来不互相比较。所以列表没有完全排好，也所以它比排序更省事。')],widgets:[{widget:'heap-picture',source:'min-heap'}],aiContext:{...none,suggestions:[ask('Is building a heap fast?','建堆快吗？','how-fast'),ask('How do the list and the tree match?','列表和树怎么对应？','list-and-tree')]}},
  {id:'practice',kind:'practice',title:L('Your turn','轮到你了'),widgets:[],questions:practice,gate:{needs:'answer',remedy:'visualize'},aiContext:{...none,suggestions:[ask('Why swap with the smaller one?','为什么要和较小的交换？','why-smaller-child'),ask('How do the list and the tree match?','列表和树怎么对应？','list-and-tree')]}},
  {id:'code',kind:'code',title:L('Write it in Python','用 Python 写出来'),body:[L('Finish solve so that it returns the tidied list. This step is optional.','补全 solve，让它返回整理好的列表。这一步可以跳过。')],widgets:[{widget:'python-editor',source:'min-heap'}],aiContext:{...none,suggestions:[ask('What should my code give back?','我的代码要返回什么？','what-to-return'),ask('Why does it start near the end?','为什么从后面开始？','why-backwards')]}},
  {id:'posttest',kind:'posttest',title:L('Check yourself with a new list','换一组数，再考考自己'),widgets:[{widget:'number-row',source:'min-heap'}],questions:posttest,gate:{needs:'answer'},aiContext:{...none,suggestions:[ask('Is a heap the same as a sorted list?','堆和排好序的列表一样吗？','heap-vs-sort'),ask('Why swap with the smaller of the two?','为什么要和较小的那个交换？','why-smaller-child')]}},
  {id:'recap',kind:'recap',title:L('Three things to keep','记住这三点'),body:[L('The smallest number is always on top.','最小的数总在最上面。'),L('Swap with the smaller of the two below.','和下面较小的那个交换。'),L('Work from the back to the front.','从后往前整理。')],widgets:[],aiContext:{...none,suggestions:[ask('What is it good for?','它有什么用？','why-useful'),ask('Is building a heap fast?','建堆快吗？','how-fast')]}},
 ],
 faq,limits:L('The animation shows the built-in method on up to 15 whole numbers. Your own Python is only checked against the examples shown.','动画演示的是内置的做法，最多 15 个整数。你写的 Python 只和页面上的例子比对。'),
 resources:[{title:L('Topic page: data structures','专题页：数据结构'),href:'/catalog/cs/data-structures',kind:'reading'}],origin:'curated',verified:true,contentReview:'pending',
};
