import {useStore} from 'zustand';
import {Suspense,lazy,useEffect} from 'react';
import {useLocation,useNavigate} from 'react-router';
import {accountStore,syncedActivity} from '../account/state';
import {ScopeBoundary} from '../account/ScopeBoundary';
import {PrivacyChoices} from '../analytics/PrivacyChoices';
import {localMvp} from '../local/mode';
import {LocalMvpBanner} from '../local/LocalMvp';
import {t,useLocale} from '../i18n/index';
import {LabWorkspace} from '../platform/LabWorkspace';
import {subjectFromURL} from './SubjectNavigation';
import {Landing,DemoPrivacy} from '../demo/Landing';
import {Feedback} from '../demo/Feedback';
import {showLanding} from '../demo/navigation';
import {installActivity,track} from '../analytics';
import {Onboarding,ForYou} from '../pages/Onboarding';
import {ReturnPanel} from '../review/ReturnPanel';
import {SiteNavigation} from './SiteNavigation';
const LegacyApp=lazy(()=>import('./LegacyApp'));
const TodayDashboard=lazy(()=>import('../pages/TodayDashboard'));
import {LiveIndicator} from '../learningTime/LiveIndicator';
/** Historical `/?…` entry: landing for bare root, original lab workspaces for every legacy deep link. */
export default function ProductApp(){
 const zh=useLocale()==='zh-CN',navigateTo=useNavigate();
 const location=useLocation(),url=location.pathname+location.search+location.hash;
 useEffect(installActivity,[]);
 const subject=subjectFromURL(),landing=showLanding(),{account,epoch}=useStore(accountStore),params=new URLSearchParams(location.search),activity=params.get('course')??params.get('topic')??'',owner=account&&syncedActivity(activity)?`${account.accountId}:${account.generation}`:null;
 useEffect(()=>{if(!landing)track('lab_opened',{labId:subject});},[subject,landing]);
 const navigate=(next:string)=>{if(next===url)return;navigateTo(next);};
 const home=account?'/':'/?view=welcome'; // signed in: today's dashboard
 // Signed in at the bare root: today's dashboard. `/?view=welcome` still opens the demo landing.
 if(landing&&account&&!location.search)return <><Onboarding/><Suspense fallback={<p role="status">{zh?'正在读取…':'Loading…'}</p>}><TodayDashboard/></Suspense></>;
 if(landing)return <><Onboarding/><ReturnPanel/><ForYou/><Landing navigate={navigate}/></>;
 return <><div className="workspace-bar"><a className="demo-home" href={home} onClick={e=>{if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();navigate(home);}}>{account?(zh?'← 首页':'← Home'):(zh?'← 演示首页':'← Demo home')}</a><SiteNavigation inline/><LiveIndicator/></div>
 {localMvp()&&<LocalMvpBanner/>}<div id="demo-main" tabIndex={-1}><Suspense fallback={<p role="status">{t('common:loading_learning_workspace')}</p>}>{subject==='physics'&&!localMvp()&&params.get('context')==='v1'?<LegacyApp/>:<ScopeBoundary key={`${owner??'anonymous'}:${activity}:${epoch}`} owner={owner}><LabWorkspace id={subject}/></ScopeBoundary>}</Suspense></div><DemoPrivacy/><PrivacyChoices/><Feedback/></>;
}
