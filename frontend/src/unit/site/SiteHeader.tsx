import {useLocation} from 'react-router';
import {STATIC} from '../../deployment';
import {AccountPanel} from '../../account/AccountPanel';
import {AppLink,useSay} from '../../pages/ui';
import {useLanguageStore,type Language} from '../../stores/languageStore';
import {AppNav,type Tab} from '../nav';
import '../unit.css';

/** Which tab a page belongs to. */
export function tabOf(pathname:string,search=''):Tab|undefined{
 const page=pathname.split('/')[1];
 if(!page)return ['lab','demo','context','experiment'].some(k=>new URLSearchParams(search).has(k))?'catalog':'home';
 return page==='review'?'review':page==='me'||page==='settings'?'me':['catalog','interactive','experiment'].includes(page)?'catalog':undefined;
}
/** The top of every page: name, the one navigation, language and account. A phone shows the navigation at the bottom. */
export function SiteHeader({bare=false}:{/** The original labs need the whole screen of a phone. */bare?:boolean}){
 const {say}=useSay(),{pathname,search}=useLocation(),{language,setLanguage}=useLanguageStore();
 return <div className="u-bar" data-bare={bare||undefined}><header className="u-head">
  <AppLink to="/" className="u-brand">VibeLearning</AppLink>
  <AppNav current={tabOf(pathname,search)}/>
  <div className="u-tools"><label className="u-language global-language"><span className="u-sr">{say('Language','语言')}</span><select aria-label={say('Language','语言')} value={language} onChange={e=>setLanguage(e.target.value as Language)}><option value="en">English</option><option value="zh-CN">简体中文</option></select></label>{!STATIC&&<AccountPanel/>}</div>
 </header></div>;
}
