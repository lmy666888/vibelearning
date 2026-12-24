import {useStore} from 'zustand';
import {Suspense,lazy,useEffect} from 'react';
import {useLocation,useNavigate} from 'react-router';
import {accountStore,syncedActivity} from '../account/state';
import {t,useLocale} from '../i18n/core';
import {labFromSearch} from '../platform/labUrl';
import {Landing} from '../demo/Landing';
import {showLanding} from '../demo/navigation';
import {installActivity,track} from '../analytics';
import {workspaceLoader} from './pages';
import {Onboarding,ForYou} from '../pages/Onboarding';
import {ReturnPanel} from '../review/ReturnPanel';
/** Separate chunk: only the workspaces need every lab's translations. */
const Workspace=lazy(workspaceLoader);
// Written out, not `STATIC`: the bundler drops a chunk only when the condition is constant in this file.
const TodayDashboard=import.meta.env.VITE_DEPLOYMENT==='static'?null:lazy(()=>import('../pages/TodayDashboard'));
/** Historical `/?…` entry: landing for bare root, original lab workspaces for every legacy deep link. */
export default function ProductApp(){
 const zh=useLocale()==='zh-CN',navigateTo=useNavigate();
 const location=useLocation(),url=location.pathname+location.search+location.hash;
 useEffect(installActivity,[]);
 const subject=labFromSearch(location.search),landing=showLanding(),{account,epoch}=useStore(accountStore),params=new URLSearchParams(location.search),activity=params.get('course')??params.get('topic')??'',owner=account&&syncedActivity(activity)?`${account.accountId}:${account.generation}`:null;
 useEffect(()=>{if(!landing)track('lab_opened',{labId:subject});},[subject,landing]);
 const navigate=(next:string)=>{if(next===url)return;navigateTo(next);};
 const home=account?'/':'/?view=welcome'; // signed in: today's dashboard
 // Signed in at the bare root: today's dashboard. `/?view=welcome` still opens the demo landing.
 if(TodayDashboard&&landing&&account&&!location.search)return <><Onboarding/><Suspense fallback={<div className="m6-loading"><p role="status">{zh?'正在读取…':'Loading…'}</p></div>}><TodayDashboard/></Suspense></>;
 if(landing)return <Landing navigate={navigate}><ReturnPanel/><Onboarding/><ForYou/></Landing>;
 return <Suspense fallback={<div className="m6-loading"><p role="status">{t('common:loading_learning_workspace')}</p></div>}><Workspace subject={subject} owner={owner} activity={activity} epoch={epoch} home={home} signedIn={!!account} legacy={params.get('context')==='v1'} navigate={navigate}/></Suspense>;
}
