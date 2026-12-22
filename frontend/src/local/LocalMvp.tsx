import {useEffect,useState} from 'react';
import {useStore} from 'zustand';
import {t,useLocale,l} from '../i18n/index';
import type {Runtime} from '../experiments/runtime';
import type {ContextV2} from '../experiments/context';
import {getHealth} from '../services/api';
export function LocalMvpBanner(){useLocale();const [health,setHealth]=useState('loading');
 useEffect(()=>{const c=new AbortController();void getHealth(AbortSignal.any([c.signal,AbortSignal.timeout(5000)])).then(()=>{if(!c.signal.aborted)setHealth('connected');}).catch(()=>{if(!c.signal.aborted)setHealth('unavailable');});return()=>c.abort();},[]);
 return <section className="lab-section" aria-label={t('common:local_mvp')}><strong>{t('common:local_mvp')}</strong><p>{t('common:local_mvp_note')}</p><p role="status">{t(`common:local_backend_${health}`)}</p></section>;
}
export function OfflinePhysicsTutor({runtime}:{runtime:Runtime}){useLocale();
 const [snapshot,setSnapshot]=useState<ContextV2|null>(null);
 const current=useStore(runtime.store,s=>`${s.revision}:${JSON.stringify(s.query)}`);
 const stale=!!snapshot&&current!==`${snapshot.revision}:${JSON.stringify(snapshot.query)}`;
 return <section className="lab-section" aria-label={t('tutor:offline_physics_guide')}><h2>{t('tutor:offline_physics_guide')}</h2><p>{t('tutor:offline_physics_note')}</p><p>{l(runtime.engine.manifest.presets[0].objective)}</p><ol><li>{t('tutor:offline_predict')}</li><li>{t('tutor:offline_observe')}</li><li>{t('tutor:offline_compare')}</li></ol><button onClick={()=>setSnapshot(runtime.context())}>{t('tutor:capture_verified_snapshot')}</button>
 {snapshot&&<article><h3>{t('tutor:verified_snapshot')}</h3>{stale&&<p role="status">{t('tutor:offline_snapshot_stale')}</p>}<pre data-testid="offline-physics-snapshot">{JSON.stringify({parameters:snapshot.parameters,query:snapshot.query,observables:snapshot.observables},null,2)}</pre><ul>{runtime.engine.manifest.equations.map(e=><li key={e}><code>{e}</code></li>)}</ul></article>}</section>;
}
