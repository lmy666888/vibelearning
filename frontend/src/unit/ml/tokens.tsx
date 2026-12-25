import {useState} from 'react';
import {tokenize,vocabulary} from '../../machineLearning/advanced/numerics';
import {closest,Table} from '../../interactive/lessons/parts';
import {useSay} from '../../pages/ui';
import {Note} from '../labs/draw';
import {guess} from '../labs/experiment';
import {faq as f,question as q,T} from '../lessons/write';
import {once,simModule,type SceneProps} from '../sims/sim';
import {ControlPanel,Segmented,type StageSize} from '../ui';
import {facts,Magnified,Mid,old,TextLine} from './parts';

const ways=['chars','words','parts'] as const;type Way=typeof ways[number];
interface P {text:string;way:Way}
const ID='ml-tokenization',FRESH:P={text:'learning ai',way:'parts'};
function read(raw:unknown):P|null{const o=raw as P;if(!o||typeof o!=='object'||typeof o.text!=='string'||!o.text.trim()||!ways.includes(o.way))return null;try{tokenize(o.text,0);return {text:o.text,way:o.way};}catch{return null;}}
const START:P=(s=>s&&read({text:s.text,way:ways[s.variant]}))(old(ID))??FRESH;
const cut=once((p:P)=>tokenize(p.text,ways.indexOf(p.way) as 0|1|2)),count=(p:P)=>cut(p).tokens.length,letters=(p:P)=>Array.from(p.text).length;
const known=(p:P,i:number)=>cut(p).ids[i]>0,visible=(s:string)=>s===' '?'␣':s,short=(s:string,n=9)=>Array.from(s).length>n?`${Array.from(s).slice(0,n-1).join('')}…`:s;
const WAY:Record<Way,ReturnType<typeof T>>={chars:T('Single characters','单个字符'),words:T('Words','按空格分词'),parts:T('Fixed parts','固定词块')};
/** Rows of boxes. The largest size that fits the picture is used. */
function layout(names:readonly string[],width:number,height:number){
 let out:{x:number;y:number;w:number}[]=[],h=76,font=24;
 for([h,font] of [[76,24],[54,17],[46,15],[40,13],[36,12]] as const){let x=8,y=12;out=[];for(const n of names){const w=Math.max(h*.74,Array.from(n).reduce((s,c)=>s+(c.charCodeAt(0)>255?font:font*.6),0)+14);if(x+w>width-8&&x>8){x=8;y+=h+6;}out.push({x,y,w});x+=w+5;}if(y+h<=height-4)break;}
 const drop=Math.max(0,(height-(out.at(-1)?.y??0)-h-12)/2);return {out:out.map(o=>({...o,y:o.y+drop})),h,font};
}
function Scene({p,t,show,zoom,width,height}:SceneProps<P>&StageSize){
 const {tokens,ids}=cut(p),names=tokens.map(x=>short(visible(x))),{out,h,font}=layout(names,width,height),now=out[Math.max(0,Math.min(out.length,t)-1)]??{x:0,y:0,w:0};
 return <Magnified zoom={zoom} width={width} height={height} x={now.x+now.w/2} y={now.y+h/2}>{tokens.map((_,i)=>{const {x,y,w}=out[i],done=i<t,ok=ids[i]>0;return <g key={i}>
  <rect x={x} y={y} width={w} height={h} rx={6} fill={done?ok?'var(--accent-soft)':'color-mix(in srgb,var(--warning) 18%,var(--surface))':'var(--surface)'} stroke={!done?'var(--border)':ok?'var(--accent)':'var(--warning)'} strokeWidth={i===t-1?3:1.5} strokeDasharray={done&&!ok?'5 3':undefined}/>
  <Mid x={x+w/2} y={y+(done&&show.has('ids')?h*.33:h/2)} size={font} bold>{names[i]}</Mid>{done&&show.has('ids')&&<Mid x={x+w/2} y={y+h*.73} size={Math.max(12,font*.62)} color="var(--text-muted)">{ids[i]}</Mid>}</g>;})}</Magnified>;
}
function Graph({p}:{p:P}){
 const {say,loc}=useSay(),n=cut(p);
 return <><Table caption={say('The same text, cut in three ways','同一段文字，三种切法')} current={ways.indexOf(p.way)} head={[say('Way','切法'),say('Pieces','块数'),say('Unknown','不认识的')]} rows={ways.map(w=>{const r=cut({...p,way:w});return [loc(WAY[w]),r.tokens.length,r.unknown];})}/>
  <details className="u-more"><summary>{say('All pieces with their numbers','所有词块和编号')}</summary><Table caption={say('Pieces','词块')} head={[say('Place','位置'),say('Piece','词块'),say('Number','编号')]} rows={n.tokens.map((x,i)=>[i+1,short(visible(x),16),n.ids[i]])}/></details>
  <details className="u-more"><summary>{say(`The whole list (${vocabulary.length} entries)`,`完整的词表（${vocabulary.length} 项）`)}</summary><p>{vocabulary.map((x,i)=>`${i}: ${i?visible(x):say('unknown','不认识')}`).join(' · ')}</p></details></>;
}
function Editor({p,change}:{p:P;change:(p:P)=>void}){const {say}=useSay();return <TextLine label={say('Your text, up to 64 characters','你的文字，最多 64 个字符')} value={p.text} button={say('Cut this text','切分这段文字')} change={text=>change({...p,text})}/>;}
const SAMPLES=['learning','dancing','学习数据'] as const;
function Why(){
 const {say,loc}=useSay(),[text,setText]=useState<string>('learning');
 return <><ControlPanel><Segmented label={say('Word','词')} options={SAMPLES.map(s=>({id:s,label:s}))} value={text} onPick={setText}/></ControlPanel>
  <div className="u-lesson lp"><Table caption={say('Three ways','三种切法')} head={[say('Way','切法'),say('Pieces','词块'),say('Numbers','编号')]} rows={ways.map(way=>{const r=cut({text,way});return [loc(WAY[way]),r.tokens.map(visible).join(' | '),r.ids.join(', ')];})}/></div>
  <Note>{say(`As a whole word “${text}” is ${cut({text,way:'words'}).unknown?'not in the list, so it gets 0 and is lost':'in the list'}. Cut into parts nothing is lost: ${count({text,way:'parts'})} pieces.`,`“${text}”作为整个词${cut({text,way:'words'}).unknown?'不在词表里，只能得到 0，内容就丢了':'在词表里'}。切成词块则什么都不会丢：共 ${count({text,way:'parts'})} 块。`)}</Note></>;
}
const pieces=(text:string,way:Way)=>count({text,way}),g=guess('how-many',['A list knows all letters and also the parts “learn” and “ing”. Into how many pieces is “learning” cut?','词表里有所有字母，还有“learn”和“ing”两个词块。“learning”会被切成几块？'],[[1,'1 piece','1 块'],[2,'2 pieces','2 块'],[8,'8 pieces','8 块']],closest(pieces('learning','parts'),[1,2,8]),['“learn” and “ing”. Two numbers instead of eight.','“learn”和“ing”。两个编号就够了，不用八个。']);
const tight=(p:P)=>letters(p)>=14&&count(p)<=4&&cut(p).unknown===0;
export const module=simModule<P>({id:ID,title:T('Cutting text into tokens','把文字切成词块'),level:'intro',minutes:10,
 line:T('See how a text becomes a row of numbers that a model can use.','看文字怎样变成一串模型能用的数字。'),
 intro:T('A language model cannot read letters. It gets numbers. So every text is first cut into pieces, called tokens, and each piece is looked up in a fixed list. This is also why the length of a text is counted in tokens and not in words.','语言模型不会认字，它只接收数字。所以每段文字都先切成小块，叫做词块（token），再到一张固定的表里查出编号。这也是为什么文字长度按 token 计算，而不是按字数。'),
 goals:[T('Say what a token is','说出 token 是什么'),T('Compare three ways of cutting','比较三种切法'),T('Explain unknown pieces','解释什么是不认识的词块')],
 guess:{body:T('The computer always takes the longest rule that fits, from left to right.','计算机从左到右切，能用词块就先用词块。'),q:g.q},
 look:{title:T('Cut a text','切一段文字'),body:T('Press “Play” and see one piece after the other get its number. ␣ stands for a space. Then type your own text and change the way of cutting.','点“播放”，看词块一个个得到编号。␣ 表示空格。然后输入自己的文字，换一种切法。')},
 why:{title:T('Between letters and words','在字母和单词之间'),body:[T('With single characters nothing is ever missing, but the row gets long. With whole words it is short, but the list would have to know every word there is. A word that is missing becomes 0, “unknown”.','按单个字符切，几乎不会缺什么，但会很长。按整个词切则很短，但词表必须收录所有词。没收录的词会变成 0，也就是“不认识”。'),T('Parts are the way between: frequent parts get their own number, and rare words are put together from smaller pieces. The number is only a place in the list. It says nothing about the meaning.','词块是折中的办法：常见的部分有自己的编号，少见的词由更小的块拼成。编号只是表里的位置，与意思无关。')]},
 lab:{title:T('Much text, few pieces','文字长，块数少'),body:[T('Write a text of at least 14 characters that is cut into no more than 4 pieces, and none of them unknown. The list contains “learn”, “ing”, “ai” and “学习”.','写一段至少 14 个字符的文字，切出来不超过 4 块，而且没有不认识的。词表里有“learn”“ing”“ai”和“学习”。')]},
 post:[q('count-characters',['“ai learn” is cut into single characters. How many pieces are there?','“ai learn”按单个字符切分，有几块？'],[2,7,8],closest(pieces('ai learn','chars'),[2,7,8]),['Seven letters and one space. The space counts too.','七个字母和一个空格。空格也算。'],{'7':['Something between the two words is missing.','漏了两个词之间的东西。','Does the space get a number?','空格有编号吗？'],'2':['These are the words.','这是词的个数。','Count every single character.','数一数每个字符。']}),
  q('missing-word',['“dance” is not in the list. The text is cut into words. What does the model get?','“dance”不在词表里，按词切分。模型会得到什么？'],[['zero','0, for “unknown”','0，表示“不认识”'],['letters','One number for each letter','每个字母一个编号'],['new','A new number at the end','末尾新加一个编号']],cut({text:'dance',way:'words'}).ids[0]===0?'zero':'new',['The model then cannot tell it from any other unknown word.','这样，模型就分不清它和其他不认识的词。'],{letters:['That happens when cutting into parts.','按词块切时才会这样。','Here a word stays whole.','这里的词不会再拆开。'],new:['The list is fixed.','词表是固定的。','What is number 0 for?','编号 0 是做什么用的？']}),
  q('close-numbers',['Two pieces have the numbers 4 and 5. Does that mean their meanings are close?','两个词块的编号是 4 和 5。它们的意思相近吗？'],[['yes','Yes','相近'],['no','No, the number is only a place','不一定，编号只是位置'],['opposite','They are opposites','意思相反']],vocabulary[4]==='c'&&vocabulary[5]==='d'?'no':'yes',['4 is “c”, 5 is “d”. For meanings you need arrows, as in the next unit.','4 是“c”，5 是“d”。要表示意思，需要下一单元的箭头。'],{yes:['Look up the numbers in the list.','到词表里查一查这两个编号。','What stands at 4 and at 5?','4 和 5 是什么？'],opposite:['The order in the list has no meaning.','表里的顺序没有意义。','What stands at 4 and at 5?','4 和 5 是什么？']})],
 recap:[T('A token is a piece of text with a number from a fixed list.','token 是一小块文字，在固定的表里有一个编号。'),T('Small pieces make long rows. Large pieces need a huge list.','块小则串长，块大则词表要很大。'),T('The number says nothing about the meaning.','编号不说明意思。')],
 faq:[
  f('what-is-token','intro',['What is a token?','什么是 token？'],['A piece of text that a model handles as one unit: a letter, a part of a word, or a whole word. Each one has a number in a fixed list.','模型当作一个整体来处理的一小块文字：可以是一个字母、词的一部分或整个词。每块在固定的表里都有编号。'],'what are the boxes|is a token a word|what does tokenization mean|why does a model need tokens|what is one piece','这些方框是什么|token 就是单词吗|分词是什么意思|模型为什么需要 token|一块指的是什么'),
  f('what-is-id','explore',['What does the small number mean?','小的数字是什么意思？'],['It is the place of the piece in the list. The model only gets this number. Neighbouring numbers do not have similar meanings.','它是词块在词表里的位置。模型只收到这个编号。相邻的编号，意思不一定相近。'],'what is an ID|where do the numbers come from|why does learn have a high number|do close numbers mean similar words|who gives out the numbers','ID 是什么|编号是从哪来的|learn 的编号为什么这么大|编号相近意思就相近吗|编号是谁定的'),
  f('what-is-unknown','explore',['What does an orange box mean?','橙色的方框是什么意思？'],['The piece is not in the list. It gets the number 0, “unknown”. All unknown pieces look the same to the model, so their content is lost.','这一块不在词表里，得到编号 0，也就是“不认识”。模型看所有不认识的块都一样，内容就丢了。'],'why is the number 0|what is unk|what happens with a word that is missing|why is my text unknown|can the model learn an unknown word','编号为什么是 0|unk 是什么|表里没有的词怎么办|我的文字为什么不认识|模型能学会不认识的词吗'),
  f('three-ways','explore',['What is the difference between the three ways?','三种切法有什么区别？'],['Characters: every sign is a piece. Words: cut at each space, which is dropped. Fixed parts: “learn”, “ing”, “ai” and “学习” stay together, everything else is cut into characters.','字符：每个符号一块。词：在空格处切开，空格丢掉。固定词块：“learn”“ing”“ai”“学习”保持完整，其余切成单个字符。'],'what does fixed parts mean|which way is the best|why are there fewer pieces with words|what is a subword|how is the text cut','固定词块是什么意思|哪种切法最好|按词切为什么块数少|什么是子词|文字是怎么切的'),
  f('space-sign','explore',['What does ␣ stand for?','␣ 表示什么？'],['For a space. Without it “ai learn” and “ailearn” would look the same to the model. When cutting into words the spaces are left out.','表示空格。如果没有它，模型就分不清“ai learn”和“ailearn”。按词切时会去掉空格。'],'why does a space count|what is the strange sign|is a space also a token|where did the spaces go|why not leave out spaces','空格为什么也算|这个奇怪的符号是什么|空格也是 token 吗|空格去哪了|为什么不去掉空格'),
  f('chinese-text','explain',['How is Chinese cut?','中文怎么切？'],['Chinese has no spaces, so cutting at spaces leaves the whole sentence as one piece. Characters or parts work better. In this small list only “学习” is a part of its own.','中文没有空格，按空格切会把整句当成一块。按字符或词块切更合适。这张小词表里只有“学习”是单独的词块。'],'why is my Chinese sentence unknown|does it work for other languages|why is 学习 one piece|are Chinese characters tokens|what about languages without spaces','我的中文句子为什么不认识|其他语言也行吗|学习为什么是一块|一个汉字是一个 token 吗|没有空格的语言怎么办'),
  f('why-not-letters','explain',['Why not simply use letters?','为什么不直接用字母？'],['It works, but the row gets four or five times as long. The model then needs more time and can look back over less text.','可以，但串会长四五倍。模型要花更多时间，能回看的文字也更少。'],'what is wrong with single characters|why is a long row bad|why do models use parts|are fewer pieces better|why not cut everything small','单个字符有什么不好|串太长有什么坏处|模型为什么用词块|块数越少越好吗|为什么不全切成小块'),
  f('whole-words','explain',['Why not a list of all words?','为什么不收录所有单词？'],['There are far too many: names, typing errors, new words, all languages. Any word that is missing would be lost.','词实在太多：人名、错别字、新词，还有各种语言。没收录的词都会丢掉。'],'why not one number per word|how large would the list be|what about new words|what happens with typing errors|why cut words at all','为什么不是一个词一个编号|词表会有多大|新词怎么办|打错字会怎样|为什么要把词切开'),
  f('few-pieces','lab',['How do I get only 4 pieces?','怎么才能只有 4 块？'],['Use the long parts and avoid spaces and other letters. “learn” brings 5 characters in one piece, “ing” 3. A space costs a whole piece.','用长的词块，少用空格和其他字母。“learn”一块就有 5 个字符，“ing”有 3 个。一个空格就要占一块。'],'how do I solve the experiment|I have too many pieces|which parts are the longest|my text is too short|does a space cost a piece','实验怎么完成|我的块数太多了|哪些词块最长|我的文字太短了|空格要占一块吗'),
  f('real-lists','intro',['How large are real lists?','真正的词表有多大？'],['Large models use lists of some ten thousand to a few hundred thousand parts. They were counted out from very many texts. This one has only a few dozen, chosen by hand.','大模型的词表有几万到几十万个词块，是从大量文字里统计出来的。这里只有几十个，是手工选的。'],'how many tokens does a real model know|how long is one token in English|why do providers count tokens|is this the list of a real model|who makes the list','真正的模型认识多少 token|一个 token 有多长|为什么按 token 计费|这是真正模型的词表吗|词表是谁做的',true),
 ],
 limits:T('A list of 42 entries made by hand, all in small letters. Real lists are learned from texts and differ from model to model.','手工做的 42 项词表，全部转成小写。真正的词表是从文字中统计出来的，每个模型都不同。'),
 next:{id:'ml-embeddings',why:T('Next: how a piece of text gets a meaning.','接下来：词块怎样得到意思。')},
 videoFacts:facts(ID),start:START,read,problem:()=>null,
 examples:[{id:'learning',name:T('learning ai','learning ai'),p:FRESH},{id:'letters',name:T('As characters','按字符'),p:{...FRESH,way:'chars'}},{id:'words',name:T('As words','按词'),p:{...FRESH,way:'words'}},{id:'chinese',name:T('Chinese','中文'),p:{text:'学习数据模型',way:'parts'}},{id:'emoji',name:T('With an emoji','带表情'),p:{text:'learn 🐈!',way:'parts'}}],
 knobs:[{id:'way',name:T('How to cut','怎么切'),options:ways.map(w=>[w,WAY[w]] as const),pick:p=>p.way,choose:(p,w)=>({...p,way:w as Way})}],
 picture:{label:T('The text, cut into pieces.','切成小块的文字。'),ratio:.5,minHeight:220,maxHeight:340,legend:()=>[{id:'known',text:T('In the list','词表里有'),color:'var(--accent)'},{id:'unknown',text:T('Unknown','不认识'),color:'var(--warning)'}]},
 Scene,Graph,Editor,Why,shows:[{id:'ids',name:T('Numbers','编号')}],
 span:count,frames:count,whole:true,pace:p=>Math.max(150,Math.min(700,6000/count(p))),when:(t,p)=>T(`Piece ${t} of ${count(p)}`,`第 ${t} 块，共 ${count(p)} 块`),first:1,
 say:(p,t)=>{const i=Math.min(t,count(p))-1;if(i<0)return T(`The text has ${letters(p)} characters.`,`这段文字有 ${letters(p)} 个字符。`);const w=visible(cut(p).tokens[i]);return known(p,i)?T(`“${short(w,16)}” has the number ${cut(p).ids[i]}.`,`“${short(w,16)}”的编号是 ${cut(p).ids[i]}。`):T(`“${short(w,16)}” is not in the list and gets 0.`,`“${short(w,16)}”不在词表里，得到 0。`);},
 readings:p=>[{id:'count',label:T('Pieces','块数'),value:String(count(p)),main:true},{id:'letters',label:T('Characters','字符数'),value:String(letters(p))},{id:'unknown',label:T('Unknown pieces','不认识的块'),value:String(cut(p).unknown)}],
 facts:p=>[{id:'text',label:T('Text','文字'),value:short(p.text,24)},{id:'way',label:T('How to cut','怎么切'),value:WAY[p.way]},{id:'count',label:T('Pieces','块数'),value:String(count(p))},{id:'unknown',label:T('Unknown pieces','不认识的块'),value:String(cut(p).unknown)}],
 trial:{start:FRESH,knobs:['way'],goal:T('Record a text of at least 14 characters in at most 4 pieces, none of them unknown.','记录一段至少 14 个字符的文字，切出来不超过 4 块，且没有不认识的。'),columns:[T('Text','文字'),T('Characters','字符数'),T('Pieces','块数'),T('Unknown','不认识的')],row:p=>[short(p.text,24),String(letters(p)),String(count(p)),String(cut(p).unknown)],done:r=>r.some(tight),
  say:p=>tight(p)?T(`${letters(p)} characters in ${count(p)} pieces. Record it.`,`${letters(p)} 个字符只切成 ${count(p)} 块，记录下来吧。`):letters(p)<14?T(`The text has ${letters(p)} characters. It needs at least 14.`,`这段文字有 ${letters(p)} 个字符，至少要 14 个。`):cut(p).unknown?T('Some pieces are not in the list. Use other words.','有些块不在词表里，换别的词试试。'):T(`There are ${count(p)} pieces. Leave out spaces and single letters.`,`现在有 ${count(p)} 块。去掉空格和零散的字母。`)},
});
