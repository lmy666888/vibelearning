import {PrivacyChoices} from '../analytics/PrivacyChoices';
import {useEffect} from 'react';
import {STATIC} from '../deployment';
import {StaticAccountNote} from '../static/StaticNotice';
import {useLocale} from '../i18n/core';
import {track,acquisition,meaningfulInteraction} from '../analytics';
import {Feedback} from './Feedback';
import {AppLink} from '../pages/ui';
import {DERIVATIVE_HREF,rememberRoute} from './navigation';
import './demo.css';
export function Landing({navigate}:{navigate:(href:string)=>void}){
  const zh=useLocale()==='zh-CN',say=(en:string,cn:string)=>zh?cn:en;
  useEffect(()=>{track('landing_viewed',{source:acquisition(location.search)});},[]);
  function start(href:string){rememberRoute(href);meaningfulInteraction();navigate(href);window.scrollTo(0,0);}
  return <main className="demo-landing" id="demo-main"><section className="demo-hero">
    <div><p className="demo-kicker">VIBELEARNING / {say('EXPERIMENTAL DEMO','实验性演示')}</p>
      <h1>{say('Make an idea','让抽象概念')}<br/><em>{say('click.','变得直观。')}</em></h1>
      <p className="demo-lead">{say('Move a graph. Ask why. Test your understanding. A small learning lab where you can see ideas change.','动手改变图像，追问原因，再用练习检验理解。在小小的学习实验室里，看见知识如何发生。')}</p>
      <button className="demo-primary" onClick={()=>start(DERIVATIVE_HREF)}>{say('Start Learning','开始学习')} <span aria-hidden="true">↗</span></button>
      <p>{say('No registration · Browser-local progress · English / 中文','无需注册 · 进度仅保存在本浏览器 · 中英双语')}</p>
    </div>
    <article className="demo-feature"><span className="demo-kicker">01 / {say('RECOMMENDED','推荐起点')}</span><h2>{say('When a secant becomes a tangent','当割线趋近切线')}</h2>
      <svg viewBox="0 0 360 230" aria-hidden="true"><path d="M30 200H340M55 210V15" stroke="var(--border-strong)"/><path d="M65 190Q190 195 310 25" fill="none" stroke="var(--success)" strokeWidth="4"/><path d="M115 207L320 52" stroke="var(--warning)" strokeWidth="3" strokeDasharray="7 6"/><path d="M125 185L310 90" stroke="var(--accent)" strokeWidth="3"/><circle cx="170" cy="161" r="6" fill="var(--text)"/></svg>
      <p>{say('Limits & Derivatives · x² at x = 1','极限与导数 · x² 在 x = 1 处')}</p><p>{say('Compare a finite difference with the analytical derivative in the existing interactive graph.','在交互图像中比较有限差商与解析导数。插图仅为示意。')}</p>
    </article>
  </section>
  <section className="demo-doors" aria-labelledby="demo-doors-h"><h2 id="demo-doors-h">{say('Three ways to learn here','在这里有三种学法')}</h2><ul>{([['/interactive',say('Interactive lessons','交互课程'),say('Predict, step through a running program or timeline, get feedback on your answer.','先预测，再逐步运行程序或时间线，并得到针对你答案的反馈。')],
    ['/experiment',say('Experiments','实验'),say('Titrate an acid, build a 4-bit adder, charge a capacitor. Every reading is computed, not animated.','滴定酸、搭 4 位加法器、给电容充电。每个读数都由模型实时计算，不是预制动画。')],
    ['/review',say('Review','复习'),say('A short queue of what you are likely to forget, each with its reason.','列出你可能快忘的内容，每一项都说明理由。')]] as const).map(([to,name,text])=><li key={to}><AppLink to={to}><b>{name}</b><span>{text}</span></AppLink></li>)}</ul></section>
  <section className="demo-how"><h2>{say('A small loop, a deeper question','用一个小闭环，提出更好的问题')}</h2><ol><li><b>{say('Explore','动手探索')}</b><p>{say('Change h and compare the two slopes.','改变 h，观察两条斜率。')}</p></li><li><b>{say('Ask & understand','提问与理解')}</b><p>{say('Use the local tutor and optional curated resources.','使用本地助教与可选学习资源。')}</p></li><li><b>{say('Practice & reflect','练习与反思')}</b><p>{say('Complete the original lesson. Completion is not mastery certification.','完成原课程练习；完成不代表掌握认证。')}</p></li></ol></section>
  <section className="demo-explore"><h2>{say('Explore the other labs','探索更多实验')}</h2><div>{[['Math','数学',DERIVATIVE_HREF,'Graphs, derivatives and area','图像、导数与面积'],['Physics','物理','/?demo=local&lab=physics','Six interactive simulations','六种交互模拟'],['Computer Science','计算机科学','/?demo=local&lab=cs','Reference algorithm traces; official Judge disabled','参考算法可视化；正式判题禁用']].map(([en,cn,href,desc,detail])=><button key={en} onClick={()=>start(href)}><b>{say(en,cn)} ↗</b><span>{say(desc,detail)}</span></button>)}</div></section>
  <section className="demo-disclosure"><h2>{say('Know what this demo can do','了解演示的能力边界')}</h2><p>{say('The tutor gives local deterministic explanations for five supported concepts. It is not live Gemini or general chat. Educational resources still require human review.','助教仅对五个支持概念提供本地确定性讲解，并非实时 Gemini 或通用聊天。教学资源仍待人工审核。')}{say(' ','')}{STATIC?say('Your progress stays in this browser.','进度只保存在本浏览器。'):say('Signing in is by invitation; without it, your progress stays in this browser.','登录需要邀请；不登录时，进度只保存在本浏览器。')}</p>{STATIC&&<StaticAccountNote/>}</section>
  <DemoPrivacy/>{!STATIC&&<PrivacyChoices/>}<Feedback/>
  </main>;
}
export function DemoPrivacy(){return STATIC?null:<FullPrivacy/>;}
function FullPrivacy(){const zh=useLocale()==='zh-CN';return <aside className="demo-privacy" aria-label={zh?'隐私说明':'Privacy'}><p>{zh?'产品统计默认关闭，不发送第三方请求。未来仅考虑记录课程 ID、操作类别和保守的活跃时长，不记录问题、代码或答案。反馈仅本地保存。访问不代表同意追踪。':'Product analytics are disabled. No third-party analytics requests. Future measurement would use lesson IDs, action categories and conservative active time, never questions, code or answers. Feedback stays local. Visiting is not tracking consent.'}</p></aside>;}
