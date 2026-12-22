import {Suspense,lazy} from 'react';
import {ScopeBoundary} from '../account/ScopeBoundary';
import {PrivacyChoices} from '../analytics/PrivacyChoices';
import {localMvp} from '../local/mode';
import {LocalMvpBanner} from '../local/LocalMvp';
import {t,useLocale} from '../i18n/index';
import {LabWorkspace} from '../platform/LabWorkspace';
import {DemoPrivacy} from '../demo/Landing';
import {Feedback} from '../demo/Feedback';
import {SiteNavigation} from './SiteNavigation';
import {LiveIndicator} from '../learningTime/LiveIndicator';
import type {Subject} from './SubjectNavigation';
const LegacyApp=lazy(()=>import('./LegacyApp'));
/** The original lab workspaces, reached by every legacy `/?lab=…` link. */
export default function Workspace({subject,owner,activity,epoch,home,signedIn,legacy,navigate}:{subject:Subject;owner:string|null;activity:string;epoch:number;home:string;signedIn:boolean;legacy:boolean;navigate:(url:string)=>void}){
 const zh=useLocale()==='zh-CN';
 return <><div className="workspace-bar"><a className="demo-home" href={home} onClick={e=>{if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();navigate(home);}}>{signedIn?(zh?'← 首页':'← Home'):(zh?'← 演示首页':'← Demo home')}</a><SiteNavigation inline/><LiveIndicator/></div>
 {localMvp()&&<LocalMvpBanner/>}<div id="demo-main" tabIndex={-1}><Suspense fallback={<p role="status">{t('common:loading_learning_workspace')}</p>}>{subject==='physics'&&!localMvp()&&legacy?<LegacyApp/>:<ScopeBoundary key={`${owner??'anonymous'}:${activity}:${epoch}`} owner={owner}><LabWorkspace id={subject}/></ScopeBoundary>}</Suspense></div><DemoPrivacy/><PrivacyChoices/><Feedback/></>;
}
