import {useMemo,useState} from 'react';
import {axon,peak,spikes} from '../../engines/neuron';
import {ParamSim} from '../primitives/ParamSim';
import {Plot2D} from '../primitives/Plot2D';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice} from './common';
import {Note,Table,isZh,no} from './parts';

/** One pulse of 1 ms after 2 ms of rest, followed for 20 ms. */
export const poke=(I:number)=>axon(I===0?[]:[{from:2,to:3,I}],20);
const rise=(I:number)=>peak(poke(I))+65,twice=rise(30)/rise(15),half=rise(5);
function Explore({lang}:StageProps){
 const zh=isZh(lang),[I,setI]=useState(5),r=useMemo(()=>poke(I),[I]),fired=spikes(r).length>0;
 return <><Visual><ParamSim lang={lang} label={zh?'膜电压':'Membrane voltage'} onChange={(_,v)=>setI(v)} spec={{params:[{id:'I',label:zh?'持续 1 毫秒的刺激':'Stimulus for 1 ms',min:0,max:30,step:1,value:I,unit:'µA/cm²'}],readouts:[{label:zh?'最高电压':'Highest voltage',value:peak(r),unit:'mV'}],plot:{x:{label:zh?'时间':'Time',unit:'ms',min:0,max:20},y:{label:zh?'膜电压':'Voltage',unit:'mV',min:-90,max:60},series:[{id:'V',label:zh?'电压':'voltage',kind:'line',points:r.t.map((t,i)=>[t,r.V[i]])}]}}}/>
   <Plot2D lang={lang} label={zh?'离子通道':'Ion channels'} spec={{x:{label:zh?'时间':'Time',unit:'ms',min:0,max:20},y:{label:zh?'电导':'Conductance',unit:'mS/cm²',min:0,max:40},series:[{id:'Na',label:zh?'钠通道':'sodium channels',kind:'line',points:r.t.map((t,i)=>[t,r.gNa[i]])},{id:'K',label:zh?'钾通道':'potassium channels',kind:'line',points:r.t.map((t,i)=>[t,r.gK[i]])}]}}/></Visual>
  <Controls label={zh?'结果':'Result'}><Note id="spike-note">{fired?(zh?'神经冲动。':'A nerve impulse.'):(zh?'没有冲动，电压回到静息值。':'No impulse; the voltage returns to rest.')}</Note></Controls></>;
}
const LEVELS=[3,5,6,8,15,30].map(I=>({I,top:peak(poke(I)),fired:spikes(poke(I)).length>0}));
function Rows({lang}:StageProps){const zh=isZh(lang);return <Visual><Table caption={zh?'1 毫秒的刺激':'Stimulus of 1 ms'} head={['µA/cm²',zh?'最高电压 (mV)':'Highest voltage (mV)',zh?'冲动':'Impulse']} rows={LEVELS.map(r=>[r.I,r.top.toFixed(0),r.fired?(zh?'有':'yes'):(zh?'无':'no')])}/></Visual>;}
const c1=[choice('same','Hardly at all','几乎不变'),choice('double','It is twice as high','变为两倍高')],c2=[choice('half','An impulse of about one third the height','约三分之一高的冲动'),choice('none','Only a small bump that fades','只有一个很快消失的小波动'),choice('full','A full impulse','完整的冲动')];
export const lesson:LessonDef={id:'ne-spike',title:L('All or nothing','全或无'),lead:L('A nerve cell does not whisper. It fires, or it does not.','神经细胞不会低语：要么发放，要么不发放。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('A short electric pulse of 15 units makes a nerve fibre fire: its voltage jumps by about 100 mV and falls back. The next pulse is twice as strong, 30 units.','一个 15 单位的短电脉冲使神经纤维发放：电压跳升约 100 mV，然后回落。下一个脉冲强度加倍，为 30 单位。'),
  question:{prompt:L('How does the height of the nerve impulse change?','神经冲动的高度怎样变化？'),choices:c1,answer:ensureChoice(twice<1.2?'same':'double',c1),correct:L('Hardly at all. The pulse is only the trigger. The energy comes from the cell itself, from its sodium gradient.','几乎不变。脉冲只是扳机，能量来自细胞自身的钠离子梯度。'),hint:L('Does a match burn a house down twice as hot if it is twice as long?','火柴长一倍，引燃的火会热一倍吗？'),
   wrong:{double:no(['The impulse is not a copy of the stimulus.','冲动不是刺激的复制品。'],['Beyond the threshold the cell completes it by itself.','超过阈值后，由细胞自己完成。'],['Compare 15 and 30 in the next step.','到下一步比较 15 和 30。'])}}},
 {id:'explore',kind:'explore',title:L('Find the threshold','寻找阈值'),Stage:Explore,body:L('Start at 0 and raise the stimulus one step at a time. Where does the cell fire for the first time? Which channels open first?','从 0 开始逐步增大刺激。细胞在哪里第一次发放？哪种通道先打开？')},
 {id:'explain',kind:'explain',title:L('A chain reaction with a brake','带刹车的连锁反应'),Stage:Rows,body:L('At rest the inside is at about −65 mV. A small rise opens some sodium channels. Sodium flows in, the voltage rises further, more channels open: above the threshold this runs away.\n\nTwo things stop it within a millisecond or so: the sodium channels close by themselves, and slower potassium channels open and pull the voltage back, even a little below rest.','静息时膜内约为 −65 mV。电压小幅升高会打开一些钠通道，钠离子流入，电压继续升高，又打开更多通道：超过阈值后，这个过程一发不可收。\n\n约一毫秒内有两件事使它停下：钠通道自行关闭，较慢的钾通道打开，把电压拉回，甚至略低于静息值。')},
 {id:'practice',kind:'practice',title:L('Variation: a third of the pulse','变式：三分之一的脉冲'),body:L('A pulse of 15 units fires the cell. Now the pulse has only 5 units.','15 单位的脉冲使细胞发放。现在脉冲只有 5 单位。'),
  question:{prompt:L('What do you see?','会看到什么？'),choices:c2,answer:ensureChoice(half<15?'none':half<60?'half':'full',c2),correct:L(`Only a bump of about ${half.toFixed(0)} mV. The stimulus stays below the threshold of about 7 units.`,`只有约 ${half.toFixed(0)} mV 的小波动。刺激低于约 7 单位的阈值。`),hint:L('Is there such a thing as a third of a landslide?','有“三分之一的山崩”吗？'),
   wrong:{half:no(['Impulses do not come in sizes.','冲动没有大小之分。'],['The chain reaction either starts or it does not.','连锁反应要么启动，要么不启动。'],['Set 5 units in the exploration.','在探索步骤中设为 5 单位。']),full:no(['The threshold is not reached.','没有达到阈值。'],['Potassium flowing out wins against the little sodium flowing in.','流出的钾离子胜过少量流入的钠离子。'],['Set 5 units in the exploration.','在探索步骤中设为 5 单位。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Rows,body:L('Below the threshold: a fading bump. Above it: always the same impulse. This makes nerve signals robust over long distances.\n\nThe lesson solves the equations that Alan Hodgkin and Andrew Huxley published in 1952 for the giant axon of the squid, for one patch of membrane at 6.3 °C. Human nerve cells have more kinds of channels and work faster.','低于阈值：逐渐消失的小波动。高于阈值：总是同样的冲动。这使神经信号能可靠地传到远处。\n\n本课求解霍奇金和赫胥黎 1952 年为枪乌贼巨大轴突发表的方程，针对 6.3 °C 下的一小片膜。人的神经细胞有更多种通道，速度也更快。')},
]};
