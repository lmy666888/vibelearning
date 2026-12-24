import {useEffect,useState} from 'react';
import {useLanguageStore} from '../../stores/languageStore';
import {useSay} from '../../pages/ui';
import {OtherStep,SITE,SiteDemo,UnitDemo,type View} from './Demo';
import './preview.css';

/** Development only. `/dev/components` lists every state in a phone and a desktop frame; `?view=…` opens one state on its own. */
const LIST:[View,string,string,string][]=[
 ['intro','First look','知识扫盲','UnitShell · StepList · StepCard · ExploreStage'],['predict','Take a guess','先预测','PredictQuestion'],['visualize','Watch it run','看它怎么运行','Timeline · Panels'],['explore','Try it','动手探索','Readout'],['explain','Why it works','讲解','StepCard'],
 ['practice','Practice','练习','PracticeLadder · PredictQuestion'],['hint','Practice, hint open','练习：打开提示','HintLadder'],['right','Practice, correct','练习：答对','Feedback'],['wrong','Practice, wrong','练习：答错','Feedback'],['code','Write the code','写代码','PythonEditor'],
 ['lab','Experiment','做实验','LabWorkbench'],['posttest','Check yourself','回测','PredictQuestion'],['recap','What you learned','小结和下一步','Recap · NextUp'],['sliders','Exploration with sliders','带滑块的探索','ControlPanel · Slider'],
 ['fast','Branch: skipping ahead','分支：快速通道','path.ts'],['remedy','Branch: an easier example','分支：补救步骤','path.ts'],['ask','Ask about this page','AI 助教（问一问）','AiTutorPanel'],['steps','All steps','步骤列表','StepList'],['menu','“More” menu','“⋯”菜单','Sheet'],['about','About this content','关于这些内容','Sheet'],['coach','First-time tip','新手小提示','CoachMark'],
 ['home','Home, first visit','首页（第一次来）','AppNav'],['catalog','Catalog','目录','AppNav'],['subject','Catalog: one subject','目录：某个科目','AppNav'],['review','Review','复习','AppNav'],['me','Me','我的','AppNav'],['progress','Me: one unit','我的：某个单元','AppNav · Readout'],
];
export default function Preview(){
 const query=new URLSearchParams(location.search),view=query.get('view') as View|null,{lang,say}=useSay(),setLanguage=useLanguageStore(s=>s.setLanguage),[theme,setTheme]=useState(query.get('theme')==='light'?'light':'dark'),[size,setSize]=useState<'both'|'phone'|'desktop'>('both');
 // The language comes from the address, so frames in different languages never overwrite a saved choice.
 useEffect(()=>{const l=query.get('lang');if(l==='en'||l==='zh-CN')useLanguageStore.setState({language:l});document.querySelector('meta[name=viewport]')?.setAttribute('content','width=device-width, initial-scale=1, viewport-fit=cover');},[]);// eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.lang=lang;},[theme,lang]);
 if(view)return SITE.includes(view)?<SiteDemo view={view}/>:view==='lab'||view==='sliders'?<OtherStep view={view}/>:<UnitDemo view={view}/>;
 const src=(v:View)=>`/dev/components?view=${v}&lang=${lang}&theme=${theme}`;
 return <main className="pv"><header><h1>{say('Component preview','组件预览')}</h1><p>{say('Every state of the new unit, live. The sample unit is Min heap, driven by the existing heap engine.','新学习单元的每个状态，都可以直接操作。例子是“最小堆”，用的是原来的堆引擎。')}</p>
  <div className="pv-bar"><button onClick={()=>setLanguage(lang==='en'?'zh-CN':'en')}>{lang==='en'?'中文':'English'}</button><button onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?say('Light','亮色'):say('Dark','暗色')}</button>{(['both','phone','desktop'] as const).map(s=><button key={s} aria-pressed={size===s} onClick={()=>setSize(s)}>{s==='both'?say('Both','两种宽度'):s==='phone'?say('Phone','手机'):say('Desktop','桌面')}</button>)}<a href={src('unit')}>{say('Walk through the whole unit','从头走一遍')}</a></div></header>
  {LIST.map(([v,en,zh,parts])=><section key={v} id={v}><h2>{say(en,zh)}</h2><p><a href={src(v)}>{say('Open full screen','全屏打开')}</a> <code>{parts}</code></p><div className="pv-frames">{size!=='desktop'&&<iframe title={`${v} phone`} loading="lazy" width="390" height="760" src={src(v)}/>}{size!=='phone'&&<iframe title={`${v} desktop`} loading="lazy" width="1280" height="760" src={src(v)}/>}</div></section>)}</main>;
}
