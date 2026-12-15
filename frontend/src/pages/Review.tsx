import {AppLink,Page,useSay} from './ui';
export default function Review(){const {say}=useSay();return <Page title={say('Review','复习')} lead={<span className="m6-badge">{say('Coming soon · M6.5','即将推出 · M6.5')}</span>}>
 <p>{say('The review queue will be built from your own practice records, with a reason shown for every item. Until then nothing here is a recommendation.','复习队列将根据你的练习记录生成，并为每一项给出理由。在那之前，这里没有任何推荐。')}</p>
 <p><AppLink to="/catalog">{say('Browse the catalog','浏览课程目录')}</AppLink></p></Page>;}
