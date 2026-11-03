import {localMvp} from '../local/mode';
import {LocalMvpBanner} from '../local/LocalMvp';
import {t,l,useLocale,errorText} from '../i18n/index';
import {Suspense,useEffect,useState} from 'react';
import LegacyApp from './LegacyApp';
import {LabWorkspace} from '../platform/LabWorkspace';
import {SubjectNavigation,subjectFromURL} from './SubjectNavigation';
/** Subject transitions unmount the old workspace, cancelling its playback and requests. */
export default function App(){useLocale();
 const [url,setURL]=useState(location.pathname+location.search+location.hash);
 useEffect(()=>{const update=()=>setURL(location.pathname+location.search+location.hash);window.addEventListener('popstate',update);return()=>window.removeEventListener('popstate',update);},[]);
 const subject=subjectFromURL();
 const navigate=(next:string)=>{if(next===url)return;history.pushState(null,'',next);setURL(next);};
 return <><SubjectNavigation subject={subject} navigate={navigate}/>{localMvp()&&<LocalMvpBanner/>}<Suspense fallback={<p role="status">{t("common:loading_learning_workspace")}</p>}>{subject==='physics'&&!localMvp()&&new URLSearchParams(location.search).get('context')==='v1'?<LegacyApp/>:<LabWorkspace id={subject}/>}</Suspense></>;
}
