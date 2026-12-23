import {AppLink,useSay} from '../pages/ui';
import '../pages/pages.css';
/** What this copy of the site is, in the footer of every page and in Settings. */
export function StaticNotice(){
 const {say}=useSay();
 return <p data-testid="static-notice">{say('This is the static demo: learning records are kept only in this browser and are lost if you clear its data.','这是静态演示版：学习记录只保存在这个浏览器里，清除浏览器数据后会丢失。')}</p>;
}
export function StaticFooter(){
 const {say}=useSay();
 return <footer className="demo-privacy" aria-label={say('About this demo','关于本演示')}><StaticNotice/><p style={{whiteSpace:'nowrap'}}><AppLink to="/settings">{say('Privacy','隐私说明')}</AppLink></p></footer>;
}
export function StaticPrivacy(){
 const {say}=useSay();
 return <p data-testid="static-privacy">{say('No learning data is uploaded, and no analytics service is used. The hosting provider (Cloudflare) processes ordinary web requests to deliver the pages. If you choose to load a video, it comes from YouTube.','不上传任何学习数据，也不使用分析服务。托管商 Cloudflare 会处理普通的网页访问请求。只有你主动加载视频时，才会连接 YouTube。')}</p>;
}
export function StaticAccountNote(){
 const {say}=useSay();
 return <p className="m6-note" data-testid="static-account-note">{say('Sign-in and sync across devices are part of the full version.','登录和跨设备同步将在完整版提供。')}</p>;
}
