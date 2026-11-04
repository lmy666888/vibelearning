import {PrivacyChoices} from '../analytics/PrivacyChoices';
import {PublicationNotice} from '../intelligence/PublicationNotice';
import {localMvp} from '../local/mode';
import {LocalMvpBanner} from '../local/LocalMvp';
import {t,useLocale} from '../i18n/index';
import {Suspense,useEffect,useState,lazy} from 'react';
import {LabWorkspace} from '../platform/LabWorkspace';
import {SubjectNavigation,subjectFromURL} from './SubjectNavigation';
import {Landing,DemoPrivacy} from '../demo/Landing';
import {Feedback} from '../demo/Feedback';
import {initialURL,showLanding} from '../demo/navigation';
import {installActivity,track} from '../analytics';
const LegacyApp=lazy(()=>import('./LegacyApp'));
/** Explicit legacy/deep links retain their original behavior; bare root is the demo entry. */
export default function App(){
 const locale=useLocale(),zh=locale==='zh-CN';
 const [url,setURL]=useState(initialURL);
 useEffect(()=>{const update=()=>setURL(location.pathname+location.search+location.hash);window.addEventListener('popstate',update);return()=>window.removeEventListener('popstate',update);},[]);
 useEffect(installActivity,[]);
 const subject=subjectFromURL(),landing=showLanding();
 useEffect(()=>{if(!landing)track('lab_opened',{labId:subject});},[subject,landing]);
 const navigate=(next:string)=>{if(next===url)return;history.pushState(null,'',next);setURL(next);};
 return <><a className="demo-skip" href="#demo-main">{zh?'跳至学习内容':'Skip to learning'}</a><SubjectNavigation subject={subject} navigate={navigate}/>
 {landing?<Landing navigate={navigate}/>:<><a className="demo-home" href="/?view=welcome" onClick={e=>{if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();navigate('/?view=welcome');}}>{zh?'← 演示首页':'← Demo home'}</a>
 {localMvp()&&<LocalMvpBanner/>}<div id="demo-main" tabIndex={-1}><Suspense fallback={<p role="status">{t('common:loading_learning_workspace')}</p>}>{subject==='physics'&&!localMvp()&&new URLSearchParams(location.search).get('context')==='v1'?<LegacyApp/>:<LabWorkspace id={subject}/>}</Suspense></div><DemoPrivacy/><PrivacyChoices/><Feedback/></>}
 <PublicationNotice/></>;
}
