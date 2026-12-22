import {lazy,Suspense} from 'react';
import {useLocale} from '../../i18n/core';
import {futureMathCatalog} from '../../platform/extensionCurriculum';
import '../../learning/modelWorkspace.css';
const SurfaceWorkspace=lazy(()=>import('../multivariable/SurfaceWorkspace'));
const Foundations=lazy(()=>import('../multivariable/Foundations'));
export function ExpandedMath({topic}:{topic:string}){const locale=useLocale(),zh=locale==='zh-CN';return <div className="model-workspace"><Suspense fallback={<p role="status">{zh?'正在加载数学活动…':'Loading mathematics activity…'}</p>}>{topic==='math-surfaces'?<SurfaceWorkspace/>:<Foundations topic={topic==='math-vectors'?'math-vectors':'math-probability'}/>}</Suspense><details><summary>{zh?'高级数学目录（规划，非已实现课程）':'Advanced mathematics catalog (planned, not implemented lessons)'}</summary><ul>{futureMathCatalog.map(c=><li key={c.id}>{zh?c.zh:c.en} · {c.status}</li>)}</ul></details></div>;}
