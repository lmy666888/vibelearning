import {useMemo,useState} from 'react';
import {carrierIfHealthy,punnett,share,type Genotype} from '../../engines/genetics';
import {createRng,integer} from '../../engines/random';
import {PunnettSquare} from './genesView';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,ensureChoice} from './common';
import {Note,Pick,Table,closest,isZh,no,values} from './parts';

const G:[Genotype,string][]=[['AA','AA'],['Aa','Aa'],['aa','aa']],affected=100*share('Aa','Aa','aa'),carrier=100*carrierIfHealthy();
/** Children drawn from the four equally likely squares. */
export const family=(m:Genotype,f:Genotype,n:number,seed:number):Genotype[]=>{const g=createRng(seed),q=punnett(m,f);return Array.from({length:n},()=>q[integer(g,4)]);};
function Explore({lang}:StageProps){
 const zh=isZh(lang),[m,setM]=useState<Genotype>('Aa'),[f,setF]=useState<Genotype>('Aa'),[seed,setSeed]=useState(1),kids=useMemo(()=>family(m,f,400,seed),[m,f,seed]),four=kids.slice(0,4),ill=kids.filter(k=>k==='aa').length;
 return <><Visual><PunnettSquare lang={lang} mother={m} father={f}/><Table caption={zh?'抽出的孩子':'Children drawn'} head={['',zh?'患病 (aa)':'affected (aa)',zh?'携带者 (Aa)':'carriers (Aa)',zh?'无此基因 (AA)':'without it (AA)']} rows={([[zh?'一个四孩家庭':'one family of four',four],[zh?'400 个孩子':'400 children',kids]] as const).map(([n,k])=>[n,...(['aa','Aa','AA'] as const).map(x=>k.filter(y=>y===x).length)])}/></Visual>
  <Controls label={zh?'父母':'Parents'}><Pick label={zh?'母亲':'Mother'} value={m} onChange={setM} options={G}/><Pick label={zh?'父亲':'Father'} value={f} onChange={setF} options={G}/><button onClick={()=>setSeed(seed+1)}>{zh?'抽新的家庭':'Draw new families'}</button><Note id="family-note">{zh?`400 个孩子中患病的占 ${(ill/4).toFixed(1)}%，理论值为 ${100*share(m,f,'aa')}%。`:`${(ill/4).toFixed(1)} % of 400 children are affected; expected ${100*share(m,f,'aa')} %.`}</Note></Controls></>;
}
function Square({lang}:StageProps){return <Visual><PunnettSquare lang={lang} mother="Aa" father="Aa"/></Visual>;}
const xs=[0,25,100],c1=values(xs,x=>`${x} %`),ys=[25,50,67],c2=values(ys,x=>`${x} %`);
export const lesson:LessonDef={id:'ge-punnett',title:L('Chance has no memory','运气没有记忆'),lead:L('Two healthy parents, a hidden gene, and what the first children say about the next.','健康的父母、隐藏的基因，以及前几个孩子能否预示下一个。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('A condition appears only in people with two copies of the variant a. Both parents are healthy carriers, Aa. Their first three children are healthy.','某种病只在带有两份变异 a 的人身上出现。父母都是健康的携带者 Aa，前三个孩子都健康。'),
  question:{prompt:L('How likely is it that the fourth child is affected?','第四个孩子患病的可能性有多大？'),choices:c1,answer:ensureChoice(closest(affected,xs),c1),correct:L('25 %, the same as for every other child. Each child is a new draw.','25%，与其他每个孩子一样。每个孩子都是一次新的抽取。'),hint:L('Do the parents’ genes change after three children?','生了三个孩子后，父母的基因会改变吗？'),
   wrong:{'0':no(['Healthy children do not protect the next one.','健康的哥哥姐姐并不能保护下一个孩子。'],['Both parents still carry a.','父母双方仍然携带 a。'],['Draw some families in the next step.','到下一步抽几个家庭看看。']),'100':no(['“One in four” is not a turn in a queue.','“四分之一”不是轮流排队。'],['Each child is drawn anew.','每个孩子都重新抽取。'],['Draw some families in the next step.','到下一步抽几个家庭看看。'])}}},
 {id:'explore',kind:'explore',title:L('Draw families','抽取家庭'),Stage:Explore,body:L('Draw several families of four. How often is exactly one child affected? Compare with the share among 400 children. Then change the parents.','多抽几个四孩家庭，恰好一个孩子患病的情况有多常见？再与 400 个孩子中的比例比较。然后改变父母的基因型。')},
 {id:'explain',kind:'explain',title:L('Four equal squares','四个相等的方格'),Stage:Square,body:L('Everyone has two copies of each gene and passes on one of them at random. Mother’s choice and father’s choice are independent, so the four combinations are equally likely: this is the Punnett square.\n\nFor two carriers one square in four is aa. The dominant copy A hides a, so three in four children look the same although their genes differ.','每个人的每个基因都有两份，随机传下其中一份。母亲和父亲传下哪一份互不影响，所以四种组合机会相等，这就是庞氏方格。\n\n两个携带者的四个方格中有一个是 aa。显性的 A 遮住了 a，所以四分之三的孩子看起来一样，基因却不同。')},
 {id:'practice',kind:'practice',title:L('Variation: a healthy sister','变式：健康的姐姐'),body:L('In the same family one child is affected. The sister is an adult and healthy. She wonders whether she carries the variant.','同一家庭中有一个孩子患病。姐姐已成年，而且健康。她想知道自己是否携带这个变异。'),
  question:{prompt:L('How likely is it that she is a carrier?','她是携带者的可能性有多大？'),choices:c2,answer:ensureChoice(closest(carrier,ys),c2),correct:L('67 %. She cannot be aa, so three squares remain, and two of them are Aa.','67%。她不可能是 aa，所以剩下三个方格，其中两个是 Aa。'),hint:L('Which square can you cross out because she is healthy?','因为她健康，可以划掉哪个方格？'),
   wrong:{'25':no(['That is the chance of being affected.','那是患病的概率。'],['She is known to be healthy.','已知她是健康的。'],['Cross out aa and count again.','划掉 aa，再数一次。']),'50':no(['That holds before anything is known about her.','那是对她一无所知时的概率。'],['Being healthy rules out one of the four squares.','健康这一信息排除了四个方格中的一个。'],['Count Aa among the three that remain.','在剩下的三个方格中数 Aa。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Square,body:L('Every child is a new, independent draw. New knowledge, such as “she is healthy”, changes the probabilities by removing possibilities.\n\nFew traits follow a single gene like this. For real questions in a family a genetic counsellor is the right person to ask.','每个孩子都是一次新的、独立的抽取。新的信息（例如“她是健康的”）会排除一些可能，从而改变概率。\n\n很少有性状像这样只由一个基因决定。家庭中的实际问题应当咨询遗传咨询师。')},
]};
