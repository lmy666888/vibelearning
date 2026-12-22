import {CuratedResourceProvider} from '../intelligence/resources';
const readingProvider=new CuratedResourceProvider();
import {useEffect,useState} from 'react';
import {contextResources} from './resources';
import {VideoArea} from '../intelligence/VideoArea';
import {ContentReviewNotice} from '../intelligence/ContentReviewNotice';
import type {Recommendation} from '../intelligence/resources';
import type {LearningContext} from './context';
/** Opt-in belongs to exactly one activity, language and inspection target, not another lesson. */
export function ReviewResources({context}:{context:LearningContext}){return <ScopedResources key={`${context.activityId}:${context.locale}:${context.selectedComponent}:${context.selectedConnection}`} context={context}/>;}
function ScopedResources({context}:{context:LearningContext}){
 const [cross,setCross]=useState(false),[rows,setRows]=useState<readonly Recommendation[]>([]),[failed,setFailed]=useState(false),[loading,setLoading]=useState(true),zh=context.locale==='zh-CN';
 useEffect(()=>{let active=true;setRows([]);setFailed(false);setLoading(true);contextResources.retrieve(context.activityId,context.locale,cross,context).then(r=>{if(active)setRows(r);}).catch(()=>{if(active)setFailed(true);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[context.activityId,context.locale,context.selectedComponent,context.selectedConnection,cross]);
 return <details className="activity-resources"><summary>{zh?'相关学习视频':'Relevant learning videos'}</summary><label><input type="checkbox" checked={cross} onChange={e=>setCross(e.target.checked)}/>{zh?'主动包含其他语言':'Explicitly include other languages'}</label>
 {loading&&<p role="status">{zh?'正在查询本地目录':'Querying the local catalog'}</p>}{failed&&<p role="alert">{zh?'资源查询失败；可继续本地学习。':'Resource lookup failed; local learning remains available.'}</p>}
 {!loading&&!failed&&!rows.length&&<p role="status">{zh?'暂无此概念的已核验中文视频。不会自动改用其他语言，也不编造视频。外部搜索关闭。':'No verified English-language resource is currently available for this concept. No silent language fallback or invented video. External search is disabled.'}</p>}
 <section aria-label={zh?'一手来源阅读资料':'Primary-source readings'}><h4>{zh?'一手来源阅读资料（非视频）':'Primary-source readings (not videos)'}</h4>{readingProvider.recommendReadings(context,cross).length===0&&<p>{zh?'暂无匹配的同语言阅读资料；不会静默切换语言。':'No matching same-language reading; no silent language fallback.'}</p>}{readingProvider.recommendReadings(context,cross).map(r=><article key={r.id} data-testid={r.id}><a href={r.canonicalUrl} target="_blank" rel="noopener noreferrer">{r.title}</a><p>{r.language} · {r.id} · {zh?'来源页面元数据已核对；教学适配人工审核待完成。点击才访问外部站点。':'Primary page metadata checked; instructional human review pending. External navigation only when clicked.'}{r.crossLanguage?(zh?' 已主动选择跨语言。':' Explicit cross-language choice.'):''}</p></article>)}</section>
 {rows.map(row=><article className="resource-card" key={row.resource.id} data-testid={`resource-${row.resource.id}`}><h4>{row.resource.title}</h4><p>{row.resource.language} · {row.resource.provider} · {row.resource.creator}{row.crossLanguage?(zh?' · 已主动选择跨语言':' · Explicit cross-language choice'):''}</p><ContentReviewNotice review={row.resource.review}/><p>{zh?'基于当前概念／检查目标匹配；非成绩或掌握认证。':'Matched to the current concept / inspection target; not a grade or mastery claim.'}</p><VideoArea resource={row.resource}/></article>)}</details>;
}
