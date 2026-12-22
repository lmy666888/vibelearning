import {useLocale} from '../i18n/core';
export function DerivativePath(){const zh=useLocale()==='zh-CN',say=(en:string,cn:string)=>zh?cn:en;return <aside className="demo-path" aria-label={say('Recommended learning path','推荐学习路径')}>
  <strong>{say('Your first experiment · Secant vs tangent','第一个实验 · 割线与切线')}</strong>
  <p>{say('For x² at a = 1, try h = 0.5, then 0.01. Compare the finite slope with the derivative. Ask the local Learning Assistant why, then complete the guided lesson.','在 x²、a = 1 时，试试 h = 0.5，再试 0.01。比较有限斜率和导数，向本地学习助手追问原因，再完成引导课程。')}</p>
  <nav aria-label={say('Learning shortcuts','学习快捷入口')}><a href="#math-visual">{say('Explore graph','探索图像')}</a><a href="#math-controls">{say('Change parameters','调整参数')}</a><a href="#math-lesson">{say('Original practice','原课程练习')}</a><a href="#demo-feedback">{say('Feedback','反馈')}</a></nav>
  <small>{say('No prior mistake needed for ordinary practice. Targeted reassessment needs real error evidence. Completion is not proof of mastery.','普通练习无需先犯错；定向再评估需真实错误证据。课程完成并非掌握证明。')}</small>
</aside>;}
