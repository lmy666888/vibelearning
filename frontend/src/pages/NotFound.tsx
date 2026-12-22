import {AppLink,Page,useSay} from './ui';
export default function NotFound(){const {say}=useSay();return <Page title={say('Page not found','页面不存在')}><p><AppLink to="/catalog">{say('Browse the catalog','浏览课程目录')}</AppLink></p></Page>;}
