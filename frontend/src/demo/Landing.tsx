import {PrivacyChoices} from '../analytics/PrivacyChoices';
import {useEffect,type ReactNode} from 'react';
import {STATIC} from '../deployment';
import {StaticAccountNote} from '../static/StaticNotice';
import {useLocale} from '../i18n/core';
import {track,acquisition,meaningfulInteraction} from '../analytics';
import {Feedback} from './Feedback';
import {AppLink,useSay} from '../pages/ui';
import {DomainList,FirstUnits} from '../unit/site/cards';
import {DERIVATIVE_HREF,rememberRoute} from './navigation';
import './demo.css';
/** The front page: two units to start with, then every subject. `children` is what is personal to this visitor. */
export function Landing({navigate,children}:{navigate:(href:string)=>void;children?:ReactNode}){
  const {say}=useSay();
  useEffect(()=>{track('landing_viewed',{source:acquisition(location.search)});},[]);
  function start(href:string){rememberRoute(href);meaningfulInteraction();navigate(href);window.scrollTo(0,0);}
  return <main className="u-flow u-sitepage" id="demo-main" tabIndex={-1}><div className="u-column">
   <div className="u-intro"><h1>{say('Learn by trying things out','动手试一试，就学会了')}</h1><p className="u-muted">{say('Guess, move things, see what happens, then practise. Free, and no account needed.','先猜一猜，再动手看看会怎样，然后做练习。免费，不用注册。')}</p></div>
   <FirstUnits/>
   {children}
   <DomainList/>
   <section className="u-domain"><h2>{say('Other ways in','也可以这样开始')}</h2><ul className="u-subjects">
    <li><button onClick={()=>start(DERIVATIVE_HREF)}><b>{say('Start with calculus','从微积分开始')}</b><span>{say('Move two points together until a line just touches the curve.','把两个点慢慢靠近，直到直线刚好碰到曲线。')}</span></button></li>
    <li><AppLink to="/interactive"><b>{say('All lessons','全部讲解')}</b><span>{say('Guess first, then step through it with feedback.','先猜，再一步一步看，每次作答都有反馈。')}</span></AppLink></li>
    <li><AppLink to="/experiment"><b>{say('All experiments','全部实验')}</b><span>{say('Build it, measure it. Every reading is computed.','自己搭、自己测，每个读数都是算出来的。')}</span></AppLink></li>
    <li><AppLink to="/catalog?view=paths"><b>{say('Learning routes','学习路线')}</b><span>{say('Topics in a good order.','按合适的顺序排好的主题。')}</span></AppLink></li>
   </ul></section>
   <section className="u-domain"><h2>{say('Good to know','需要知道的事')}</h2><p>{say('Finishing a unit is not a certificate. Outside videos and readings have not been checked by us yet.','学完一个单元不等于拿到证书。站外的视频和文章还没有经过我们检查。')} {STATIC?say('Your progress stays in this browser.','进度只保存在这个浏览器里。'):say('Signing in is by invitation; without it, your progress stays in this browser.','登录需要邀请；不登录时，进度只保存在这个浏览器里。')}</p>{STATIC&&<StaticAccountNote/>}</section>
  </div><DemoPrivacy/>{!STATIC&&<PrivacyChoices/>}<Feedback/>
  </main>;
}
export function DemoPrivacy(){return STATIC?null:<FullPrivacy/>;}
function FullPrivacy(){const zh=useLocale()==='zh-CN';return <aside className="demo-privacy" aria-label={zh?'隐私说明':'Privacy'}><p>{zh?'我们没有开启使用统计，也不会把数据发给别的公司。以后如果开启，只会记录学了哪一课、做了哪类操作和大概用时，不会记录你的问题、代码或答案。反馈只保存在这个浏览器里。来访不代表同意被统计。':'We do not measure how you use this site, and nothing is sent to other companies. If that ever changes, it would cover only which lesson, what kind of action and roughly how long, never your questions, code or answers. Feedback stays in this browser. Visiting does not mean you agree to be measured.'}</p></aside>;}
