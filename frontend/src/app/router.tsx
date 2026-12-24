import {Suspense,lazy,useEffect,useLayoutEffect,type ReactNode} from 'react';
import {useStore} from 'zustand';
import {createBrowserRouter,Navigate,Outlet,useLocation,useNavigate,useRouteError,type RouteObject} from 'react-router';
import {SubjectNavigation,subjectFromURL} from './SubjectNavigation';
import {SiteNavigation} from './SiteNavigation';
import {pageLoaders} from './pages';
import {legacyRedirect} from './routes/legacy';
import {applyDocumentPreferences,usePreferences} from '../settings/preferences';
import {PublicationNotice} from '../intelligence/PublicationNotice';
import {accountStore} from '../account/state';
import {useLocale} from '../i18n/core';
import {STATIC} from '../deployment';
import {StaticFooter} from '../static/StaticNotice';
import '../design/tokens.css';
import '../pages/pages.css';

const ProductApp=lazy(pageLoaders.home);
const Catalog=lazy(pageLoaders.catalog);
const Topic=lazy(pageLoaders.topic);
const Hubs=pageLoaders.hubs;
const InteractiveHub=lazy(()=>Hubs().then(m=>({default:m.InteractiveHub})));
const ExperimentHub=lazy(()=>Hubs().then(m=>({default:m.ExperimentHub})));
const InteractiveContent=lazy(()=>Hubs().then(m=>({default:()=> <m.ContentRoute kind="interactive"/>})));
const ExperimentContent=lazy(()=>Hubs().then(m=>({default:()=> <m.ContentRoute kind="experiment"/>})));
const Review=lazy(pageLoaders.review);
const Me=lazy(pageLoaders.me);
const Settings=lazy(pageLoaders.settings);
const NotFound=lazy(()=>import('../pages/NotFound'));
const ArchitectureShowcase=import.meta.env.DEV?lazy(()=>import('../developer/architecture/Showcase')):null;
const ComponentPreview=import.meta.env.DEV?lazy(()=>import('../developer/components/Preview')):null;
const DeveloperMLLab=import.meta.env.DEV?lazy(()=>import('../developer/MLLab')):null;

/** Holds a screenful of space so the footer does not jump when the page arrives. */
function PageLoading(){return <div className="m6-loading"><p role="status">{useLocale()==='zh-CN'?'正在加载…':'Loading…'}</p></div>;}
const wait=(node:ReactNode)=> <Suspense fallback={<PageLoading/>}>{node}</Suspense>;

/** Lab workspaces must fit one screen: they show the site links inline in their own toolbar row. */
export const isWorkspace=(search:string,pathname:string)=>pathname==='/'&&['lab','demo','context','experiment'].some(k=>new URLSearchParams(search).has(k));
function SkipLink(){const zh=useLocale()==='zh-CN';return <a className="demo-skip" href="#demo-main">{zh?'跳至学习内容':'Skip to learning'}</a>;}
function Layout(){
 const navigate=useNavigate(),location=useLocation(),{theme,motion}=usePreferences();
 useLayoutEffect(()=>applyDocumentPreferences({theme,motion}),[theme,motion]);
 // Learning-time tracker (own chunk). Router navigations fire no DOM event, so re-read the route here.
 useEffect(()=>{void import('../learningTime/runtime').then(m=>m.startLearningTime()?.refresh());},[location.pathname,location.search]);
 useEffect(()=>{if(import.meta.env.VITE_DEPLOYMENT!=='static')void import('../review/upload').then(m=>m.installUploader());},[]);
 const go=(to:string)=>{navigate(to);};
 return <>
  <SkipLink/>
  <SubjectNavigation subject={subjectFromURL()} navigate={go}/>
  {!isWorkspace(location.search,location.pathname)&&<SiteNavigation/>}
  <Outlet/>
  <PublicationNotice/>
  {STATIC&&!isWorkspace(location.search,location.pathname)&&<StaticFooter/>}
 </>;
}
/** Chunk-load and render failures stay inside the page chrome with a recovery action. */
function RouteError(){
 const error=useRouteError(),zh=useLocale()==='zh-CN',chunk=error instanceof TypeError&&/module|import|fetch/i.test(error.message);
 return <main className="m6-page" id="demo-main" role="alert"><h1>{zh?'页面加载失败':'This page failed to load'}</h1><p>{chunk?(zh?'可能是网络中断或网站刚刚更新。':'The network dropped or the site was just updated.'):(zh?'发生了意外错误，学习记录不受影响。':'Something went wrong. Your learning records are not affected.')}</p><button onClick={()=>location.reload()}>{zh?'重新加载':'Reload'}</button></main>;
}
/** `/` keeps every historical query link (lab/course/topic/demo/context) on the original workspace. */
function Index(){
 const location=useLocation(),p=new URLSearchParams(location.search),to=legacyRedirect(location.pathname,location.search);
 if(to)return <Navigate to={to} replace/>;
 if(DeveloperMLLab&&p.get('view')==='developer-ml')return wait(<DeveloperMLLab/>);
 return wait(<ProductApp/>);
}
export const routes:RouteObject[]=[
 ...(ArchitectureShowcase?[{path:'/lab/architecture',element:wait(<ArchitectureShowcase/>)}]:[]),
 ...(ComponentPreview?[{path:'/dev/components',element:wait(<ComponentPreview/>)}]:[]),
 {element:<Layout/>,errorElement:<RouteError/>,children:[{errorElement:<RouteError/>,children:[
  {index:true,element:<Index/>},
  {path:'catalog',element:wait(<Catalog/>)},
  {path:'catalog/:subject/:topic',element:wait(<Topic/>)},
  {path:'interactive',element:wait(<InteractiveHub/>)},
  {path:'interactive/:id',element:wait(<InteractiveContent/>)},
  {path:'experiment',element:wait(<ExperimentHub/>)},
  {path:'experiment/:id',element:wait(<ExperimentContent/>)},
  {path:'review',element:wait(<Review/>)},
  {path:'me',element:wait(<Me/>)},
  {path:'settings',element:wait(<Settings/>)},
  {path:'*',element:wait(<NotFound/>)},
 ]}]},
];
export const createRouter=()=>createBrowserRouter(routes);
