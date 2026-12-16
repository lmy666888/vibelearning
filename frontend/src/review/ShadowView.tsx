import {useStore} from 'zustand';
import {accountStore} from '../account/state';
import {useSay} from '../pages/ui';
import {conceptEntry,contentName,useReview} from './useReview';

/** Developer view on /me: the explainable model next to the ML failure predictor running in shadow mode. */
export function ShadowView(){
 const {say,loc}=useSay(),account=useStore(accountStore,s=>s.account),view=useReview(null);
 return <details className="lt-how" data-testid="shadow-view"><summary>{say('Developer view: learner model vs ML shadow','开发者视图：学习者模型与 ML 影子模式对比')}</summary>
  <p>{say('The review queue uses only the explainable model. The research failure-prediction models (backend ml_lab) run in shadow mode during the ETL: their predictions are recorded here for comparison and never change what you are shown.','复习队列只使用可解释模型。原有的失败预测研究模型（后端 ml_lab）在 ETL 时以影子模式运行：预测只记录在这里用于对比，不会影响给你的推荐。')}</p>
  {!account?<p>{say('Sign in to see server-side shadow predictions.','登录后可查看服务器端的影子预测。')}</p>
   :!view||view.source!=='server'?<p>{say('Server review data is not available right now.','暂时无法获取服务器端的复习数据。')}</p>
   :!view.shadow.length?<p data-testid="shadow-empty">{say('No shadow predictions recorded. The ML runtime (the original academic interpreter with verified model artifacts) is not installed on this server, so only the explainable model ran.','没有影子预测记录：服务器上没有安装 ML 运行环境（原始学术解释器和经过校验的模型文件），所以只运行了可解释模型。')}</p>
   :<div className="rv-scroll"><table className="rv-table" data-testid="shadow-table"><thead><tr><th>{say('Content','内容')}</th><th>{say('Model','模型')}</th><th>{say('ML: P(fail next)','ML：下次答错概率')}</th><th>{say('BKT: P(fail next)','BKT：下次答错概率')}</th></tr></thead>
    <tbody>{view.shadow.map(r=>{const e=conceptEntry(r.concept);return <tr key={r.concept+r.model}><th scope="row">{e?loc(contentName(e)):r.concept}</th><td><code>{r.model}</code></td><td>{Math.round(r.failureProbability*100)}%</td><td>{Math.round(r.bktFailureProbability*100)}%</td></tr>;})}</tbody></table></div>}
 </details>;
}
