import {lazy,Suspense,useRef,useState} from 'react';
import {t,useLocale} from '../i18n/index';
import type {Lesson} from '../learning/progress';
import type {Stage} from '../math/curriculum';
import type {LearningContext} from '../learningContext/context';
const Panel=lazy(()=>import('./Panel').then(m=>({default:m.LearningIntelligencePanel})));
export function LearningIntelligenceAccess({lesson,onReturn,educationStage,context}:{lesson:Lesson;context?:LearningContext;onReturn?:()=>void;educationStage?:Stage|'unspecified'}){useLocale();const [open,setOpen]=useState(false),button=useRef<HTMLButtonElement>(null);
 return <div className="intelligence-access"><button ref={button} aria-expanded={open} onClick={()=>setOpen(!open)}>{t('intelligence:open_panel')}</button>{open&&<Suspense fallback={<p role="status">{t('intelligence:loading_panel')}</p>}><Panel key={lesson} lesson={lesson} context={context} educationStage={educationStage} onReturn={()=>{setOpen(false);requestAnimationFrame(()=>{button.current?.focus();onReturn?.();});}}/></Suspense>}</div>;
}
