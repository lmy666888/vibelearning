import {track,scopeFor,meaningfulInteraction} from '../analytics';
import {useEffect,useState,useRef} from 'react';
import {t,useLocale} from '../i18n/index';
import {canonicalURL,embedURL,type LearningResource} from './resources';
/** New cross-origin official player, separate from the existing opaque Python sandbox. */
export function VideoArea({resource,onNavigate}:{resource:LearningResource;onNavigate?:()=>void}){
 const language=useLocale(),[expanded,setExpanded]=useState(false),[loaded,setLoaded]=useState(false),[phase,setPhase]=useState('unloaded');
 const identity=useRef(`${resource.id}:${language}`);
 useEffect(()=>{const next=`${resource.id}:${language}`;if(identity.current===next)return;identity.current=next;setExpanded(false);setLoaded(false);setPhase('unloaded');},[resource.id,language]);
 useEffect(()=>{if(!loaded||phase!=='loading')return;const timer=setTimeout(()=>setPhase('unconfirmed'),12000);return()=>clearTimeout(timer);},[loaded,phase]);
 function opened(){meaningfulInteraction();const scope=scopeFor(resource.topicIds[0]);if(scope)track('resource_opened',{...scope,resourceId:resource.id});onNavigate?.();}
 let url:string|null=null,original:string|null=null;try{original=canonicalURL(resource);url=embedURL(resource);}catch{/* external-only or malformed inputs never become an iframe */}
 return <section className="video-learning" aria-label={t('intelligence:video_area')}>
 <button aria-expanded={expanded} onClick={()=>{setExpanded(!expanded);setLoaded(false);setPhase('unloaded');}}>{t(expanded?'intelligence:collapse_video':'intelligence:expand_video')}</button>
 {expanded&&identity.current===`${resource.id}:${language}`&&<><p>{t('intelligence:privacy_notice')}</p><p>{t('intelligence:player_boundary')}</p>
 {url?<><p>{t('intelligence:provider_youtube')}</p><button disabled={loaded} onClick={()=>{setLoaded(true);setPhase('loading');opened();}}>{t('intelligence:load_player')}</button>{loaded&&<iframe data-testid="learning-video-player" title={`${t('intelligence:official_player')}: ${resource.title}`} src={url} sandbox="allow-scripts allow-same-origin allow-presentation" allow="fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" onLoad={()=>setPhase('frame_loaded')} onError={()=>setPhase('error')}/>}<p role="status">{t(`intelligence:player_${phase}`)}</p>{loaded&&<button onClick={()=>{setLoaded(false);setPhase('error');}}>{t('intelligence:report_player_error')}</button>}</>:<p>{t('intelligence:external_only')}</p>}
 <p>{t('intelligence:player_fallback')}</p>{original&&<a onClick={opened} href={original} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{t('intelligence:open_original')} · {resource.provider==='youtube'?'YouTube':'Bilibili'}</a>}
 </>}
 </section>;
}
