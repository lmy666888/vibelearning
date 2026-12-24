import {useCallback,useState} from 'react';
import {useSay} from '../../pages/ui';
import type {Step} from '../contract';
import {formatValue} from '../format';
import type {UnitModule,UnitPlace,UnitView} from '../player/types';
import {Feedback,Panels,Timeline} from '../ui';
import {asOld,chance,OLD_KEY,readOld,START,type Factory} from './bayesModel';
import {bayesUnit} from './bayesData';
import {Evidence,FactoryControls,FactoryReadout,Formula,RingingParts,Thousand} from './bayesWidgets';

const EASY:Factory={bad:.5,hit:1-.01,falseAlarm:.01},pct=(v:number)=>formatValue(v,{percent:true});
const load=()=>{try{return readOld(localStorage.getItem(OLD_KEY));}catch{return null;}};
function useView({touch}:UnitPlace):UnitView{
 const {say}=useSay(),[saved]=useState(load),[f,setF]=useState<Factory>(START),[rang,setRang]=useState(true),[stage,setStage]=useState(0),[easy,setEasy]=useState(0),[moved,setMoved]=useState(false),c=chance(f,rang);
 const change=(v:Factory,r=rang)=>{setF(v);setRang(r);setMoved(true);touch();try{localStorage.setItem(OLD_KEY,JSON.stringify(asOld(v,r)));}catch{/* memory only */}};
 const move=useCallback((v:number)=>{setStage(v);touch();},[touch]);
 const words=[say('Start with 1,000 parts.','先拿出 1000 个零件。'),say('1% of them are bad: 10 parts.','其中 1% 是次品，也就是 10 个。'),say('The alarm rings for 9 of the 10 bad parts, and for 89 of the 990 good ones.','10 个次品里有 9 个会响；990 个合格品里有 89 个误响。'),say('Now look only at what rings: 9 of 98. That is about 9%.','现在只看会响的：98 个里有 9 个，大约 9%。')];
 const steps=(at:number,on:(v:number)=>void,g:Factory,caption:string)=><div className="u-split"><div><Thousand f={g} stage={at}/></div><div><Timeline frame={at} frames={4} onFrame={on} pace={2200} caption={caption}/></div></div>;
 const bench=<><div className="u-split"><div><RingingParts f={f} rang={rang}/></div><div><FactoryReadout f={f} rang={rang}/><Evidence rang={rang} onChange={r=>change(f,r)}/><FactoryControls f={f} onChange={change} all/>
  <div className="u-row"><button className="u-button" onClick={()=>change(START,true)}>{say('Back to the start','恢复最初的数')}</button>{saved&&<button className="u-button" onClick={()=>change(saved.f,saved.rang)}>{say('My last settings','我上次的设置')}</button>}</div></div></div><Panels label={say('More views','更多视图')} panels={[{id:'sum',name:say('The calculation','算式'),node:<Formula f={f} rang={rang}/>}]}/></>;
 const view=(s:Step)=>{switch(s.id){
  case 'intro':return <Thousand f={START} stage={1}/>;
  case 'explain':return <>{steps(stage,move,START,words[stage])}{stage===3&&<Formula f={START}/>}</>;
  case 'explore':return <>{bench}{moved&&rang&&c.posterior>.5&&<Feedback tone="correct" title={say('Now it is worth trusting','现在可以相信它了')}><p>{say('More than half of the ringing parts are bad.','会响的零件里，超过一半是次品。')}</p></Feedback>}</>;
  default:return null;}};
 const now=chance(START);
 return {view,facts:{bad:pct(f.bad),hit:pct(f.hit),'false-alarm':pct(f.falseAlarm),'bad-ring':Math.round(c.badRing),'good-ring':Math.round(c.goodRing),chance:pct(c.posterior)},
  explain:(s,lang)=>s.kind==='explain'?words[stage]:s.kind==='explore'?(lang==='zh-CN'?`${rang?'会响':'不响'}的有 ${Math.round(c.badRing)} 个次品和 ${Math.round(c.goodRing)} 个合格品，所以是次品的可能性是 ${pct(c.posterior)}。`:`${Math.round(c.badRing)} bad and ${Math.round(c.goodRing)} good parts ${rang?'ring':'stay quiet'}, so the chance of “bad” is ${pct(c.posterior)}.`):null,
  remedy:()=><><p>{say('This time half of the parts are bad and the alarm is almost always right. Then a ringing alarm can be trusted. Compare it with the factory where bad parts are rare.','这次有一半是次品，而且警报几乎不出错，所以响了就可以相信。再和次品很少的那家工厂比一比。')}</p>{steps(easy,setEasy,EASY,say(`Step ${easy+1} of 4`,`第 ${easy+1} 幅，共 4 幅`))}<p>{say(`In this factory the chance is ${pct(chance(EASY).posterior)}. In the first one it was ${pct(now.posterior)}.`,`这家工厂的可能性是 ${pct(chance(EASY).posterior)}，第一家只有 ${pct(now.posterior)}。`)}</p></>,
  free:()=>bench,reasons:{explain:{en:'Go through the pictures first.','zh-CN':'先看完这几幅图。'},explore:{en:'Move a slider first.','zh-CN':'先动一动滑块。'}}};
}
export const module:UnitModule={unit:bayesUnit,useView,next:{id:'ml-evaluation',why:{en:'The same counting tells you whether a computer’s judgement can be trusted.','zh-CN':'用同样的数法，看看计算机的判断能不能信。'}},wide:['explain'],original:'/?demo=local&lab=math&course=math-bayes&topic=math-bayes&open=lab',videoFacts:{model:'math-bayes',variant:0,a:.2,b:.8,c:.1,x:1,y:1,result:.16,aux:2/3}};
