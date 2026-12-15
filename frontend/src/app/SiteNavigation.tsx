import {useLocation} from 'react-router';
import {AppLink,useSay} from '../pages/ui';

export function SiteNavigation({inline=false}:{inline?:boolean}){
 const {say}=useSay(),{pathname,search}=useLocation();
 const items:[string,string][]=[...(inline?[]:[['/',say('Home','首页')] as [string,string]]),['/catalog',say('Catalog','目录')],['/interactive',say('Interactive','交互学习')],['/experiment',say('Experiments','实验')],['/review',say('Review','复习')],['/me',say('My learning','我的学习')],['/settings',say('Settings','设置')]];
 const current=(to:string)=>to==='/'?pathname==='/'&&!new URLSearchParams(search).has('lab'):pathname===to||pathname.startsWith(to+'/');
 return <nav className={inline?'site-navigation site-navigation-inline':'site-navigation'} aria-label={say('Site','站点')}><ul>{items.map(([to,label])=><li key={to}><AppLink to={to} aria-current={current(to)?'page':undefined}>{label}</AppLink></li>)}</ul></nav>;
}
